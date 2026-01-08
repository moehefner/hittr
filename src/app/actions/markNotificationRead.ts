"use server";

import { markNotificationRead as markRead } from "@/lib/server/notifications";

export async function markNotificationRead(notificationId: string) {
  await markRead(notificationId);
  return { success: true };
}
