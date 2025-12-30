"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

interface PostParlayInput {
  legs: any[];
  total_odds_american: number;
  total_odds_decimal: number;
  sport_keys: string[];
  price_cents: number;
}

export async function postParlay(input: PostParlayInput) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  // Fetch creator eligibility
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

  if (!creator) throw new Error("Creator profile not found");

  const accountAgeDays =
    (Date.now() - new Date(creator.created_at).getTime()) /
    (1000 * 60 * 60 * 24);

  const canPostPaid =
    creator.has_active_subscription &&
    accountAgeDays >= 5 &&
    creator.free_parlays_posted >= 5 &&
    creator.free_parlays_graded >= 5;

  const finalPriceCents = canPostPaid ? input.price_cents : 0;

  const { error } = await supabase.from("parlays").insert({
    creator_id: user.id,
    legs: input.legs,
    total_odds_american: input.total_odds_american,
    total_odds_decimal: input.total_odds_decimal,
    sport_keys: input.sport_keys,
    price_cents: finalPriceCents,
    unlock_price: finalPriceCents / 100,
    locked: finalPriceCents > 0,
    status: "published",
    published_at: new Date().toISOString(),
  });

  if (error) throw error;

  // Increment free parlay count
  if (!canPostPaid) {
    await supabase
      .from("creators")
      .update({
        free_parlays_posted: creator.free_parlays_posted + 1,
      })
      .eq("id", creator.id);
  }

  return { success: true };
}

