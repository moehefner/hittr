import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getAccountByUsername(username: string) {
  const supabase = await createSupabaseServerClient();

  const { data: user, error } = await supabase
    .from("users")
    .select("id, username, balance, created_at")
    .eq("username", username.toUpperCase())
    .single();

  if (error || !user) {
    return null;
  }

  return user;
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
        created_at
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

  const { data: unlocks, error } = await supabase
    .from("parlay_unlocks")
    .select(`
      parlay_id,
      created_at,
      parlays (
        unlock_price
      )
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error || !unlocks) {
    return [];
  }

  return unlocks.map((unlock: any) => ({
    parlay_id: unlock.parlay_id,
    amount_paid: unlock.parlays?.unlock_price ?? 0,
    created_at: unlock.created_at,
  }));
}



