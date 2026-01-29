"use server";

import { stripe } from "@/lib/stripe/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getStripeLoginLink(accountId: string) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("UNAUTHORIZED");
  }

  // Verify the account belongs to the user
  const { data: creator } = await supabase
    .from("creators")
    .select("stripe_account_id")
    .eq("user_id", user.id)
    .eq("stripe_account_id", accountId)
    .maybeSingle();

  if (!creator) {
    throw new Error("STRIPE_NOT_CONNECTED");
  }

  const loginLink = await stripe.accounts.createLoginLink(accountId);

  return { url: loginLink.url };
}
