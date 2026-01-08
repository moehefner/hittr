"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe/server";

export async function createCreatorCheckout() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Not authenticated");
  }

  // Fetch user row
  const { data: userRow } = await supabase
    .from("users")
    .select("id, email, stripe_customer_id")
    .eq("id", user.id)
    .single();

  if (!userRow) {
    throw new Error("User not found");
  }

  let customerId = userRow.stripe_customer_id;

  // Create Stripe customer if missing
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: userRow.email || undefined,
      metadata: {
        user_id: user.id,
      },
    });

    customerId = customer.id;

    // Save customer ID to user row
    await supabase
      .from("users")
      .update({ stripe_customer_id: customerId })
      .eq("id", user.id);
  }

  // Create Stripe Checkout Session
  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    line_items: [
      {
        price: process.env.STRIPE_CREATOR_PRICE_ID!,
        quantity: 1,
      },
    ],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/creator/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/creator/subscribe?canceled=true`,
    metadata: {
      user_id: user.id,
    },
  });

  if (!session.url) {
    throw new Error("Failed to create checkout session");
  }

  return { url: session.url };
}


