"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function unlockFreeParlay(parlayId: string) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  // Check if already unlocked (idempotent)
  const { data: existing } = await supabase
    .from("parlay_unlocks")
    .select("id")
    .eq("user_id", user.id)
    .eq("parlay_id", parlayId)
    .maybeSingle();

  if (existing) {
    return { success: true };
  }

  // Insert free unlock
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

