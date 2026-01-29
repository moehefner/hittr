"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rateLimit";

export async function unlikeParlay(parlayId: string) {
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

  const { error } = await supabase
    .from("parlay_likes")
    .delete()
    .eq("parlay_id", parlayId)
    .eq("user_id", user.id);

  if (error) {
    console.error("Error unliking parlay:", error);
    return { success: false, error: error.message };
  }

  return { success: true };
}
