"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getCreatorWallet(userId: string) {
  const supabase = await createSupabaseServerClient();

  const { data: creator } = await supabase
    .from("creators")
    .select("earnings_cents, payouts_enabled, stripe_account_id")
    .eq("user_id", userId)
    .single();

  const { data: withdrawals } = await supabase
    .from("creator_withdrawals")
    .select("*")
    .eq("creator_id", userId)
    .order("created_at", { ascending: false });

  return {
    balanceCents: creator?.earnings_cents ?? 0,
    payoutsEnabled: creator?.payouts_enabled ?? false,
    hasStripeAccount: !!creator?.stripe_account_id,
    withdrawals: withdrawals ?? [],
  };
}
