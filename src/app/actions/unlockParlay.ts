"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getOrCreateUserRow } from "@/lib/server/getOrCreateUser";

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

  const user = await getOrCreateUserRow(authUser);

  const { data: parlay } = await supabase
    .from("parlays")
    .select("id, creator_id, unlock_price")
    .eq("id", parlayId)
    .single();

  if (!parlay) {
    throw new Error("PARLAY_NOT_FOUND");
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

  const price = Number(parlay.unlock_price ?? 0);

  if (price > 0 && Number(user.balance) < price) {
    return { success: false, reason: "INSUFFICIENT_BALANCE" };
  }

  if (price > 0) {
    const { error: balanceError } = await supabase
      .from("users")
      .update({ balance: Number(user.balance) - price })
      .eq("id", user.id);

    if (balanceError) {
      throw new Error("BALANCE_UPDATE_FAILED");
    }
  }

  const { error: unlockError } = await supabase
    .from("parlay_unlocks")
    .insert({
      user_id: user.id,
      parlay_id: parlay.id,
    });

  if (unlockError) {
    throw new Error("UNLOCK_INSERT_FAILED");
  }

  return { success: true };
}
