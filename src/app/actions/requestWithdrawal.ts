"use server";

import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2023-10-16",
});

const MIN_WITHDRAWAL_CENTS = 5000;

export async function requestWithdrawal(userId: string, amountCents: number) {
  const supabase = createSupabaseServiceRoleClient();

  if (amountCents < MIN_WITHDRAWAL_CENTS) {
    throw new Error("Minimum withdrawal is $50");
  }

  const { data: creator } = await supabase
    .from("creators")
    .select("earnings_cents, stripe_account_id, payouts_enabled")
    .eq("user_id", userId)
    .single();

  if (!creator?.payouts_enabled || !creator.stripe_account_id) {
    throw new Error("Stripe payouts not enabled");
  }

  if (creator.earnings_cents < amountCents) {
    throw new Error("Insufficient balance");
  }

  const transfer = await stripe.transfers.create({
    amount: amountCents,
    currency: "usd",
    destination: creator.stripe_account_id,
  });

  await supabase.from("creator_withdrawals").insert({
    creator_id: userId,
    amount_cents: amountCents,
    stripe_transfer_id: transfer.id,
    status: "paid",
  });

  await supabase
    .from("creators")
    .update({
      earnings_cents: creator.earnings_cents - amountCents,
    })
    .eq("user_id", userId);

  return { success: true };
}
