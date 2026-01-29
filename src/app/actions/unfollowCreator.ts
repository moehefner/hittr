"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

/**
 * Unfollow a creator
 * @param creatorId - The user ID of the creator to unfollow
 * @returns Success status and error message if any
 */
export async function unfollowCreator(creatorId: string): Promise<{ success: boolean; error?: string }> {
  const supabase = await createSupabaseServerClient();

  // Get current user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Not authenticated" };
  }

  // Delete follow relationship
  const { error } = await supabase
    .from("followers")
    .delete()
    .eq("follower_id", user.id)
    .eq("creator_id", creatorId);

  if (error) {
    console.error("Error unfollowing creator:", error);
    return { success: false, error: "Failed to unfollow creator" };
  }

  // Revalidate relevant paths
  revalidatePath("/app");
  revalidatePath(`/creator/[username]`, "page");

  return { success: true };
}
