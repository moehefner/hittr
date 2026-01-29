"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export type PaidPostEligibility = {
  canPostPaid: boolean;
  nextAvailableAt: Date | null;
  hoursRemaining: number | null;
  minutesRemaining: number | null;
  reason: "eligible" | "cooldown" | "not_enough_free_posts" | "not_enough_time_as_creator" | "dev_bypass";
};

/**
 * Check if creator can post a paid parlay and when next paid post is available.
 * Assumes 24-hour cooldown between paid posts.
 * 
 * DEV BYPASS: If NEXT_PUBLIC_DEV_BYPASS_COOLDOWNS === "true", cooldown checks are skipped.
 */
export async function getPaidPostEligibility(): Promise<PaidPostEligibility> {
  // DEV ONLY: Bypass cooldown checks when env flag is set
  const DEV_BYPASS_COOLDOWNS = process.env.NEXT_PUBLIC_DEV_BYPASS_COOLDOWNS === "true";
  
  if (DEV_BYPASS_COOLDOWNS) {
    return {
      canPostPaid: true,
      nextAvailableAt: null,
      hoursRemaining: null,
      minutesRemaining: null,
      reason: "dev_bypass", // DEV-only field
    };
  }

  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      canPostPaid: false,
      nextAvailableAt: null,
      hoursRemaining: null,
      minutesRemaining: null,
      reason: "not_enough_time_as_creator",
    };
  }

  // Check if user is a creator
  const { data: creator } = await supabase
    .from("creators")
    .select("creator_since, created_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!creator) {
    return {
      canPostPaid: false,
      nextAvailableAt: null,
      hoursRemaining: null,
      minutesRemaining: null,
      reason: "not_enough_time_as_creator",
    };
  }

  // Check if creator for >= 3 days
  const creatorSince = creator.creator_since || creator.created_at;
  const daysAsCreator = (Date.now() - new Date(creatorSince).getTime()) / (1000 * 60 * 60 * 24);
  
  if (daysAsCreator < 3) {
    return {
      canPostPaid: false,
      nextAvailableAt: null,
      hoursRemaining: null,
      minutesRemaining: null,
      reason: "not_enough_time_as_creator",
    };
  }

  // Check if has posted 3 free parlays
  const { count: freePostCount } = await supabase
    .from("parlays")
    .select("id", { count: "exact", head: true })
    .eq("creator_id", user.id)
    .eq("price_cents", 0);

  if ((freePostCount || 0) < 3) {
    return {
      canPostPaid: false,
      nextAvailableAt: null,
      hoursRemaining: null,
      minutesRemaining: null,
      reason: "not_enough_free_posts",
    };
  }

  // Get creator's last paid post
  const { data: lastPaidPost } = await supabase
    .from("parlays")
    .select("created_at")
    .eq("creator_id", user.id)
    .gt("price_cents", 0)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!lastPaidPost) {
    // Eligible - no paid posts yet
    return {
      canPostPaid: true,
      nextAvailableAt: null,
      hoursRemaining: null,
      minutesRemaining: null,
      reason: "eligible",
    };
  }

  const lastPostDate = new Date(lastPaidPost.created_at);
  const now = new Date();
  const hoursSinceLastPost = (now.getTime() - lastPostDate.getTime()) / (1000 * 60 * 60);
  const COOLDOWN_HOURS = 24;

  if (hoursSinceLastPost >= COOLDOWN_HOURS) {
    // Cooldown expired, eligible
    return {
      canPostPaid: true,
      nextAvailableAt: null,
      hoursRemaining: null,
      minutesRemaining: null,
      reason: "eligible",
    };
  }

  // Still in cooldown
  const hoursRemaining = Math.floor(COOLDOWN_HOURS - hoursSinceLastPost);
  const minutesRemaining = Math.floor((COOLDOWN_HOURS - hoursSinceLastPost - hoursRemaining) * 60);
  const nextAvailableAt = new Date(lastPostDate.getTime() + COOLDOWN_HOURS * 60 * 60 * 1000);

  return {
    canPostPaid: false,
    nextAvailableAt,
    hoursRemaining,
    minutesRemaining,
    reason: "cooldown",
  };
}
