"use server";

import { getUserNotifications, getUnreadCount } from "@/lib/server/notifications";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getNotifications() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { notifications: [], unreadCount: 0 };
  }

  const notifications = await getUserNotifications(user.id);
  const unreadCount = await getUnreadCount(user.id);

  return { notifications, unreadCount };
}
