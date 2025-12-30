import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe/client";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { amount } = await req.json();

  if (!amount || amount < 10) {
    return NextResponse.json(
      { error: "Minimum deposit is $10" },
      { status: 400 }
    );
  }

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "Hittr Wallet Deposit",
          },
          unit_amount: amount * 100,
        },
        quantity: 1,
      },
    ],
    metadata: {
      user_id: user.id,
      amount: amount.toString(),
    },
    success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/app?deposit=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}/app?deposit=cancel`,
  });

  return NextResponse.json({ url: session.url });
}

