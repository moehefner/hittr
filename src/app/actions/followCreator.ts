"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

/**
 * Follow a creator
 * @param creatorId - The user ID of the creator to follow
 * @returns Success status and error message if any
 */
export async function followCreator(creatorId: string): Promise<{ success: boolean; error?: string }> {
  const supabase = await createSupabaseServerClient();

  // Get current user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, error: "Not authenticated" };
  }

  // Prevent self-follow
  if (user.id === creatorId) {
    return { success: false, error: "Cannot follow yourself" };
  }

  // Insert follow relationship
  const { error } = await supabase.from("followers").insert({
    follower_id: user.id,
    creator_id: creatorId,
  });

  if (error) {
    // Handle unique constraint violation (already following)
    if (error.code === "23505") {
      return { success: false, error: "Already following this creator" };
    }
    return { success: false, error: "Failed to follow creator" };
  }

  // Create notification for creator
  try {
    const { data: followerUser } = await supabase
      .from("users")
      .select("username")
      .eq("id", user.id)
      .single();

    const { createNotification } = await import("@/lib/server/notifications");
    await createNotification({
      user_id: creatorId,
      type: "new_follower",
      title: "New Follower",
      body: followerUser?.username ? `@${followerUser.username} started following you` : "Someone started following you",
    });
  } catch (notifError) {
    // Silent fail - notification is non-critical
  }

  // Revalidate relevant paths
  revalidatePath("/app");
  revalidatePath(`/creator/[username]`, "page");

  return { success: true };
}

/**
 * Unfollow a creator
 * @param creatorId - The user ID of the creator to unfollow
 * @returns Success status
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
    return { success: false, error: "Failed to unfollow creator" };
  }

  // Revalidate relevant paths
  revalidatePath("/app");
  revalidatePath(`/creator/[username]`, "page");

  return { success: true };
}
