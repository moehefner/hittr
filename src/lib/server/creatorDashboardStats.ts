import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getCreatorDashboardStats(userId: string) {
  const supabase = await createSupabaseServerClient();

  // Get creator_id from creators table (user_id maps to users.id)
  const { data: creator } = await supabase
    .from("creators")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!creator) {
    // Return zero stats if user is not a creator
    return {
      profileViews: 0,
      totalUnlocks: 0,
      revenue: 0,
      conversion: 0,
    };
  }

  const creatorId = creator.user_id;

  // Count profile views
  const { count: profileViewsCount } = await supabase
    .from("creator_profile_views")
    .select("*", { count: "exact", head: true })
    .eq("creator_id", creatorId);

  const profileViews = profileViewsCount ?? 0;

  // Count total unlocks for this creator's parlays
  // First get all parlay IDs for this creator
  const { data: creatorParlays } = await supabase
    .from("parlays")
    .select("id")
    .eq("creator_id", creatorId);

  const parlayIds = creatorParlays?.map((p) => p.id) ?? [];

  let totalUnlocks = 0;
  let revenueCents = 0;

  if (parlayIds.length > 0) {
    // Count unlocks for these parlays
    const { count: unlocksCount } = await supabase
      .from("parlay_unlocks")
      .select("*", { count: "exact", head: true })
      .in("parlay_id", parlayIds);

    totalUnlocks = unlocksCount ?? 0;

    // Sum creator earnings from parlay_unlocks
    const { data: unlocks } = await supabase
      .from("parlay_unlocks")
      .select("creator_earnings_cents")
      .in("parlay_id", parlayIds);

    revenueCents = unlocks?.reduce((sum, unlock) => {
      return sum + (unlock.creator_earnings_cents || 0);
    }, 0) ?? 0;
  }

  const revenue = revenueCents / 100; // Convert cents to dollars

  // Calculate conversion rate
  const conversion = profileViews === 0 ? 0 : totalUnlocks / profileViews;

  return {
    profileViews,
    totalUnlocks,
    revenue,
    conversion,
  };
}
