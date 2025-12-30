"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function reportParlayOutcome(
  parlayId: string,
  outcome: "win" | "loss"
) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("NOT_AUTHENTICATED");

  const { data: parlay } = await supabase
    .from("parlays")
    .select("*")
    .eq("id", parlayId)
    .single();

  if (!parlay || parlay.creator_id !== user.id) {
    throw new Error("NOT_AUTHORIZED");
  }

  // XP logic
  const xpChange = outcome === "win" ? 10 : -5;
  const trustChange = outcome === "loss" ? -2 : 0;

  await supabase
    .from("parlays")
    .update({
      outcome,
      outcome_reported_at: new Date().toISOString(),
      enforcement_level: 0,
    })
    .eq("id", parlayId);

  await supabase.rpc("increment_user_stats", {
    user_id_input: user.id,
    xp_delta: xpChange,
    trust_delta: trustChange,
    win_delta: outcome === "win" ? 1 : 0,
    loss_delta: outcome === "loss" ? 1 : 0,
  });

  return { success: true };
}


