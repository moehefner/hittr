"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

const HOLD_HOURS = 72;

export async function getCreatorBalance() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // Get all parlay IDs for this creator
  const { data: allParlays } = await supabase
    .from("parlays")
    .select("id")
    .eq("creator_id", user.id);

  const parlayIds = allParlays?.map((p) => p.id) ?? [];

  if (parlayIds.length === 0) {
    return {
      availableBalanceCents: 0,
      pendingBalanceCents: 0,
    };
  }

  // Get all unlocks with creator earnings
  const { data: unlocks } = await supabase
    .from("parlay_unlocks")
    .select("creator_earnings_cents, created_at")
    .in("parlay_id", parlayIds);

  const now = new Date();
  const holdThreshold = new Date(now.getTime() - HOLD_HOURS * 60 * 60 * 1000);

  let availableEarnings = 0;
  let pendingEarnings = 0;

  unlocks?.forEach((unlock) => {
    const unlockDate = new Date(unlock.created_at);
    const earnings = unlock.creator_earnings_cents || 0;

    if (unlockDate < holdThreshold) {
      availableEarnings += earnings;
    } else {
      pendingEarnings += earnings;
    }
  });

  // Get total withdrawals
  const { data: withdrawals } = await supabase
    .from("creator_withdrawals")
    .select("amount_cents")
    .eq("creator_id", user.id)
    .in("status", ["pending", "paid"]);

  const totalWithdrawn =
    withdrawals?.reduce((sum, w) => sum + (w.amount_cents || 0), 0) || 0;

  // Get most recent withdrawal for cooldown check
  const { data: recentWithdrawal } = await supabase
    .from("creator_withdrawals")
    .select("created_at")
    .eq("creator_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const COOLDOWN_HOURS = 48;
  let isCooldownActive = false;
  if (recentWithdrawal) {
    const cooldownEnd = new Date(recentWithdrawal.created_at);
    cooldownEnd.setHours(cooldownEnd.getHours() + COOLDOWN_HOURS);
    isCooldownActive = new Date() < cooldownEnd;
  }

  const availableBalanceCents = Math.max(0, availableEarnings - totalWithdrawn);

  return {
    availableBalanceCents,
    pendingBalanceCents: pendingEarnings,
    isCooldownActive,
  };
}
