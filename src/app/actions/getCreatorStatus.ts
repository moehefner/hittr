"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getCreatorStatus() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      isCreator: false,
      subscriptionStatus: null,
    };
  }

  // Check if user is a creator
  // Only subscribed users are creators (has_active_subscription must be true)
  const { data: creator } = await supabase
    .from("creators")
    .select("has_active_subscription")
    .eq("user_id", user.id)
    .single();

  if (!creator || !creator.has_active_subscription) {
    return {
      isCreator: false,
      subscriptionStatus: null,
    };
  }

  return {
    isCreator: true,
    subscriptionStatus: "active",
  };
}

