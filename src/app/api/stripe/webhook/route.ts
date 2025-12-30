import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe/client";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import Stripe from "stripe";

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature");
  const body = await req.text();

  if (!sig || !process.env.STRIPE_WEBHOOK_SECRET) {
    return new NextResponse("Webhook error", { status: 400 });
  }

  const stripe = getStripe();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return new NextResponse("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.user_id;
    const amount = Number(session.metadata?.amount);

    if (!userId || !amount) {
      return new NextResponse("Invalid metadata", { status: 400 });
    }

    const supabase = createSupabaseServerClient();

    await supabase.rpc("credit_wallet", {
      p_user_id: userId,
      p_amount: amount,
    });
  }

  return NextResponse.json({ received: true });
}

