"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getCreatorEligibility() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: creator } = await supabase
    .from("creators")
    .select(`
      id,
      has_active_subscription,
      free_parlays_posted,
      free_parlays_graded,
      created_at
    `)
    .eq("user_id", user.id)
    .single();

  if (!creator) {
    return null;
  }

  const accountAgeDays =
    (Date.now() - new Date(creator.created_at).getTime()) /
    (1000 * 60 * 60 * 24);

  const canSetPrice =
    creator.has_active_subscription &&
    accountAgeDays >= 5 &&
    creator.free_parlays_posted >= 5 &&
    creator.free_parlays_graded >= 5;

  return {
    canSetPrice,
    accountAgeDays,
    free_parlays_posted: creator.free_parlays_posted,
    free_parlays_graded: creator.free_parlays_graded,
    has_active_subscription: creator.has_active_subscription,
  };
}

