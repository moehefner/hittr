"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe/server";

export async function createCustomerPortalSession(): Promise<{
  success: boolean;
  url?: string;
  error?: string;
}> {
  try {
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Not authenticated" };
    }

    // Fetch user's Stripe customer ID
    const { data: userRow } = await supabase
      .from("users")
      .select("stripe_customer_id")
      .eq("id", user.id)
      .single();

    if (!userRow || !userRow.stripe_customer_id) {
      return { success: false, error: "No Stripe customer found" };
    }

    // Create Stripe Customer Portal session
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: userRow.stripe_customer_id,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/account?tab=settings`,
    });

    return { success: true, url: portalSession.url };
  } catch (error: any) {
    console.error("Error creating customer portal session:", error);
    return {
      success: false,
      error: error?.message || "Failed to create portal session",
    };
  }
}
