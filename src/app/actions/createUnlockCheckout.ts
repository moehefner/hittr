"use server";

import { stripe } from "@/lib/stripe/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function createUnlockCheckout(parlayId: string) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  // Fetch parlay
  const { data: parlay, error: parlayError } = await supabase
    .from("parlays")
    .select("id, creator_id, price_cents, locked")
    .eq("id", parlayId)
    .single();

  if (parlayError || !parlay) {
    throw new Error("PARLAY_NOT_FOUND");
  }

  // Block creator from unlocking own parlay
  if (parlay.creator_id === user.id) {
    throw new Error("CANNOT_UNLOCK_OWN");
  }

  // Check if already unlocked
  const { data: existing } = await supabase
    .from("parlay_unlocks")
    .select("id")
    .eq("user_id", user.id)
    .eq("parlay_id", parlayId)
    .maybeSingle();

  if (existing) {
    throw new Error("ALREADY_UNLOCKED");
  }

  // If price is 0, return free flag (client will call unlockFreeParlay)
  if (parlay.price_cents === 0) {
    return { free: true };
  }

  // Create Stripe PaymentIntent
  const intent = await stripe.paymentIntents.create({
    amount: parlay.price_cents,
    currency: "usd",
    metadata: {
      user_id: user.id,
      parlay_id: parlay.id,
      creator_id: parlay.creator_id,
      price_cents: parlay.price_cents.toString(),
    },
  });

  return {
    clientSecret: intent.client_secret,
  };
}

