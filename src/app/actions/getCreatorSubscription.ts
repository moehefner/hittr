"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe/server";
import { getCached, setCached } from "@/lib/odds/cache";
import Stripe from "stripe";

export interface CreatorSubscriptionInfo {
  planName: string;
  status: "active" | "canceling" | "canceled" | "inactive";
  priceCents: number | null;
  priceId: string | null;
  nextBillingDate: string | null;
  cancelAtPeriodEnd: boolean;
  stripeSubscriptionId: string | null;
  stripeCustomerId: string | null;
}

export async function getCreatorSubscription(): Promise<{
  success: boolean;
  subscription: CreatorSubscriptionInfo | null;
    error?: string;
}> {
  // Helper function to extract billing details from Stripe subscription
  function extractBillingDetails(
    stripeSubscription: Stripe.Subscription
  ): {
    priceCents: number | null;
    priceId: string | null;
    nextBillingDate: string | null;
    cancelAtPeriodEnd: boolean;
    status: "active" | "canceling" | "canceled" | "inactive";
  } {
    // Get price from subscription
    let priceCents: number | null = null;
    let priceId: string | null = null;
    if (stripeSubscription.items.data.length > 0) {
      const price = stripeSubscription.items.data[0].price;
      priceId = price.id;
      priceCents = price.unit_amount; // Stripe stores in cents
    }

    // Determine status
    let status: "active" | "canceling" | "canceled" | "inactive" = "active";
    let cancelAtPeriodEnd = false;
    
    if (stripeSubscription.status === "active") {
      if (stripeSubscription.cancel_at_period_end) {
        status = "canceling";
        cancelAtPeriodEnd = true;
      } else {
        status = "active";
        cancelAtPeriodEnd = false;
      }
    } else if (
      stripeSubscription.status === "canceled" ||
      stripeSubscription.status === "unpaid" ||
      stripeSubscription.status === "past_due"
    ) {
      status = "canceled";
    }

    // Get next billing date from current_period_end
    let nextBillingDate: string | null = null;
    if (stripeSubscription.current_period_end) {
      nextBillingDate = new Date(
        stripeSubscription.current_period_end * 1000
      ).toISOString();
    }

    return {
      priceCents,
      priceId,
      nextBillingDate,
      cancelAtPeriodEnd,
      status,
    };
  }

  try {
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, subscription: null, error: "Not authenticated" };
    }

    // Fetch creator row with has_active_subscription
    const { data: creator, error: creatorError } = await supabase
      .from("creators")
      .select("subscription_id, has_active_subscription, stripe_customer_id")
      .eq("user_id", user.id)
      .maybeSingle();

    // Never throw if creator row is missing - it's a valid state
    if (creatorError) {
      console.error("Error fetching creator:", creatorError);
      // Return User plan if there's an error fetching creator
      return {
        success: true,
        subscription: {
          planName: "User",
          status: "inactive",
          priceCents: null,
          priceId: null,
          nextBillingDate: null,
          cancelAtPeriodEnd: false,
          stripeSubscriptionId: null,
          stripeCustomerId: null,
        },
      };
    }

    // If no creator row OR has_active_subscription is false, return User plan
    if (!creator || !creator.has_active_subscription) {
      return {
        success: true,
        subscription: {
          planName: "User",
          status: "inactive",
          priceCents: null,
          priceId: null,
          nextBillingDate: null,
          cancelAtPeriodEnd: false,
          stripeSubscriptionId: null,
          stripeCustomerId: creator?.stripe_customer_id || null,
        },
      };
    }

    // Creator row exists AND has_active_subscription === true
    // Return Creator plan - Stripe is only for billing details, not plan determination
    // If subscription_id exists, fetch Stripe details; otherwise return Creator plan with limited info
    if (!creator.subscription_id) {
      // Creator tier but no Stripe subscription_id yet - still show Creator plan
      return {
        success: true,
        subscription: {
          planName: "Creator",
          status: "active",
          priceCents: null,
          priceId: null,
          nextBillingDate: null,
          cancelAtPeriodEnd: false,
          stripeSubscriptionId: null,
          stripeCustomerId: creator.stripe_customer_id || null,
        },
      };
    }

    // Fetch subscription details from Stripe using subscription_id (for billing details only)
    // Cache key for Stripe-derived billing details
    const cacheKey = `creator:subscription:${user.id}`;

    // Try to get cached Stripe billing details
    const cachedBilling = await getCached<{
      priceCents: number | null;
      priceId: string | null;
      nextBillingDate: string | null;
      cancelAtPeriodEnd: boolean;
      status: "active" | "canceling" | "canceled" | "inactive";
    }>(cacheKey);

    try {
      let stripeSubscription;
      let billingDetails: {
        priceCents: number | null;
        priceId: string | null;
        nextBillingDate: string | null;
        cancelAtPeriodEnd: boolean;
        status: "active" | "canceling" | "canceled" | "inactive";
      };

      // Fetch from Stripe (or use cache if available)
      if (cachedBilling) {
        // Use cached billing details
        billingDetails = cachedBilling;
        // Still fetch from Stripe in background to refresh cache (non-blocking)
        stripe.subscriptions.retrieve(creator.subscription_id).then((sub) => {
          const details = extractBillingDetails(sub);
          setCached(cacheKey, details, 60).catch(() => {
            // Silent fail on cache write
          });
        }).catch(() => {
          // Silent fail on background refresh
        });
      } else {
        // No cache, fetch from Stripe
        stripeSubscription = await stripe.subscriptions.retrieve(creator.subscription_id);
        billingDetails = extractBillingDetails(stripeSubscription);
        // Cache the billing details
        await setCached(cacheKey, billingDetails, 60);
      }

      return {
        success: true,
        subscription: {
          planName: "Creator",
          status: billingDetails.status,
          priceCents: billingDetails.priceCents,
          priceId: billingDetails.priceId,
          nextBillingDate: billingDetails.nextBillingDate,
          cancelAtPeriodEnd: billingDetails.cancelAtPeriodEnd,
          stripeSubscriptionId: creator.subscription_id,
          stripeCustomerId: creator.stripe_customer_id || null,
        },
      };
    } catch (stripeError: any) {
      // If Stripe fetch fails, try to use cached value if available
      if (cachedBilling) {
        return {
          success: true,
          subscription: {
            planName: "Creator",
            status: cachedBilling.status,
            priceCents: cachedBilling.priceCents,
            priceId: cachedBilling.priceId,
            nextBillingDate: cachedBilling.nextBillingDate,
            cancelAtPeriodEnd: cachedBilling.cancelAtPeriodEnd,
            stripeSubscriptionId: creator.subscription_id,
            stripeCustomerId: creator.stripe_customer_id || null,
          },
        };
      }

      // No cache available, fallback to default (has_active_subscription is still true)
      // Stripe failure must NOT downgrade the user to USER
      console.error("Error fetching Stripe subscription:", stripeError);
      return {
        success: true,
        subscription: {
          planName: "Creator",
          status: "active",
          priceCents: null,
          priceId: null,
          nextBillingDate: null,
          cancelAtPeriodEnd: false,
          stripeSubscriptionId: creator.subscription_id,
          stripeCustomerId: creator.stripe_customer_id || null,
        },
      };
    }
  } catch (error: any) {
    console.error("Error in getCreatorSubscription:", error);
    return {
      success: false,
      subscription: null,
      error: error?.message || "Failed to fetch subscription",
    };
  }
}
