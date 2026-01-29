"use server";

import { stripe } from "@/lib/stripe/server";

export async function cancelCreatorSubscription(subscriptionId: string): Promise<void> {
  // Call Stripe to cancel subscription at period end
  await stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: true,
  });
  
  // DO NOT update database - webhook will handle it
  // DO NOT return UI messages - throw if Stripe fails
}
