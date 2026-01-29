"use server";

import { createSupabaseServerClient, createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { getCached, setCached } from "@/lib/odds/cache";

// Viewer-agnostic cache type (excludes viewer-specific fields)
type CachedPublicParlay = {
  id: string;
  price_cents: number;
  unlock_count: number;
  like_count: number;
  status: "pending" | "won" | "lost" | "void";
  winRate: string;
  sport?: string;
  risk_level?: string;
  caption?: string | null;
  creator_username?: string;
  creator_avatar_url?: string | null;
  creator_is_verified?: boolean;
  legs?: {
    id: string;
    description: string;
    odds: number;
  }[];
  creator_id?: string;
};

export type PublicParlay = {
  id: string;
  locked: boolean;
  price_cents: number;
  isUnlocked: boolean;
  unlock_count: number;
  like_count: number;
  is_liked_by_user: boolean;
  status: "pending" | "won" | "lost" | "void";
  winRate: string;
  sport?: string;
  risk_level?: string;
  caption?: string | null;
  creator_username?: string;
  creator_avatar_url?: string | null;
  creator_is_verified?: boolean;
  legs?: {
    id: string;
    description: string;
    odds: number;
  }[];
  creator_id?: string;
};

export async function getParlayById(parlayId: string): Promise<PublicParlay | null> {
  // Build cache key
  const cacheKey = `feed:parlay:${parlayId}`;

  const supabase = await createSupabaseServerClient();

  // Get authenticated user (if any) - MUST be fetched before cache check
  // to compute viewer-specific fields after cache retrieval
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const viewerId = user?.id ?? null;

  // Check cache first for viewer-agnostic data
  const cached = await getCached<CachedPublicParlay>(cacheKey);
  if (cached) {
    // Compute viewer-specific fields after cache retrieval
    // Check if user has unlocked (if authenticated)
    let hasUnlocked = false;
    if (viewerId) {
      const { data: unlockData } = await supabase
        .from("parlay_unlocks")
        .select("id")
        .eq("parlay_id", parlayId)
        .eq("user_id", viewerId)
        .maybeSingle();

      hasUnlocked = !!unlockData;
    }

    // Check if user has liked (if authenticated)
    let isLikedByUser = false;
    if (viewerId) {
      const { data: likeData } = await supabase
        .from("parlay_likes")
        .select("id")
        .eq("parlay_id", parlayId)
        .eq("user_id", viewerId)
        .maybeSingle();

      isLikedByUser = !!likeData;
    }

    // Determine unlock status
    const isCreator = viewerId === cached.creator_id;
    const isUnlocked = isCreator || hasUnlocked;
    const isLocked = !isUnlocked;

    return {
      id: cached.id,
      locked: isLocked,
      price_cents: cached.price_cents,
      isUnlocked,
      unlock_count: cached.unlock_count,
      like_count: cached.like_count,
      is_liked_by_user: isLikedByUser,
      status: cached.status,
      winRate: cached.winRate,
      sport: cached.sport,
      risk_level: cached.risk_level ?? "medium",
      caption: cached.caption,
      creator_username: cached.creator_username,
      creator_avatar_url: cached.creator_avatar_url,
      creator_is_verified: cached.creator_is_verified,
      creator_id: cached.creator_id,
      legs: cached.legs,
    };
  }

  // Fetch parlay with all required relations
  const { data: parlay, error: parlayError } = await supabase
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
    .eq("id", parlayId)
    .single();

  if (parlayError || !parlay) {
    return null;
  }

  // Fetch unlock count (global, not filtered by viewer)
  // COUNT DISTINCT users to ensure we count unique users, not just unlock records
  const serviceRoleClient = createSupabaseServiceRoleClient();
  const { data: unlockCountsData } = await serviceRoleClient
    .from("parlay_unlocks")
    .select("user_id")
    .eq("parlay_id", parlayId);

  // Count distinct users
  const uniqueUsers = new Set<string>();
  if (unlockCountsData) {
    for (const unlock of unlockCountsData) {
      if (unlock.user_id) {
        uniqueUsers.add(unlock.user_id);
      }
    }
  }
  const unlockCount = uniqueUsers.size;

  // Fetch like count
  const { data: likeCountsData } = await supabase
    .from("parlay_likes")
    .select("parlay_id")
    .eq("parlay_id", parlayId);

  const likeCount = likeCountsData?.length ?? 0;

  // Check if user has unlocked (if authenticated)
  let hasUnlocked = false;
  if (viewerId) {
    const { data: unlockData } = await supabase
      .from("parlay_unlocks")
      .select("id")
      .eq("parlay_id", parlayId)
      .eq("user_id", viewerId)
      .maybeSingle();

    hasUnlocked = !!unlockData;
  }

  // Check if user has liked (if authenticated)
  let isLikedByUser = false;
  if (viewerId) {
    const { data: likeData } = await supabase
      .from("parlay_likes")
      .select("id")
      .eq("parlay_id", parlayId)
      .eq("user_id", viewerId)
      .maybeSingle();

    isLikedByUser = !!likeData;
  }

  // Fetch precomputed win rate from creator_stats table
  const creatorId = parlay.creator_id;
  let winRate = "--";
  if (creatorId) {
    const { data: creatorStat } = await supabase
      .from("creator_stats")
      .select("win_rate, wins, losses")
      .eq("creator_id", creatorId)
      .maybeSingle();

    if (creatorStat) {
      const winsPlusLosses = creatorStat.wins + creatorStat.losses;
      if (winsPlusLosses > 0 && creatorStat.win_rate !== null) {
        winRate = `${Math.round(creatorStat.win_rate)}%`;
      }
    }
  }

  // Determine unlock status
  const isCreator = viewerId === parlay.creator_id;
  const isUnlocked = isCreator || hasUnlocked;
  const isLocked = !isUnlocked;

  // Create viewer-agnostic cache payload (excludes viewer-specific fields)
  const cacheableParlay: CachedPublicParlay = {
    id: parlay.id,
    price_cents: parlay.price_cents ?? 0,
    unlock_count: unlockCount,
    like_count: likeCount,
    status: (parlay.status ?? "pending") as "pending" | "won" | "lost" | "void",
    winRate,
    sport: parlay.sport ?? undefined,
    risk_level: parlay.risk_level ?? "medium",
    caption: parlay.caption ?? null,
    creator_username:
      parlay.creators?.users?.username ?? parlay.creator_username ?? "Unknown",
    creator_avatar_url: parlay.creators?.users?.avatar_url ?? null,
    creator_is_verified: false,
    creator_id: parlay.creator_id ?? undefined,
    legs: Array.isArray(parlay.parlay_legs)
      ? parlay.parlay_legs.map((leg: any) => ({
          id: leg.id,
          description: leg.description,
          odds: leg.odds,
        }))
      : [],
  };

  // Cache viewer-agnostic data only
  await setCached(cacheKey, cacheableParlay, 90);

  // Return with viewer-specific fields for current request
  const result: PublicParlay = {
    ...cacheableParlay,
    locked: isLocked,
    isUnlocked,
    is_liked_by_user: isLikedByUser,
  };

  return result;
}
