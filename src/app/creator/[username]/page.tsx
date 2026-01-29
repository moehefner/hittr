import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAccountByUsername } from "@/lib/server/account";
import { CreatorProfileClient } from "./CreatorProfileClient";
import { getCreatorParlays } from "@/app/actions/getCreatorParlays";
import { calculateWinRate } from "@/app/actions/calculateWinRate";
import { getCreatorDashboardStats } from "@/lib/server/creatorDashboardStats";
import { isFollowingCreator } from "@/app/actions/isFollowingCreator";
import { AppHeaderServer } from "@/components/app/AppHeaderServer";

export default async function CreatorProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const supabase = await createSupabaseServerClient();

  // Get creator user data
  const creator = await getAccountByUsername(username);

  if (!creator) {
    return (
      <CreatorProfileClient 
        username={username} 
        creatorId=""
        avatarUrl={null}
        bio={null}
        isVerified={false}
        followerCount={0}
        joinedAt=""
        isFollowingInitial={false}
        parlays={[]} 
        winRate="--" 
        wins={0}
        losses={0}
        dashboardStats={null} 
      />
    );
  }

  // Get current user session for viewer_id (if logged in)
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  // Track profile view (fire-and-forget, don't block rendering)
  (async () => {
    try {
      await supabase
        .from("creator_profile_views")
        .insert({
          creator_id: creator.id,
          viewer_id: authUser?.id ?? null,
        });
    } catch {
      // Silently fail - don't block rendering
    }
  })();

  // Fetch follower count
  let followerCount = 0;
  try {
    const { count } = await supabase
      .from("followers")
      .select("id", { count: "exact", head: true })
      .eq("creator_id", creator.id);
    followerCount = count || 0;
  } catch (error) {
    console.error("Creator profile: Failed to fetch follower count", error);
  }

  // Check if creator is verified (has entry in creators table)
  let isVerified = false;
  try {
    const { data: creatorRecord } = await supabase
      .from("creators")
      .select("user_id")
      .eq("user_id", creator.id)
      .maybeSingle();
    isVerified = !!creatorRecord;
  } catch (error) {
    console.error("Creator profile: Failed to check verification", error);
  }

  // Get following status (if authenticated)
  let isFollowingInitial = false;
  if (authUser) {
    try {
      isFollowingInitial = await isFollowingCreator(creator.id);
    } catch (error) {
      console.error("Creator profile: Failed to check following status", error);
    }
  }

  // Fetch creator parlays with status
  let creatorParlays: any[] = [];
  let winRate = "--";
  let dashboardStats = null;

  try {
    creatorParlays = await getCreatorParlays(creator.id);
  } catch (error) {
    console.error("Creator profile: Failed to fetch parlays", error);
  }

  // Calculate W-L stats from parlays
  let wins = 0;
  let losses = 0;
  creatorParlays.forEach((parlay: any) => {
    if (parlay.status === "won") {
      wins++;
    } else if (parlay.status === "lost") {
      losses++;
    }
  });

  try {
    winRate = await calculateWinRate(creator.id);
  } catch (error) {
    console.error("Creator profile: Failed to calculate win rate", error);
  }

  try {
    dashboardStats = await getCreatorDashboardStats(creator.id);
  } catch (error) {
    console.error("Creator profile: Failed to fetch dashboard stats", error);
  }

  // Format joined date
  const joinedAt = creator.created_at 
    ? new Date(creator.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "";

  return (
    <>
      <AppHeaderServer />
      <CreatorProfileClient
        username={username}
        creatorId={creator.id}
        avatarUrl={(creator as any).avatar_url || null}
        bio={(creator as any).bio || null}
        isVerified={isVerified}
        followerCount={followerCount}
        joinedAt={joinedAt}
        isFollowingInitial={isFollowingInitial}
        parlays={creatorParlays}
        winRate={winRate}
        wins={wins}
        losses={losses}
        dashboardStats={dashboardStats}
      />
    </>
  );
}
