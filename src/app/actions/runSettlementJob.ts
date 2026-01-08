"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { settleParlay } from "./settleParlay";

export async function runSettlementJob() {
  const supabase = await createSupabaseServerClient();

  const { data: parlays, error } = await supabase
    .from("parlays")
    .select("id")
    .eq("status", "pending");

  if (error) {
    console.error("Settlement Job: Failed to fetch pending parlays", { error: error.message });
    return;
  }

  if (!parlays || parlays.length === 0) {
    return;
  }

  for (const parlay of parlays) {
    try {
      await settleParlay(parlay.id);
    } catch (error) {
      console.error("Settlement Job: Error settling parlay", {
        parlayId: parlay.id,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
}
