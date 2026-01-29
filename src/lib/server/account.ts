import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getAccountByUsername(username: string) {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("username", username.toUpperCase())
    .maybeSingle();

  if (error) {
    console.error("Account fetch error", error);
    return null;
  }

  return data;
}

export async function getUnlockedParlaysForUser(userId: string) {
  const supabase = await createSupabaseServerClient();

  const { data: unlocks, error } = await supabase
    .from("parlay_unlocks")
    .select(`
      parlay_id,
      created_at,
      parlays (
        id,
        creator_id,
        unlock_price,
        status,
        is_win,
        settled_at,
        locked,
        price_cents,
        created_at,
        caption,
        sport,
        risk_level,
        parlay_legs (
          id,
          description,
          odds
        )
      )
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !unlocks) {
    return [];
  }

  // Filter out null parlays and return only the parlay data
  return unlocks
    .filter((unlock: any) => unlock.parlays !== null)
    .map((unlock: any) => unlock.parlays);
}

export async function getWalletHistory(userId: string) {
  const supabase = await createSupabaseServerClient();

  // Get deposits
  const { data: deposits } = await supabase
    .from("wallet_deposits")
    .select("id, amount_cents, status, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  // Get unlocks
  const { data: unlocks } = await supabase
    .from("parlay_unlocks")
    .select("parlay_id, price_cents, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  // Get referral rewards (check referrals where user is referrer or referred)
  const { data: referralsAsReferrer } = await supabase
    .from("referrals")
    .select("id, referred_id, rewarded, created_at")
    .eq("referrer_id", userId)
    .eq("rewarded", true);

  const { data: referralsAsReferred } = await supabase
    .from("referrals")
    .select("id, referrer_id, rewarded, created_at")
    .eq("referred_id", userId)
    .eq("rewarded", true);

  const history: Array<{
    type: "deposit" | "unlock" | "referral";
    amount_cents: number;
    created_at: string;
    description: string;
    status?: string;
  }> = [];

  // Add deposits
  if (deposits) {
    deposits.forEach((deposit) => {
      history.push({
        type: "deposit",
        amount_cents: deposit.amount_cents,
        created_at: deposit.created_at,
        description: "Wallet Deposit",
        status: deposit.status || "completed",
      });
    });
  }

  // Add unlocks
  if (unlocks) {
    unlocks.forEach((unlock) => {
      if (unlock.price_cents > 0) {
        history.push({
          type: "unlock",
          amount_cents: -unlock.price_cents, // Negative for spending
          created_at: unlock.created_at,
          description: `Parlay Unlock`,
        });
      }
    });
  }

  // Add referral rewards (both as referrer and referred get $10)
  const REFERRAL_REWARD_CENTS = 1000;
  if (referralsAsReferrer) {
    referralsAsReferrer.forEach((ref) => {
      history.push({
        type: "referral",
        amount_cents: REFERRAL_REWARD_CENTS,
        created_at: ref.created_at,
        description: "Referral Reward (Referrer)",
      });
    });
  }
  if (referralsAsReferred) {
    referralsAsReferred.forEach((ref) => {
      history.push({
        type: "referral",
        amount_cents: REFERRAL_REWARD_CENTS,
        created_at: ref.created_at,
        description: "Referral Reward (Referred)",
      });
    });
  }

  // Sort by created_at descending
  history.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  // Return in format compatible with existing UI
  return history.map((item) => ({
    type: item.type,
    parlay_id: item.type === "unlock" ? "unlock" : undefined,
    amount_paid: item.amount_cents,
    created_at: item.created_at,
    description: item.description,
    status: item.status || "completed",
  }));
}



