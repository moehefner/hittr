"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getFollowers(userId: string) {
  const supabase = await createSupabaseServerClient();

  const { data: follows, error } = await supabase
    .from("followers")
    .select("follower_id")
    .eq("creator_id", userId);

  if (error) {
    console.error("Error fetching followers:", error);
    return [];
  }

  if (!follows || follows.length === 0) {
    return [];
  }

  // Get follower IDs
  const followerIds = follows.map((f: any) => f.follower_id).filter(Boolean);
  
  if (followerIds.length === 0) {
    return [];
  }

  // Get user profiles with avatar and verification
  const { data: users } = await supabase
    .from("users")
    .select("id, username, avatar_url")
    .in("id", followerIds);

  const { data: creators } = await supabase
    .from("creators")
    .select("user_id")
    .in("user_id", followerIds);

  const verifiedUserIds = new Set(creators?.map((c) => c.user_id) || []);

  return (users || []).map((user) => ({
    id: user.id,
    username: user.username || "",
    avatar_url: user.avatar_url || null,
    is_verified: verifiedUserIds.has(user.id),
    is_creator: verifiedUserIds.has(user.id), // is_verified implies is_creator
  }));
}
