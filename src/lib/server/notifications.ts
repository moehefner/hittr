import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  is_read: boolean;
  created_at: string;
}

export async function getUserNotifications(userId: string) {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Error fetching notifications:", error);
    return [];
  }

  return (data || []) as Notification[];
}

export async function getUnreadCount(userId: string) {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact" })
    .eq("user_id", userId)
    .eq("is_read", false);

  if (error) {
    console.error("Error fetching unread count:", error);
    return 0;
  }

  return data?.length || 0;
}

export async function markNotificationRead(notificationId: string) {
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", notificationId);

  if (error) {
    console.error("Error marking notification as read:", error);
    throw new Error("Failed to mark notification as read");
  }

  return { success: true };
}

export async function createNotification({
  user_id,
  type,
  title,
  body,
}: {
  user_id: string;
  type: string;
  title: string;
  body?: string | null;
}) {
  const supabase = await createSupabaseServerClient();

  const { error } = await supabase.from("notifications").insert({
    user_id,
    type,
    title,
    body: body || null,
    is_read: false,
  });

  if (error) {
    console.error("Error creating notification:", error);
    // Don't throw - notifications are non-critical
    return { success: false };
  }

  return { success: true };
}
