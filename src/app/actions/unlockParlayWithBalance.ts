"use server";

import { createSupabaseServerClient, createSupabaseServiceRoleClient } from "@/lib/supabase/server";

export async function unlockParlayWithBalance(parlayId: string) {
  const supabase = await createSupabaseServerClient();
  const serviceSupabase = createSupabaseServiceRoleClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  // Fetch parlay
  const { data: parlay, error: parlayError } = await supabase
    .from("parlays")
    .select("id, creator_id, price_cents, locked, status")
    .eq("id", parlayId)
    .single();

  if (parlayError || !parlay) {
    throw new Error("PARLAY_NOT_FOUND");
  }

  if (parlay.status !== "pending") {
    throw new Error("CANNOT_UNLOCK_SETTLED_PARLAY");
  }

  // Block creator from unlocking own parlay
  if (parlay.creator_id === user.id) {
    throw new Error("CANNOT_UNLOCK_OWN");
  }

  // Check if already unlocked
  const { data: existing } = await supabase
    .from("parlay_unlocks")
    .select("id")
    .eq("user_id", user.id)
    .eq("parlay_id", parlayId)
    .maybeSingle();

  if (existing) {
    throw new Error("ALREADY_UNLOCKED");
  }

  // Free parlay - unlock immediately
  if (parlay.price_cents === 0) {
    const { error } = await supabase.from("parlay_unlocks").insert({
      user_id: user.id,
      parlay_id: parlayId,
      price_cents: 0,
      creator_earnings_cents: 0,
      platform_earnings_cents: 0,
    });

    if (error) {
      throw new Error("FAILED_TO_UNLOCK");
    }

    return { success: true };
  }

  // Paid parlay - atomic balance deduction
  // Calculate earnings (80% creator, 20% platform)
  const creatorCut = Math.floor(parlay.price_cents * 0.8);
  const platformCut = parlay.price_cents - creatorCut;

  // Atomically deduct balance using RPC function
  const { data: newBalance, error: balanceError } = await supabase.rpc(
    "deduct_user_balance",
    {
      p_user_id: user.id,
      p_amount_cents: parlay.price_cents,
    }
  );

  if (balanceError || newBalance === null) {
    throw new Error("INSUFFICIENT_BALANCE");
  }

  // Insert unlock record (unique constraint prevents duplicates)
  const { error: unlockError } = await supabase.from("parlay_unlocks").insert({
    user_id: user.id,
    parlay_id: parlayId,
    price_cents: parlay.price_cents,
    creator_earnings_cents: creatorCut,
    platform_earnings_cents: platformCut,
  });

  if (unlockError) {
    // Rollback balance if unlock insert fails (race condition recovery)
    // Ignore rollback errors - this is best-effort recovery
    try {
      await supabase.rpc("increment_user_balance", {
        p_user_id: user.id,
        p_amount_cents: parlay.price_cents,
      });
    } catch (rollbackError) {
      console.error("Failed to rollback balance:", rollbackError);
    }
    throw new Error("FAILED_TO_UNLOCK");
  }

  // Increment creator earnings
  const { data: creatorData } = await supabase
    .from("creators")
    .select("earnings_cents")
    .eq("user_id", parlay.creator_id)
    .single();

  if (creatorData) {
    const newEarnings = (creatorData.earnings_cents || 0) + creatorCut;
    await serviceSupabase
      .from("creators")
      .update({ earnings_cents: newEarnings })
      .eq("user_id", parlay.creator_id);
  }

  // Insert platform ledger entry
  const { data: unlockRecord } = await supabase
    .from("parlay_unlocks")
    .select("id")
    .eq("user_id", user.id)
    .eq("parlay_id", parlayId)
    .single();

  if (unlockRecord) {
    await serviceSupabase.from("platform_ledger").insert({
      parlay_unlock_id: unlockRecord.id,
      amount_cents: platformCut,
      creator_id: parlay.creator_id,
      user_id: user.id,
    });
  }

  // Check and grant referral rewards if eligible
  const { checkAndRewardReferral } = await import("@/lib/server/referralRewards");
  await checkAndRewardReferral(user.id);

  // Create notification for successful unlock
  const { createNotification } = await import("@/lib/server/notifications");
  await createNotification({
    user_id: user.id,
    type: "parlay_unlocked",
    title: "Parlay Unlocked",
    body: `You've successfully unlocked a parlay for $${(parlay.price_cents / 100).toFixed(2)}`,
  });

  return { success: true };
}
