"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function isFollowingCreator(creatorId: string): Promise<boolean> {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return false;
  }

  const { data, error } = await supabase
    .from("followers")
    .select("id")
    .eq("follower_id", user.id)
    .eq("creator_id", creatorId)
    .maybeSingle();

  if (error || !data) {
    return false;
  }

  return true;
}
