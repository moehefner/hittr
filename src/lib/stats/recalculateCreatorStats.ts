"use server";

import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";

/**
 * Recalculates and updates creator statistics from the parlays table.
 * This function aggregates settled parlays to compute win rates and counts.
 * 
 * @param creatorId - Optional specific creator ID. If not provided, recalculates all creators.
 * @returns Object with success status and counts of updated stats
 */
export async function recalculateCreatorStats(creatorId?: string): Promise<{
  success: boolean;
  updated: number;
  error?: string;
}> {
  const supabase = createSupabaseServiceRoleClient();

  try {
    // Build query to get all settled parlays
    let query = supabase
      .from("parlays")
      .select("creator_id, status")
      .in("status", ["won", "lost", "void"]);

    // If specific creator provided, filter to that creator
    if (creatorId) {
      query = query.eq("creator_id", creatorId);
    }

    const { data: settledParlays, error: parlaysError } = await query;

    if (parlaysError) {
      console.error("Error fetching settled parlays:", parlaysError);
      return {
        success: false,
        updated: 0,
        error: parlaysError.message,
      };
    }

    if (!settledParlays || settledParlays.length === 0) {
      // No settled parlays, but still ensure creator_stats rows exist for all creators
      const { data: allCreators } = await supabase
        .from("creators")
        .select("id");

      if (allCreators && allCreators.length > 0) {
        const emptyStats = allCreators.map((c) => ({
          creator_id: c.id,
          total_parlays: 0,
          settled_parlays: 0,
          wins: 0,
          losses: 0,
          pushes: 0,
          win_rate: 0,
        }));

        await supabase.from("creator_stats").upsert(emptyStats, {
          onConflict: "creator_id",
        });
      }

      return {
        success: true,
        updated: 0,
      };
    }

    // Group by creator_id and calculate stats
    const statsByCreator: Record<
      string,
      {
        total_parlays: number;
        settled_parlays: number;
        wins: number;
        losses: number;
        pushes: number;
      }
    > = {};

    // First, get all creators to ensure we have stats for all
    const { data: allCreators } = await supabase.from("creators").select("id");

    if (allCreators) {
      for (const creator of allCreators) {
        statsByCreator[creator.user_id] = {
          total_parlays: 0,
          settled_parlays: 0,
          wins: 0,
          losses: 0,
          pushes: 0,
        };
      }
    }

    // Process settled parlays
    for (const parlay of settledParlays) {
      if (!parlay.creator_id) continue;

      if (!statsByCreator[parlay.creator_id]) {
        statsByCreator[parlay.creator_id] = {
          total_parlays: 0,
          settled_parlays: 0,
          wins: 0,
          losses: 0,
          pushes: 0,
        };
      }

      statsByCreator[parlay.creator_id].settled_parlays++;

      if (parlay.status === "won") {
        statsByCreator[parlay.creator_id].wins++;
      } else if (parlay.status === "lost") {
        statsByCreator[parlay.creator_id].losses++;
      } else if (parlay.status === "void") {
        statsByCreator[parlay.creator_id].pushes++;
      }
    }

    // Get total parlay counts per creator (including pending)
    const { data: allParlays } = await supabase
      .from("parlays")
      .select("creator_id");

    if (allParlays) {
      for (const parlay of allParlays) {
        if (!parlay.creator_id) continue;

        if (!statsByCreator[parlay.creator_id]) {
          statsByCreator[parlay.creator_id] = {
            total_parlays: 0,
            settled_parlays: 0,
            wins: 0,
            losses: 0,
            pushes: 0,
          };
        }

        statsByCreator[parlay.creator_id].total_parlays++;
      }
    }

    // Calculate win rates and prepare upsert data
    const statsToUpsert = Object.entries(statsByCreator).map(
      ([creatorId, stats]) => {
        const winsPlusLosses = stats.wins + stats.losses;
        const winRate =
          winsPlusLosses > 0
            ? Math.round((stats.wins / winsPlusLosses) * 100 * 100) / 100
            : 0;

        return {
          creator_id: creatorId, // This is user_id from creators table
          total_parlays: stats.total_parlays,
          settled_parlays: stats.settled_parlays,
          wins: stats.wins,
          losses: stats.losses,
          pushes: stats.pushes,
          win_rate: winRate,
        };
      }
    );

    // Upsert all stats
    const { error: upsertError } = await supabase
      .from("creator_stats")
      .upsert(statsToUpsert, {
        onConflict: "creator_id",
      });

    if (upsertError) {
      console.error("Error upserting creator stats:", upsertError);
      return {
        success: false,
        updated: 0,
        error: upsertError.message,
      };
    }

    return {
      success: true,
      updated: statsToUpsert.length,
    };
  } catch (error: any) {
    console.error("Error in recalculateCreatorStats:", error);
    return {
      success: false,
      updated: 0,
      error: error?.message || "Unknown error",
    };
  }
}
