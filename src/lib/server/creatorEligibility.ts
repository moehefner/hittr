import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Checks if a creator is eligible to charge for parlays.
 * Requirements:
 * - At least 3 free parlays posted
 * - At least 3 free parlays graded (outcome IS NOT NULL)
 *
 * @param creatorId - The creator's user_id
 * @returns true if eligible, false otherwise (never throws)
 */
export async function canCreatorChargeForParlays(
  creatorId: string
): Promise<boolean> {
  try {
    const supabase = await createSupabaseServerClient();

    // Query all free parlays for this creator
    // Free parlay = unlock_price = 0
    const { data: freeParlays, error } = await supabase
      .from("parlays")
      .select("id, outcome")
      .eq("creator_id", creatorId)
      .eq("unlock_price", 0);

    if (error || !freeParlays) {
      // On any error, return false (safe failure)
      return false;
    }

    // Count total free parlays
    const freeParlayCount = freeParlays.length;

    // Count graded free parlays (outcome is not null)
    const gradedFreeParlayCount = freeParlays.filter(
      (p) => p.outcome !== null && p.outcome !== undefined
    ).length;

    // Return true ONLY if both conditions are met
    return freeParlayCount >= 3 && gradedFreeParlayCount >= 3;
  } catch (error) {
    // Never throw - always return false on any error
    return false;
  }
}
