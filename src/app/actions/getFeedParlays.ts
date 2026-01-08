"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export type FeedParlay = {
  id: string;
  locked: boolean;
  price_cents: number;
  isUnlocked: boolean;
  legs?: {
    id: string;
    description: string;
    odds: number;
  }[];
  // Additional fields needed by FeedCard
  creator_username?: string;
  caption?: string;
  sport?: string;
  risk_level?: string;
};

export async function getFeedParlays(): Promise<FeedParlay[]> {
  console.error("🔥 getFeedParlays EXECUTED");
  
  const supabase = await createSupabaseServerClient();

  // Get authenticated user (if any)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch parlays with joins to parlay_legs, creators, and users
  const { data: parlaysData, error: parlaysError } = await supabase
    .from("parlays")
    .select(`
      *,
      parlay_legs (*),
      creators (
        user_id,
        users (
          username
        )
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
      .from("parlay_unlocks")
      .select("parlay_id")
      .eq("user_id", user.id);

    if (unlocksData) {
      userUnlocks = unlocksData.map((u) => u.parlay_id);
    }
  }

  // Transform the data to match the required shape
  const transformedParlays = parlaysData.map((parlay: any) => {
    const isUnlocked =
      !parlay.locked || userUnlocks.includes(parlay.id);

    return {
      id: parlay.id,
      locked: parlay.locked ?? false,
      price_cents: parlay.price_cents ?? 0,
      isUnlocked,

      sport: parlay.sport ?? "Unknown",
      risk_level: parlay.risk_level ?? "medium",
      caption: parlay.caption ?? null,

      creator_username:
        parlay.creators?.users?.username ?? parlay.creator_username ?? "Unknown",

      legs: Array.isArray(parlay.parlay_legs)
        ? parlay.parlay_legs.map((leg: any) => ({
            id: leg.id,
            description: leg.description,
            odds: leg.odds,
          }))
        : [],
    };
  });

  // Confirmation logging
  console.info("Feed loaded", {
    count: parlaysData.length,
  });

  return transformedParlays;
}
