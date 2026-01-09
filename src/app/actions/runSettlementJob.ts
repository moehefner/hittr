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
    return {
      processed: 0,
      won: 0,
      lost: 0,
      voided: 0,
      error: error.message,
    };
  }

  if (!parlays || parlays.length === 0) {
    console.log("Settlement Job: No pending parlays to process");
    return {
      processed: 0,
      won: 0,
      lost: 0,
      voided: 0,
    };
  }

  console.log(`Settlement Job: Processing ${parlays.length} pending parlays`);

  let processed = 0;
  let won = 0;
  let lost = 0;
  let voided = 0;
  let errors = 0;

  for (const parlay of parlays) {
    try {
      await settleParlay(parlay.id);
      
      // Check final status after settlement
      const { data: settledParlay } = await supabase
        .from("parlays")
        .select("status")
        .eq("id", parlay.id)
        .single();

      if (settledParlay) {
        processed++;
        if (settledParlay.status === "won") won++;
        else if (settledParlay.status === "lost") lost++;
        else if (settledParlay.status === "void") voided++;
      }
    } catch (error) {
      errors++;
      console.error("Settlement Job: Error settling parlay", {
        parlayId: parlay.id,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  console.log("Settlement Job: Summary", {
    processed,
    won,
    lost,
    voided,
    errors,
  });

  return {
    processed,
    won,
    lost,
    voided,
    errors,
  };
}
