"use server";

import { createSupabaseServerClient, createSupabaseServiceRoleClient } from "@/lib/supabase/server";

export async function getCreatorParlays(creatorId: string) {
  const supabase = await createSupabaseServerClient();

  // Get authenticated user (if any) for is_liked_by_user and unlock status
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const viewerId = user?.id ?? null;

  const { data: parlays, error } = await supabase
    .from("parlays")
    .select(`
      id,
      status,
      is_win,
      settled_at,
      caption,
      risk_level,
      created_at,
      locked,
      price_cents,
      sport,
      parlay_legs (
        id,
        description,
        odds
      )
    `)
    .eq("creator_id", creatorId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching creator parlays:", error);
    return [];
  }

  if (!parlays || parlays.length === 0) {
    return [];
  }

  const parlayIds = parlays.map((p: any) => p.id);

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
  if (user) {
    const { data: userLikesData } = await supabase
      .from("parlay_likes")
      .select("parlay_id")
      .eq("user_id", user.id)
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

  // Add counts and compute unlock status for each parlay
  return parlays.map((parlay: any) => {
    // Compute unlock status: creator MUST ALWAYS see their own parlays unlocked
    const isCreator = viewerId === creatorId;
    const isUnlocked = isCreator;
    const isLocked = !isUnlocked;

    return {
      ...parlay,
      locked: isLocked, // Override database locked field with computed value
      unlock_count: unlockCounts[parlay.id] || 0,
      like_count: likeCounts[parlay.id] || 0,
      is_liked_by_user: user ? userLikes.includes(parlay.id) : false,
    };
  });
}
