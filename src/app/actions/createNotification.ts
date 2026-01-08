"use server";

import { createNotification as createNotificationHelper } from "@/lib/server/notifications";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function createNotification({
  type,
  title,
  body,
}: {
  type: string;
  title: string;
  body?: string | null;
}) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false };
  }

  return await createNotificationHelper({
    user_id: user.id,
    type,
    title,
    body,
  });
}
