import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAccountByUsername } from "@/lib/server/account";
import { CreatorProfileClient } from "./CreatorProfileClient";

export default async function CreatorProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const supabase = await createSupabaseServerClient();

  // Get creator user data
  const creator = await getAccountByUsername(username);

  // Get current user session for viewer_id (if logged in)
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  // Track profile view (fire-and-forget, don't block rendering)
  if (creator) {
    await supabase
      .from("creator_profile_views")
      .insert({
        creator_id: creator.id,
        viewer_id: authUser?.id ?? null,
      })
      .catch(() => {
        // Silently fail - don't block rendering
      });
  }

  return <CreatorProfileClient username={username} />;
}
