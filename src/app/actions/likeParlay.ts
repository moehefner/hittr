"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rateLimit";

export async function likeParlay(parlayId: string) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  // Rate limiting: 20 like/unlike actions per 60 seconds per user
  const rateLimitResult = await rateLimit(
    `like:user:${user.id}`,
    20,
    60
  );

  if (!rateLimitResult.allowed) {
    throw new Error("Too many actions. Please slow down.");
  }

  // Insert like (unique constraint will prevent duplicates)
  const { error } = await supabase
    .from("parlay_likes")
    .insert({
      parlay_id: parlayId,
      user_id: user.id,
    })
    .select()
    .single();

  // If error is due to duplicate, that's fine - user already liked it
  if (error && error.code !== "23505") {
    console.error("Error liking parlay:", error);
    return { success: false, error: error.message };
  }

  return { success: true };
}
