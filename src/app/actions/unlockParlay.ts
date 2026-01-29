"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getOrCreateUserRow } from "@/lib/server/getOrCreateUser";
import { deleteCached } from "@/lib/odds/cache";
import { rateLimit } from "@/lib/rateLimit";

export type UnlockResult =
  | { success: true }
  | { success: false; reason: "INSUFFICIENT_BALANCE" | "ALREADY_UNLOCKED" | "CANNOT_UNLOCK_OWN" };

export async function unlockParlay(parlayId: string): Promise<UnlockResult> {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    throw new Error("NOT_AUTHENTICATED");
  }

  // Rate limiting: 5 unlock attempts per 60 seconds per user
  const rateLimitResult = await rateLimit(
    `unlock:user:${authUser.id}`,
    5,
    60
  );

  if (!rateLimitResult.allowed) {
    throw new Error("Too many unlock attempts. Please wait a moment.");
  }

  const user = await getOrCreateUserRow(authUser);

  const { data: parlay } = await supabase
    .from("parlays")
    .select("id, creator_id, price_cents, status")
    .eq("id", parlayId)
    .single();

  if (!parlay) {
    throw new Error("PARLAY_NOT_FOUND");
  }

  if (parlay.status !== "pending") {
    throw new Error("CANNOT_UNLOCK_SETTLED_PARLAY");
  }

  if (parlay.creator_id === user.id) {
    return { success: false, reason: "CANNOT_UNLOCK_OWN" };
  }

  const { data: existingUnlock } = await supabase
    .from("parlay_unlocks")
    .select("id")
    .eq("user_id", user.id)
    .eq("parlay_id", parlay.id)
    .maybeSingle();

  if (existingUnlock) {
    return { success: false, reason: "ALREADY_UNLOCKED" };
  }

  const price = Number(parlay.price_cents ?? 0);

  // Use transaction-safe RPC function
  const { data: result, error: rpcError } = await supabase.rpc(
    "unlock_parlay_safe",
    {
      p_user_id: user.id,
      p_parlay_id: parlay.id,
      p_unlock_price: price,
    }
  );

  if (rpcError) {
    console.error("RPC unlock error:", rpcError);
    throw new Error("UNLOCK_FAILED");
  }

  if (!result || !result.success) {
    const reason = result?.reason || "UNLOCK_FAILED";
    if (
      reason === "INSUFFICIENT_BALANCE" ||
      reason === "ALREADY_UNLOCKED" ||
      reason === "CANNOT_UNLOCK_OWN"
    ) {
      return { success: false, reason: reason as any };
    }
    throw new Error(reason);
  }

  // Invalidate parlay cache
  await deleteCached(`feed:parlay:${parlayId}`);

  return { success: true };
}
