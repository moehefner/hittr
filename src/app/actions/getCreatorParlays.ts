"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getCreatorParlays(creatorId: string) {
  const supabase = await createSupabaseServerClient();

  const { data: parlays, error } = await supabase
    .from("parlays")
    .select(`
      id,
      caption,
      risk_level,
      created_at,
      locked,
      price_cents,
      parlay_legs (
        id,
        description,
        odds
      )
    `)
    .eq("creator_id", creatorId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching creator parlays:", error);
    return [];
  }

  return parlays || [];
}
