"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { settleParlay } from "./settleParlay";

export async function runSettlementJob() {
  const supabase = await createSupabaseServerClient();

  let processed = 0;
  let won = 0;
  let lost = 0;
  let voided = 0;
  let errors = 0;
  const BATCH_SIZE = 50;
  let batchNumber = 0;

  // Process in batches of 50 until no more pending parlays
  while (true) {
    batchNumber++;

    // Fetch next batch of pending parlays (ordered by created_at ASC for FIFO processing)
    // Only fetch parlays with settlement_attempts < 3 to prevent infinite retry loops
    const { data: parlays, error } = await supabase
      .from("parlays")
      .select("id")
      .eq("status", "pending")
      .lt("settlement_attempts", 3)
      .order("created_at", { ascending: true })
      .limit(BATCH_SIZE);

    if (error) {
      console.error("Settlement Job: Failed to fetch pending parlays", { error: error.message });
      return {
        processed,
        won,
        lost,
        voided,
        errors,
        error: error.message,
      };
    }

    if (!parlays || parlays.length === 0) {
      if (batchNumber === 1) {
        console.log("Settlement Job: No pending parlays to process");
      } else {
        console.log(`Settlement Job: Batch ${batchNumber - 1} completed, no more pending parlays`);
      }
      break;
    }

    console.log(`Settlement Job: Processing batch ${batchNumber} (${parlays.length} parlays)`);

    // Process batch sequentially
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
        // If settlement succeeds, do NOT modify settlement_attempts
      } catch (error) {
        errors++;
        
        // Increment settlement_attempts on failure
        const { data: currentParlay } = await supabase
          .from("parlays")
          .select("settlement_attempts")
          .eq("id", parlay.id)
          .single();

        if (currentParlay) {
          const newAttempts = (currentParlay.settlement_attempts || 0) + 1;
          await supabase
            .from("parlays")
            .update({ settlement_attempts: newAttempts })
            .eq("id", parlay.id);

          // Log warning if max attempts reached
          if (newAttempts >= 3) {
            console.warn("Settlement Job: Parlay exceeded max settlement attempts", {
              parlayId: parlay.id,
              attempts: newAttempts,
            });
          }
        }

        console.error("Settlement Job: Error settling parlay", {
          parlayId: parlay.id,
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  }

  console.log("Settlement Job: Summary", {
    processed,
    won,
    lost,
    voided,
    errors,
    batches: batchNumber - 1,
  });

  return {
    processed,
    won,
    lost,
    voided,
    errors,
  };
}
