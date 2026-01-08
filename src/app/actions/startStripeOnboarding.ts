"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createConnectAccount, createAccountLink } from "@/lib/stripe/connect";

export async function startStripeOnboarding(userId: string) {
  const supabase = await createSupabaseServerClient();

  let { data: creator } = await supabase
    .from("creators")
    .select("stripe_account_id")
    .eq("user_id", userId)
    .single();

  let accountId = creator?.stripe_account_id;

  if (!accountId) {
    const account = await createConnectAccount(userId);
    accountId = account.id;

    await supabase
      .from("creators")
      .update({ stripe_account_id: accountId })
      .eq("user_id", userId);
  }

  const link = await createAccountLink(
    accountId,
    `${process.env.NEXT_PUBLIC_APP_URL}/account`,
    `${process.env.NEXT_PUBLIC_APP_URL}/account`
  );

  return link.url;
}
