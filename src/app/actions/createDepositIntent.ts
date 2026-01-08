"use server";

import { stripe } from "@/lib/stripe/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const MIN_DEPOSIT_CENTS = 1000; // $10

export async function createDepositIntent(amountCents: number) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  // Validate minimum deposit
  if (amountCents < MIN_DEPOSIT_CENTS) {
    throw new Error("MINIMUM_DEPOSIT_$10");
  }

  // Deposit rate limiting (soft protection)
  const TEN_MINUTES_AGO = new Date(Date.now() - 10 * 60 * 1000);

  const { count } = await supabase
    .from("wallet_deposits")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .gte("created_at", TEN_MINUTES_AGO.toISOString());

  if ((count || 0) >= 3) {
    throw new Error("DEPOSIT_RATE_LIMIT");
  }

  // Create Stripe PaymentIntent
  const intent = await stripe.paymentIntents.create({
    amount: amountCents,
    currency: "usd",
    metadata: {
      user_id: user.id,
      deposit_cents: amountCents.toString(),
      type: "wallet_deposit",
    },
  });

  return {
    clientSecret: intent.client_secret,
  };
}
