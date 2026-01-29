import { createSupabaseServerClient } from "@/lib/supabase/server";

export type WalletTransaction = {
  id: string;
  type: "deposit" | "unlock" | "creator_earning";
  label: string;
  amount: number; // dollars, signed
  created_at: string;
};

export async function getWalletTransactions(userId: string) {
  const supabase = await createSupabaseServerClient();

  // 1. Wallet deposits (money IN)
  // Note: wallet_deposits table has no status column - all records are successful deposits
  const { data: deposits, error: depositError } = await supabase
    .from("wallet_deposits")
    .select("id, amount_cents, created_at")
    .eq("user_id", userId);

  if (depositError) throw depositError;

  // 2. Parlay unlocks (money OUT)
  const { data: unlocks, error: unlockError } = await supabase
    .from("parlay_unlocks")
    .select(`
      id,
      created_at,
      price_cents,
      parlays (
        creators (
          users (
            username
          )
        )
      )
    `)
    .eq("user_id", userId);

  if (unlockError) throw unlockError;

  // 3. Creator earnings (money IN, creators only)
  // Note: parlay_unlocks doesn't have creator_id directly, need to join through parlays
  // First get parlay IDs where user is creator
  const { data: creatorParlays } = await supabase
    .from("parlays")
    .select("id")
    .eq("creator_id", userId);

  const creatorParlayIds = creatorParlays?.map(p => p.id) ?? [];

  // Then get unlocks for those parlays
  const { data: earnings, error: earningsError } = creatorParlayIds.length > 0
    ? await supabase
        .from("parlay_unlocks")
        .select("id, creator_earnings_cents, created_at")
        .in("parlay_id", creatorParlayIds)
        .gt("creator_earnings_cents", 0)
    : { data: null, error: null };

  if (earningsError) throw earningsError;

  const transactions: WalletTransaction[] = [
    ...(deposits ?? []).map(d => ({
      id: `deposit_${d.id}`,
      type: "deposit" as const,
      label: "Wallet Deposit",
      amount: d.amount_cents / 100,
      created_at: d.created_at,
    })),
    ...(unlocks ?? []).map(u => {
      const parlay = Array.isArray(u.parlays) ? u.parlays[0] : u.parlays;
      const creator = parlay?.creators as any;
      const username = creator?.users?.username ?? "creator";
      return {
        id: `unlock_${u.id}`,
        type: "unlock" as const,
        label: `Unlocked @${username}`,
        amount: -(u.price_cents / 100),
        created_at: u.created_at,
      };
    }),
    ...((earnings ?? []) as any[]).map(e => ({
      id: `earning_${e.id}`,
      type: "creator_earning" as const,
      label: "Parlay Unlock Earnings",
      amount: e.creator_earnings_cents / 100,
      created_at: e.created_at,
    })),
  ];

  const sorted = transactions.sort(
    (a, b) =>
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime()
  );

  return sorted;
}
