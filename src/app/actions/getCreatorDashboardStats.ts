"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getCreatorDashboardStats() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // Get all parlay IDs for this creator
  const { data: creatorParlays } = await supabase
    .from("parlays")
    .select("id")
    .eq("creator_id", user.id);

  const parlayIds = creatorParlays?.map((p) => p.id) ?? [];

  if (parlayIds.length === 0) {
    return {
      totalUnlocks: 0,
      revenueCents: 0,
    };
  }

  // Query unlocks for this creator's parlays
  const [{ count: unlockCount }, { data: revenue }] = await Promise.all([
    supabase
      .from("parlay_unlocks")
      .select("id", { count: "exact", head: true })
      .in("parlay_id", parlayIds),

    supabase
      .from("parlay_unlocks")
      .select("creator_earnings_cents")
      .in("parlay_id", parlayIds),
  ]);

  const totalRevenueCents =
    revenue?.reduce(
      (sum, r) => sum + (r.creator_earnings_cents || 0),
      0
    ) || 0;

  return {
    totalUnlocks: unlockCount || 0,
    revenueCents: totalRevenueCents,
  };
}
