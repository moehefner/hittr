"use server";

import { getCreatorByUserId } from "@/lib/server/getCreatorByUserId";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getCreatorEligibility() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const creator = await getCreatorByUserId(user.id);

  if (!creator) {
    console.error("Creator Eligibility: Creator profile missing", {
      user_id: user.id.slice(0, 8) + "...",
      query: "getCreatorByUserId",
      auth_user_exists: true,
    });
    return null;
  }

  // Check if subscription is active (null-safe)
  const isActive =
    creator.has_active_subscription === true ||
    creator.subscription_status === "active";

  if (!isActive) {
    return {
      canSetPrice: false,
      eligible: false,
      reason: "NO_ACTIVE_SUBSCRIPTION",
      accountAgeDays: 0,
      free_parlays_posted: creator.free_parlays_posted || 0,
      free_parlays_graded: creator.free_parlays_graded || 0,
      has_active_subscription: false,
    };
  }

  // Null-safe account age calculation
  const accountAgeDays = creator.created_at
    ? (Date.now() - new Date(creator.created_at).getTime()) / (1000 * 60 * 60 * 24)
    : 0;

  const canSetPrice =
    isActive &&
    accountAgeDays >= 5 &&
    (creator.free_parlays_posted || 0) >= 5 &&
    (creator.free_parlays_graded || 0) >= 5;

  return {
    canSetPrice,
    accountAgeDays,
    free_parlays_posted: creator.free_parlays_posted || 0,
    free_parlays_graded: creator.free_parlays_graded || 0,
    has_active_subscription: isActive,
  };
}


