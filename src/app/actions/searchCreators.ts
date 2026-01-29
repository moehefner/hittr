"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export type CreatorSearchResult = {
  id: string;
  username: string;
  avatar_url: string | null;
};

export async function searchCreators(query: string) {
  const supabase = await createSupabaseServerClient();

  // Empty query: return default creators (most followed or most recent)
  if (!query || query.trim().length === 0) {
    const { data, error } = await supabase
      .from("users")
      .select(`
        id,
        username,
        avatar_url,
        is_creator
      `)
      .eq("is_creator", true)
      .order("created_at", { ascending: false })
      .limit(10);

    if (error) {
      console.error("Search creators error:", error);
      return [];
    }

    return (data ?? []).map((user) => ({
      id: user.id,
      username: user.username || "",
      avatar_url: user.avatar_url || null,
    }));
  }

  // Require at least 2 characters for filtered search
  if (query.trim().length < 2) {
    return [];
  }

  const { data, error } = await supabase
    .from("users")
    .select(`
      id,
      username,
      avatar_url,
      is_creator
    `)
    .eq("is_creator", true)
    .ilike("username", `%${query.trim()}%`)
    .limit(10);

  if (error) {
    console.error("Search creators error:", error);
    return [];
  }

  return (data ?? []).map((user) => ({
    id: user.id,
    username: user.username || "",
    avatar_url: user.avatar_url || null,
  }));
}
