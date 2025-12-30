import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getOverdueParlayForUser(userId: string) {
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from("parlays")
    .select(`
      *,
      parlay_legs (
        id,
        description,
        odds
      )
    `)
    .eq("creator_id", userId)
    .is("outcome", null)
    .eq("status", "published")
    .order("published_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!data) return null;

  const now = Date.now();
  const publishedAt = new Date(data.published_at!).getTime();
  const hours = (now - publishedAt) / (1000 * 60 * 60);

  let enforcementLevel = 0;
  if (hours >= 36) enforcementLevel = 3;
  else if (hours >= 24) enforcementLevel = 2;
  else if (hours >= 12) enforcementLevel = 1;

  return {
    parlay: data,
    enforcementLevel,
  };
}

