"use server";

import { createSupabaseServerClient, createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { getCached, setCached } from "@/lib/odds/cache";

// Viewer-agnostic cache type (excludes viewer-specific fields)
type CachedFeedParlay = {
  id: string;
  price_cents: number;
  unlock_count: number;
  like_count: number;
  status: "pending" | "won" | "lost" | "void";
  winRate: string;
  legs?: {
    id: string;
    description: string;
    odds: number;
  }[];
  creator_username?: string;
  creator_avatar_url?: string | null;
  creator_is_verified?: boolean;
  caption?: string;
  sport?: string;
  risk_level?: string;
  creator_id: string;
  _created_at: string;
};

export type FeedParlay = {
  id: string;
  locked: boolean;
  price_cents: number;
  isUnlocked: boolean;
  unlock_count: number;
  like_count: number;
  is_liked_by_user: boolean;
  status: "pending" | "won" | "lost" | "void";
  winRate: string;
  legs?: {
    id: string;
    description: string;
    odds: number;
  }[];
  // Additional fields needed by FeedCard
  creator_username?: string;
  creator_avatar_url?: string | null;
  creator_is_verified?: boolean;
  caption?: string;
  sport?: string;
  risk_level?: string;
};

export async function getFeedParlays(params?: {
  tab?: "trending" | "top-free" | "top-creators";
  sport?: string;
  page?: number;
  limit?: number;
}): Promise<FeedParlay[]> {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 50;
  const tab = params?.tab ?? "trending";
  const sport = params?.sport ?? "all";

  // Build cache key
  const cacheKey = `feed:list:${tab}:${sport}:${page}`;

  const supabase = await createSupabaseServerClient();

  // Get authenticated user (if any) - MUST be fetched before cache check
  // to compute viewer-specific fields after cache retrieval
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const viewerId = user?.id ?? null;

  // Check cache first for viewer-agnostic data
  const cached = await getCached<CachedFeedParlay[]>(cacheKey);
  if (cached) {
    // Compute viewer-specific fields after cache retrieval
    // Fetch user's unlocks (if authenticated)
    let userUnlocks: string[] = [];
    if (user) {
      const parlayIds = cached.map((p) => p.id);
      const { data: unlocksData } = await supabase
        .from("parlay_unlocks")
        .select("parlay_id")
        .eq("user_id", user.id)
        .in("parlay_id", parlayIds);

      if (unlocksData) {
        userUnlocks = unlocksData.map((u) => u.parlay_id);
      }
    }

    // Fetch user's likes (if authenticated)
    let userLikes: string[] = [];
    if (user) {
      const parlayIds = cached.map((p) => p.id);
      const { data: userLikesData } = await supabase
        .from("parlay_likes")
        .select("parlay_id")
        .eq("user_id", user.id)
        .in("parlay_id", parlayIds);

      if (userLikesData) {
        userLikes = userLikesData.map((l) => l.parlay_id);
      }
    }

    // Transform cached data with viewer-specific fields
    return cached.map((parlay) => {
      const isCreator = viewerId === parlay.creator_id;
      const hasUnlocked = viewerId ? userUnlocks.includes(parlay.id) : false;
      const isUnlocked = isCreator || hasUnlocked;
      const isLocked = !isUnlocked;

      return {
        id: parlay.id,
        locked: isLocked,
        price_cents: parlay.price_cents,
        isUnlocked,
        unlock_count: parlay.unlock_count,
        like_count: parlay.like_count,
        is_liked_by_user: user ? userLikes.includes(parlay.id) : false,
        status: parlay.status,
        winRate: parlay.winRate,
        legs: parlay.legs,
        creator_username: parlay.creator_username,
        creator_avatar_url: parlay.creator_avatar_url,
        creator_is_verified: parlay.creator_is_verified,
        caption: parlay.caption,
        sport: parlay.sport,
        risk_level: parlay.risk_level ?? "medium",
      };
    });
  }

  // Build base query - ONLY pending parlays (exclude settled)
  let query = supabase
    .from("parlays")
    .select(`
      id,
      locked,
      price_cents,
      sport,
      risk_level,
      caption,
      status,
      created_at,
      creator_id,
      creator_username,
      parlay_legs (*),
      creators (
        user_id,
        users (
          username,
          avatar_url
        )
      )
    `)
    .eq("status", "pending"); // ONLY pending parlays in feed

  // Apply sport filter
  if (sport !== "all") {
    query = query.eq("sport", sport);
  }

  // Apply tab-specific filtering
  if (tab === "top-free") {
    query = query.eq("price_cents", 0);
  }
  // Note: "top-creators" is left unimplemented as per instructions

  // Initial ordering (will be adjusted after counts are fetched)
  query = query.order("created_at", { ascending: false });

  // Apply pagination
  const offset = (page - 1) * limit;
  query = query.range(offset, offset + limit - 1);

  const { data: parlaysData, error: parlaysError } = await query;

  if (parlaysError) {
    console.error("Feed fetch error:", parlaysError);
    throw new Error("Failed to load feed");
  }

  if (!parlaysData || parlaysData.length === 0) {
    return [];
  }

  const parlayIds = parlaysData.map((p: any) => p.id);

  // Fetch unlock counts for all parlays
  // Use service role client to bypass RLS and get GLOBAL unlock counts
  // This ensures all users (logged in/out) see the same count
  const serviceRoleClient = createSupabaseServiceRoleClient();
  const { data: unlockCountsData, error: unlockCountsError } = await serviceRoleClient
    .from("parlay_unlocks")
    .select("parlay_id, user_id")
    .in("parlay_id", parlayIds);

  // Fetch like counts for all parlays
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

  // Calculate counts per parlay - COUNT DISTINCT users per parlay
  // This ensures we count unique users, not just unlock records
  const unlockCounts: Record<string, number> = {};
  // Initialize all parlays with 0 count
  for (const parlayId of parlayIds) {
    unlockCounts[parlayId] = 0;
  }
  // Count distinct users per parlay
  if (unlockCountsData) {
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

  // Collect unique creator IDs for win rate lookup
  const creatorIds = Array.from(
    new Set(
      parlaysData
        .map((p: any) => p.creator_id)
        .filter((id: string | null) => id !== null && id !== undefined)
    )
  ) as string[];

  // Fetch precomputed win rates from creator_stats table
  // Note: creator_id in creator_stats is the user_id (same as creator_id in parlays)
  const winRateByCreatorId: Record<string, string> = {};
  if (creatorIds.length > 0) {
    const { data: creatorStats } = await supabase
      .from("creator_stats")
      .select("creator_id, win_rate, wins, losses")
      .in("creator_id", creatorIds);

    if (creatorStats) {
      for (const stat of creatorStats) {
        const winsPlusLosses = stat.wins + stat.losses;
        if (winsPlusLosses > 0 && stat.win_rate !== null) {
          winRateByCreatorId[stat.creator_id] = `${Math.round(stat.win_rate)}%`;
        } else {
          winRateByCreatorId[stat.creator_id] = "--";
        }
      }
    }

    // Set "--" for creators without stats
    for (const creatorId of creatorIds) {
      if (!winRateByCreatorId[creatorId]) {
        winRateByCreatorId[creatorId] = "--";
      }
    }
  }

  // Transform the data to match the required shape
  let transformedParlays = parlaysData.map((parlay: any) => {
    const isCreator = viewerId === parlay.creator_id;
    const hasUnlocked = viewerId ? userUnlocks.includes(parlay.id) : false;

    // IMPORTANT:
    // Free parlays are NOT auto-unlocked
    // They still require an unlock action
    const isUnlocked = isCreator || hasUnlocked;

    const isLocked = !isUnlocked;

    const creatorId = parlay.creator_id;
    const winRate = creatorId ? (winRateByCreatorId[creatorId] ?? "--") : "--";

    const unlockCount = unlockCounts[parlay.id] || 0;
    const likeCount = likeCounts[parlay.id] || 0;
    const isLikedByUser = user ? userLikes.includes(parlay.id) : false;

    return {
      id: parlay.id,
      locked: isLocked,
      price_cents: parlay.price_cents ?? 0,
      isUnlocked,
      unlock_count: unlockCount,
      like_count: likeCount,
      is_liked_by_user: isLikedByUser,
      status: (parlay.status ?? "pending") as "pending" | "won" | "lost" | "void",
      winRate,

      sport: parlay.sport ?? "Unknown",
      risk_level: parlay.risk_level ?? "medium",
      caption: parlay.caption ?? null,

      creator_username:
        parlay.creators?.users?.username ?? parlay.creator_username ?? "Unknown",
      creator_avatar_url:
        parlay.creators?.users?.avatar_url ?? null,
      creator_is_verified: false,

      legs: Array.isArray(parlay.parlay_legs)
        ? parlay.parlay_legs.map((leg: any) => ({
            id: leg.id,
            description: leg.description,
            odds: leg.odds,
          }))
        : [],
    };
  }) as (FeedParlay & { _created_at: string })[];

  // Apply tab-specific sorting
  if (tab === "trending") {
    transformedParlays.sort((a, b) => {
      const aScore = (a.unlock_count + a.like_count) * 1000 + (new Date(a._created_at).getTime() / 1000);
      const bScore = (b.unlock_count + b.like_count) * 1000 + (new Date(b._created_at).getTime() / 1000);
      return bScore - aScore;
    });
  } else if (tab === "top-free") {
    transformedParlays.sort((a, b) => b.unlock_count - a.unlock_count);
  }
  // "top-creators" uses default sorting (same as trending for now)

  // Remove internal field and strip viewer-specific fields before caching
  const cacheableParlays: CachedFeedParlay[] = transformedParlays.map((parlay) => ({
    id: parlay.id,
    price_cents: parlay.price_cents,
    unlock_count: parlay.unlock_count,
    like_count: parlay.like_count,
    status: parlay.status,
    winRate: parlay.winRate,
    legs: parlay.legs,
    creator_username: parlay.creator_username,
    creator_avatar_url: parlay.creator_avatar_url,
    creator_is_verified: parlay.creator_is_verified,
    caption: parlay.caption,
    sport: parlay.sport,
    risk_level: parlay.risk_level ?? "medium",
    creator_id: parlaysData.find((p: any) => p.id === parlay.id)?.creator_id || "",
    _created_at: parlay._created_at,
  }));

  // Cache viewer-agnostic data only
  await setCached(cacheKey, cacheableParlays, 45);

  // Return with viewer-specific fields for current request
  const finalParlays = transformedParlays.map(({ _created_at, ...rest }) => rest) as FeedParlay[];

  // Confirmation logging
  console.info("Feed loaded", {
    count: finalParlays.length,
  });

  return finalParlays;
}
