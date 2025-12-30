"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

type UnlockResult =
  | { success: true }
  | {
      success: false;
      reason: "INSUFFICIENT_BALANCE" | "WALLET_NOT_FOUND" | "UNKNOWN_ERROR";
    };

export async function unlockParlay(parlayId: string): Promise<UnlockResult> {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, reason: "UNKNOWN_ERROR" };
  }

  try {
    // 1. Check if already unlocked (idempotent)
    const { data: existingUnlock } = await supabase
      .from("unlocks")
      .select("id")
      .eq("user_id", user.id)
      .eq("parlay_id", parlayId)
      .maybeSingle();

    if (existingUnlock) {
      return { success: true };
    }

    // 2. Fetch parlay
    const { data: parlay, error: parlayError } = await supabase
      .from("parlays")
      .select("price_cents, locked")
      .eq("id", parlayId)
      .single();

    if (parlayError || !parlay) {
      return { success: false, reason: "UNKNOWN_ERROR" };
    }

    if (!parlay.locked || parlay.price_cents === 0) {
      // Free parlay → auto-unlock
      await supabase.from("unlocks").insert({
        user_id: user.id,
        parlay_id: parlayId,
      });
      return { success: true };
    }

    // 3. Fetch wallet
    const { data: wallet } = await supabase
      .from("wallets")
      .select("balance_cents")
      .eq("user_id", user.id)
      .single();

    if (!wallet) {
      return { success: false, reason: "WALLET_NOT_FOUND" };
    }

    if (wallet.balance_cents < parlay.price_cents) {
      return { success: false, reason: "INSUFFICIENT_BALANCE" };
    }

    // 4. Debit wallet
    const { error: debitError } = await supabase.rpc("debit_wallet", {
      p_user_id: user.id,
      p_amount: parlay.price_cents,
    });

    if (debitError) {
      return { success: false, reason: "UNKNOWN_ERROR" };
    }

    // 5. Record unlock
    const { error: unlockError } = await supabase.from("unlocks").insert({
      user_id: user.id,
      parlay_id: parlayId,
    });

    if (unlockError) {
      return { success: false, reason: "UNKNOWN_ERROR" };
    }

    return { success: true };
  } catch {
    return { success: false, reason: "UNKNOWN_ERROR" };
  }
}
