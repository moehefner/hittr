"use server";

import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { getScoresBySport } from "@/lib/odds/getScores";
import { determineLegOutcome } from "@/lib/settlement/determineLegOutcome";
import { deleteCached, deleteCachedPattern } from "@/lib/odds/cache";

export async function settleParlay(parlayId: string) {
  const supabase = createSupabaseServiceRoleClient();

  // Fetch parlay with legs
  const { data: parlay, error: parlayError } = await supabase
    .from("parlays")
    .select("*, parlay_legs(*)")
    .eq("id", parlayId)
    .single();

  if (parlayError || !parlay) {
    console.error("Settle Parlay: Failed to fetch parlay", {
      error: parlayError?.message,
      parlayId,
    });
    return;
  }

  if (parlay.status !== "pending") {
    return; // Already settled - idempotent
  }

  const legs = parlay.parlay_legs;
  if (!legs || legs.length === 0) {
    return;
  }

  // Map parlay sport display name to sport_key for API
  const parlaySport = (parlay as any).sport;
  const sportMap: Record<string, string> = {
    "NBA": "basketball_nba",
    "NCAA Basketball": "basketball_ncaab",
    "NFL": "americanfootball_nfl",
    "NCAA Football": "americanfootball_ncaaf",
    "MLS": "soccer_usa_mls",
    "EPL": "soccer_epl",
    "Champions League": "soccer_uefa_champs_league",
    "NHL": "icehockey_nhl",
    "MMA": "mma_mixed_martial_arts",
  };

  const sportKey = parlaySport ? sportMap[parlaySport] : null;

  if (!sportKey) {
    console.error("Settle Parlay: Unknown sport", { parlaySport, parlayId });
    return;
  }

  // DEV ONLY: Bypass game completion checks when env flag is set
  const DEV_FORCE_SETTLE = process.env.NEXT_PUBLIC_DEV_FORCE_SETTLE === "true";

  // Fetch completed game scores from Odds API
  const games = await getScoresBySport(sportKey);
  if (!games || games.length === 0) {
    return; // No scores available yet
  }

  let allWon = true;
  let allSettled = true;

  // Process each leg using ONLY authoritative database fields
  for (const leg of legs) {
    // Validate authoritative fields exist
    if (!leg.game_id || !leg.market_key || !leg.selection) {
      console.error("Settle Parlay: Missing authoritative fields", {
        legId: leg.id,
        game_id: leg.game_id,
        market_key: leg.market_key,
        selection: leg.selection,
      });
      allSettled = false;
      continue;
    }

    // Find game scores for this leg
    // DEV BYPASS: Skip completion check when DEV_FORCE_SETTLE is enabled
    const gameScores = DEV_FORCE_SETTLE
      ? games.find((g) => g.id === leg.game_id) // Allow settlement even if not marked completed
      : games.find((g) => g.id === leg.game_id && g.completed); // Production: require completed flag
    
    if (!gameScores) {
      allSettled = false;
      continue; // Game not found or not completed yet (in production)
    }

    if (!gameScores.scores || gameScores.scores.length < 2) {
      allSettled = false;
      continue; // Incomplete score data
    }

    // Map Odds API scores format to GameScore format
    // Assumes scores[0] is home team, scores[1] is away team
    const score: { home: { name: string; score: number }; away: { name: string; score: number } } = {
      home: {
        name: gameScores.scores[0].name,
        score: gameScores.scores[0].score,
      },
      away: {
        name: gameScores.scores[1].name,
        score: gameScores.scores[1].score,
      },
    };

    // Determine outcome using ONLY authoritative database fields
    const outcome = determineLegOutcome({
      market_key: leg.market_key as "h2h" | "spreads" | "totals",
      selection: leg.selection,
      outcome_point: leg.outcome_point,
      score,
    });

    // Update leg outcome
    const { error: legUpdateError } = await supabase
      .from("parlay_legs")
      .update({
        outcome,
        settled_at: new Date().toISOString(),
      })
      .eq("id", leg.id);

    if (legUpdateError) {
      console.error("Settle Parlay: Failed to update leg", {
        legId: leg.id,
        error: legUpdateError.message,
      });
      allSettled = false;
      continue;
    }

    if (outcome === "lost") {
      allWon = false;
    }
    if (outcome === "void") {
      allSettled = false;
      allWon = false;
    }
  }

  // Only update parlay status when ALL legs are settled
  if (allSettled) {
    const finalStatus = allWon ? "won" : "lost";
    const { error: parlayUpdateError } = await supabase
      .from("parlays")
      .update({
        status: finalStatus,
        is_win: allWon,
        settled_at: new Date().toISOString(),
      })
      .eq("id", parlay.id);

    if (parlayUpdateError) {
      console.error("Settle Parlay: Failed to update parlay", {
        parlayId: parlay.id,
        error: parlayUpdateError.message,
      });
    } else {
      // Invalidate all feed list caches (settled parlay removed from feed)
      await deleteCachedPattern("feed:list:*");
      // Invalidate this parlay's cache
      await deleteCached(`feed:parlay:${parlay.id}`);
    }
  }
}
