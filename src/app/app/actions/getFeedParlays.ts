"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export type FeedParlay = {
  id: string;
  locked: boolean;
  price_cents: number | null;
  isUnlocked: boolean;
  legs?: {
    id: string;
    description: string;
    odds: number;
  }[];
  // Additional fields needed by ParlayCard
  creator_username?: string;
  creator_level?: number | null;
  sport?: string;
  risk_level?: string;
};

export async function getFeedParlays(): Promise<FeedParlay[]> {
  const supabase = await createSupabaseServerClient();

  // Get authenticated user (if any)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch parlays with LEFT JOIN to parlay_legs and users
  const { data: parlaysData, error: parlaysError } = await supabase
    .from("parlays")
    .select(`
      id,
      locked,
      price_cents,
      sport,
      risk_level,
      parlay_legs!left(
        id,
        description,
        odds
      ),
      users!parlays_creator_id_fkey(
        username,
        creator_level
      )
    `)
    .order("created_at", { ascending: false });

  if (parlaysError) {
    console.error("Feed fetch error:", parlaysError);
    throw new Error("Failed to load feed");
  }

  if (!parlaysData) {
    return [];
  }

  // If user is authenticated, fetch their unlocks
  let userUnlocks: string[] = [];
  if (user) {
    const { data: unlocksData } = await supabase
      .from("unlocks")
      .select("parlay_id")
      .eq("user_id", user.id);

    if (unlocksData) {
      userUnlocks = unlocksData.map((u) => u.parlay_id);
    }
  }

  // Transform the data to match the required shape
  return parlaysData.map((parlay: any) => {
    const isUnlocked = !parlay.locked || userUnlocks.includes(parlay.id);

    const result: FeedParlay = {
      id: parlay.id,
      locked: parlay.locked,
      price_cents: parlay.price_cents,
      isUnlocked,
      sport: parlay.sport,
      risk_level: parlay.risk_level,
      creator_username: parlay.users?.username,
      creator_level: parlay.users?.creator_level,
    };

    // Only include legs if unlocked
    if (isUnlocked && parlay.parlay_legs && Array.isArray(parlay.parlay_legs) && parlay.parlay_legs.length > 0) {
      result.legs = parlay.parlay_legs.map((leg: any) => ({
        id: leg.id,
        description: leg.description,
        odds: leg.odds,
      }));
    }

    return result;
  });
}
