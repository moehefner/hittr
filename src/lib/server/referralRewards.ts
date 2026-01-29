import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";

const REFERRAL_REWARD_CENTS = 1000; // $10
const MIN_DEPOSIT_CENTS = 1000; // $10
const MIN_SPEND_CENTS = 1000; // $10
const MAX_REFERRAL_REWARDS = 25;

export async function checkAndRewardReferral(referredUserId: string) {
  const supabase = createSupabaseServiceRoleClient();

  // Find referral record
  const { data: referral } = await supabase
    .from("referrals")
    .select("id, referrer_id, referred_id, rewarded")
    .eq("referred_id", referredUserId)
    .eq("rewarded", false)
    .maybeSingle();

  if (!referral) {
    return; // No referral or already rewarded
  }

  // Check referral reward cap for referrer
  const { count: rewardCount } = await supabase
    .from("referrals")
    .select("*", { count: "exact", head: true })
    .eq("referrer_id", referral.referrer_id)
    .eq("rewarded", true);

  if ((rewardCount || 0) >= MAX_REFERRAL_REWARDS) {
    return; // Referrer has reached maximum referral rewards
  }

  // Check if referred user has deposited ≥ $10
  const { data: deposits } = await supabase
    .from("wallet_deposits")
    .select("amount_cents")
    .eq("user_id", referredUserId);

  const totalDeposited = deposits?.reduce((sum, d) => sum + (d.amount_cents || 0), 0) || 0;

  if (totalDeposited < MIN_DEPOSIT_CENTS) {
    return; // Hasn't deposited enough
  }

  // Check if referred user has spent ≥ $10 on unlocks
  const { data: unlocks } = await supabase
    .from("parlay_unlocks")
    .select("price_cents")
    .eq("user_id", referredUserId)
    .gt("price_cents", 0);

  const totalSpent = unlocks?.reduce((sum, u) => sum + (u.price_cents || 0), 0) || 0;

  if (totalSpent < MIN_SPEND_CENTS) {
    return; // Hasn't spent enough
  }

  // Both conditions met - grant rewards
  // Get current balances
  const { data: referrerData } = await supabase
    .from("users")
    .select("balance_cents")
    .eq("id", referral.referrer_id)
    .single();

  const { data: referredData } = await supabase
    .from("users")
    .select("balance_cents")
    .eq("id", referredUserId)
    .single();

  if (!referrerData || !referredData) {
    console.error("Referral reward: User not found");
    return;
  }

  // Update balances (both get $10)
  const referrerNewBalance = (referrerData.balance_cents || 0) + REFERRAL_REWARD_CENTS;
  const referredNewBalance = (referredData.balance_cents || 0) + REFERRAL_REWARD_CENTS;

  await supabase
    .from("users")
    .update({ balance_cents: referrerNewBalance })
    .eq("id", referral.referrer_id);

  await supabase
    .from("users")
    .update({ balance_cents: referredNewBalance })
    .eq("id", referredUserId);

  // Mark referral as rewarded
  await supabase
    .from("referrals")
    .update({ rewarded: true })
    .eq("id", referral.id);

  // Create notifications for both users
  const { createNotification } = await import("./notifications");
  
  // Notify referrer
  await createNotification({
    user_id: referral.referrer_id,
    type: "referral_reward",
    title: "Referral Reward Earned",
    body: "You earned $10 for referring a new user!",
  });

  // Notify referred user
  await createNotification({
    user_id: referredUserId,
    type: "referral_reward",
    title: "Referral Reward Earned",
    body: "You earned $10 for being referred!",
  });

  console.log("Referral reward granted", {
    referrer_id: referral.referrer_id.substring(0, 8) + "...",
    referred_id: referredUserId.substring(0, 8) + "...",
  });
}
