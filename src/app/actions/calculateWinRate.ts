"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Calculate win rate for a creator based on settled parlays
 * @param creatorId - The user ID of the creator
 * @returns Win rate as percentage string (e.g., "62%") or "--" if no settled parlays
 */
export async function calculateWinRate(creatorId: string): Promise<string> {
  const supabase = await createSupabaseServerClient();

  // Query settled parlays (won or lost only, exclude pending/void)
  const { data: settledParlays, error } = await supabase
    .from("parlays")
    .select("status, is_win")
    .eq("creator_id", creatorId)
    .in("status", ["won", "lost"]);

  if (error) {
    console.error("Error calculating win rate:", error);
    return "--";
  }

  if (!settledParlays || settledParlays.length === 0) {
    return "--";
  }

  const totalSettled = settledParlays.length;
  const wonCount = settledParlays.filter((p) => p.status === "won" || p.is_win === true).length;

  if (totalSettled === 0) {
    return "--";
  }

  const winRate = Math.round((wonCount / totalSettled) * 100);
  return `${winRate}%`;
}
