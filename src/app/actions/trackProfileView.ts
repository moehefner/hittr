"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/auth";

export async function trackProfileView(creatorUserId: string) {
  const user = await getUser();
  const supabase = await createSupabaseServerClient();

  // Fire-and-forget: insert profile view, don't block on errors
  await supabase
    .from("creator_profile_views")
    .insert({
      creator_id: creatorUserId,
      viewer_id: user?.id ?? null,
    })
    .catch(() => {
      // Silently fail - don't block rendering
    });
}
