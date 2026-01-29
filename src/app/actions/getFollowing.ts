"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getFollowing(userId: string) {
  const supabase = await createSupabaseServerClient();

  const { data: follows, error } = await supabase
    .from("followers")
    .select("creator_id")
    .eq("follower_id", userId);

  if (error) {
    console.error("Error fetching following:", error);
    return [];
  }

  if (!follows || follows.length === 0) {
    return [];
  }

  // Get creator IDs
  const creatorIds = follows.map((f: any) => f.creator_id).filter(Boolean);
  
  if (creatorIds.length === 0) {
    return [];
  }

  // Get user profiles with avatar and verification
  const { data: users } = await supabase
    .from("users")
    .select("id, username, avatar_url")
    .in("id", creatorIds);

  const { data: creators } = await supabase
    .from("creators")
    .select("user_id")
    .in("user_id", creatorIds);

  const verifiedUserIds = new Set(creators?.map((c) => c.user_id) || []);

  return (users || []).map((user) => ({
    id: user.id,
    username: user.username || "",
    avatar_url: user.avatar_url || null,
    is_verified: verifiedUserIds.has(user.id),
    is_creator: verifiedUserIds.has(user.id), // is_verified implies is_creator
  }));
}
