"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { calculateWinRate } from "./calculateWinRate";

export interface CreatorPreview {
  userId: string;
  username: string;
  avatarUrl: string;
  followersCount: number;
  totalParlays: number;
  winRateLifetime: string;
  last10Results: string[];
  isFollowing: boolean;
  isVerified: boolean;
}

/**
 * Get creator preview data for modal/profile
 * @param username - The username of the creator
 * @returns Creator preview data or null if not found
 */
export async function getCreatorPreview(username: string): Promise<CreatorPreview | null> {
  const supabase = await createSupabaseServerClient();

  // Get current user (if logged in)
  const {
    data: { user: currentUser },
  } = await supabase.auth.getUser();

  // Get creator user by username
  const { data: creatorUser, error: userError } = await supabase
    .from("users")
    .select("id, username, avatar_url")
    .eq("username", username.toUpperCase())
    .maybeSingle();

  if (userError || !creatorUser) {
    return null;
  }

  const creatorId = creatorUser.id;

  // Get followers count
  const { count: followersCount, error: followersError } = await supabase
    .from("followers")
    .select("*", { count: "exact", head: true })
    .eq("creator_id", creatorId);

  if (followersError) {
    console.error("Error fetching followers count:", followersError);
    // Return null to indicate data fetch failure
    return null;
  }

  // Get total parlays count
  const { count: totalParlays, error: parlaysError } = await supabase
    .from("parlays")
    .select("*", { count: "exact", head: true })
    .eq("creator_id", creatorId);

  if (parlaysError) {
    console.error("Error fetching parlays count:", parlaysError);
    // Return null to indicate data fetch failure
    return null;
  }

  // Get win rate
  const winRateLifetime = await calculateWinRate(creatorId);

  // Get last 10 settled parlays for performance history
  const { data: last10Parlays, error: last10Error } = await supabase
    .from("parlays")
    .select("status, is_win")
    .eq("creator_id", creatorId)
    .in("status", ["won", "lost"])
    .order("settled_at", { ascending: false })
    .limit(10);

  if (last10Error) {
    console.error("Error fetching last 10 parlays:", last10Error);
  }

  // Map to W/L format
  const last10Results: string[] = (last10Parlays || []).map((parlay) => {
    if (parlay.status === "won" || parlay.is_win === true) {
      return "W";
    }
    return "L";
  });

  // Pad with empty strings if less than 10
  while (last10Results.length < 10) {
    last10Results.push("");
  }

  // Check if current user is following
  let isFollowing = false;
  if (currentUser) {
    const { data: followData, error: followError } = await supabase
      .from("followers")
      .select("id")
      .eq("follower_id", currentUser.id)
      .eq("creator_id", creatorId)
      .maybeSingle();

    if (!followError && followData) {
      isFollowing = true;
    }
  }

  // Get avatar (use avatar_url if available, otherwise fallback to initials)
  const avatarUrl = creatorUser.avatar_url || (creatorUser.username
    ? creatorUser.username.substring(0, 2).toUpperCase()
    : "U");

  return {
    userId: creatorId,
    username: creatorUser.username || username,
    avatarUrl,
    followersCount: followersCount ?? 0,
    totalParlays: totalParlays ?? 0,
    winRateLifetime,
    last10Results,
    isFollowing,
    isVerified: false,
  };
}
