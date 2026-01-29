"use server";

import { createSupabaseServerClient, createSupabaseServiceRoleClient } from "@/lib/supabase/server";

export async function getUnlockedParlaysForUser(userId: string) {
  const supabase = await createSupabaseServerClient();

  // Get authenticated user (if any)
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  // Fetch unlocked parlays
  const { data: unlocks, error } = await supabase
    .from("parlay_unlocks")
    .select(`
      parlay_id,
      created_at,
      parlays (
        id,
        creator_id,
        status,
        locked,
        price_cents,
        created_at,
        caption,
        sport,
        risk_level,
        creator_username,
        creators (
          user_id,
          users (
            username
          )
        ),
        parlay_legs (
          id,
          description,
          odds
        )
      )
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !unlocks) {
    return [];
  }

  // Filter out null parlays
  const validUnlocks = unlocks.filter((unlock: any) => unlock.parlays !== null);
  if (validUnlocks.length === 0) {
    return [];
  }

  const parlayIds = validUnlocks.map((u: any) => u.parlays.id);

  // Fetch unlock counts - use service role client to bypass RLS and get GLOBAL counts
  // This ensures all users see the same unlock count (total distinct users who unlocked)
  const serviceRoleClient = createSupabaseServiceRoleClient();
  const { data: unlockCountsData } = await serviceRoleClient
    .from("parlay_unlocks")
    .select("parlay_id, user_id")
    .in("parlay_id", parlayIds);

  // Fetch like counts
  const { data: likeCountsData } = await supabase
    .from("parlay_likes")
    .select("parlay_id")
    .in("parlay_id", parlayIds);

  // Fetch user's likes (if authenticated)
  let userLikes: string[] = [];
  if (authUser) {
    const { data: userLikesData } = await supabase
      .from("parlay_likes")
      .select("parlay_id")
      .eq("user_id", authUser.id)
      .in("parlay_id", parlayIds);

    if (userLikesData) {
      userLikes = userLikesData.map((l) => l.parlay_id);
    }
  }

  // Calculate counts per parlay - COUNT DISTINCT users per parlay
  // This ensures we count unique users, not just unlock records
  const unlockCounts: Record<string, number> = {};
  // Initialize all parlays with 0 count
  for (const parlayId of parlayIds) {
    unlockCounts[parlayId] = 0;
  }
  if (unlockCountsData) {
    // Count distinct users per parlay
    const userCountsByParlay: Record<string, Set<string>> = {};
    for (const unlock of unlockCountsData) {
      if (!unlock.parlay_id || !unlock.user_id) continue;
      if (!userCountsByParlay[unlock.parlay_id]) {
        userCountsByParlay[unlock.parlay_id] = new Set();
      }
      userCountsByParlay[unlock.parlay_id].add(unlock.user_id);
    }
    // Convert sets to counts
    for (const parlayId in userCountsByParlay) {
      unlockCounts[parlayId] = userCountsByParlay[parlayId].size;
    }
  }

  const likeCounts: Record<string, number> = {};
  if (likeCountsData) {
    for (const like of likeCountsData) {
      likeCounts[like.parlay_id] = (likeCounts[like.parlay_id] || 0) + 1;
    }
  }

  // Transform to match FeedCard expected format
  return validUnlocks.map((unlock: any) => {
    const parlay = unlock.parlays;
    const creatorUsername = parlay.creators?.users?.username || parlay.creator_username || "Unknown";

    return {
      id: parlay.id,
      locked: parlay.locked ?? false,
      price_cents: parlay.price_cents ?? 0,
      isUnlocked: true,
      unlock_count: unlockCounts[parlay.id] || 0,
      like_count: likeCounts[parlay.id] || 0,
      is_liked_by_user: authUser ? userLikes.includes(parlay.id) : false,
      status: (parlay.status ?? "pending") as "pending" | "won" | "lost" | "void",
      winRate: "--", // Will be calculated if needed
      sport: parlay.sport ?? "Unknown",
      risk_level: parlay.risk_level ?? "medium",
      caption: parlay.caption ?? null,
      creator_username: creatorUsername,
      legs: Array.isArray(parlay.parlay_legs)
        ? parlay.parlay_legs.map((leg: any) => ({
            id: leg.id,
            description: leg.description,
            odds: leg.odds,
          }))
        : [],
    };
  });
}
