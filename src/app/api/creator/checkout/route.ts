import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
});

export async function POST() {
  const supabase = await createSupabaseServerClient();

  // 1. Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (!user || authError) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  // 2. Create Stripe Checkout Session
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",

    line_items: [
      {
        price: process.env.STRIPE_CREATOR_PRICE_ID!,
        quantity: 1,
      },
    ],

    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/creator/onboarding`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/account`,

    customer_email: user.email ?? undefined,

    metadata: {
      user_id: user.id,
      type: "creator_subscription",
    },
  });

  // 3. Return checkout URL
  return NextResponse.json({ url: session.url });
}

export async function GET() {
  const supabase = await createSupabaseServerClient();

  // 1. Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (!user || authError) {
    return NextResponse.redirect(new URL("/auth", process.env.NEXT_PUBLIC_APP_URL!));
  }

  // 2. Create Stripe Checkout Session
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",

    line_items: [
      {
        price: process.env.STRIPE_CREATOR_PRICE_ID!,
        quantity: 1,
      },
    ],

    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/creator/onboarding`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/account`,

    customer_email: user.email ?? undefined,

    metadata: {
      user_id: user.id,
      type: "creator_subscription",
    },
  });

  // 3. Redirect to Stripe Checkout
  if (session.url) {
    return NextResponse.redirect(session.url);
  }

  return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 });
}
