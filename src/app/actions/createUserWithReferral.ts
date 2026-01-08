"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { generateReferralCode } from "@/lib/server/referralCode";

export async function createUserWithReferral(
  userId: string,
  username: string,
  referralCode?: string | null
) {
  const supabase = await createSupabaseServerClient();

  // Generate unique referral code for new user
  let userReferralCode = generateReferralCode();
  let isUnique = false;
  let attempts = 0;
  const maxAttempts = 10;

  while (!isUnique && attempts < maxAttempts) {
    const { data: existing } = await supabase
      .from("users")
      .select("id")
      .eq("referral_code", userReferralCode)
      .maybeSingle();

    if (!existing) {
      isUnique = true;
    } else {
      userReferralCode = generateReferralCode();
      attempts++;
    }
  }

  if (!isUnique) {
    throw new Error("Failed to generate unique referral code");
  }

  // Insert user with referral code
  const { error: userError } = await supabase.from("users").insert({
    id: userId,
    username,
    referral_code: userReferralCode,
  });

  if (userError) {
    throw new Error("FAILED_TO_CREATE_USER");
  }

  // Handle referral if provided
  if (referralCode) {
    // Find referrer by referral code
    const { data: referrer } = await supabase
      .from("users")
      .select("id")
      .eq("referral_code", referralCode)
      .maybeSingle();

    if (referrer && referrer.id !== userId) {
      // Prevent self-referrals
      // Insert referral record (idempotent - UNIQUE constraint handles duplicates)
      await supabase.from("referrals").insert({
        referrer_id: referrer.id,
        referred_id: userId,
        rewarded: false,
      });
    }
  }

  return { success: true, referralCode: userReferralCode };
}
