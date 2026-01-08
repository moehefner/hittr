"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { canCreatorChargeForParlays } from "@/lib/server/creatorEligibility";
import { getCreatorByUserId } from "@/lib/server/getCreatorByUserId";
import { revalidatePath } from "next/cache";

interface PostParlayInput {
  legs: any[];
  total_odds_american: number;
  total_odds_decimal: number;
  sport_keys: string[];
  price_cents: number;
  caption?: string;
}

// Map sport_key to display name
function getSportDisplayName(sportKey: string): string {
  const sportMap: Record<string, string> = {
    basketball_nba: "NBA",
    basketball_ncaab: "NCAA Basketball",
    americanfootball_nfl: "NFL",
    americanfootball_ncaaf: "NCAA Football",
    soccer_usa_mls: "MLS",
    soccer_epl: "EPL",
    soccer_uefa_champs_league: "Champions League",
    icehockey_nhl: "NHL",
    mma_mixed_martial_arts: "MMA",
  };
  
  return sportMap[sportKey] || sportKey.split("_").pop()?.toUpperCase() || "Unknown";
}

export async function postParlay(input: PostParlayInput) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  // A. Validate creator
  const creator = await getCreatorByUserId(user.id);

  if (!creator) {
    console.error("Post Parlay: Creator profile missing", {
      user_id: user.id.slice(0, 8) + "...",
      query: "getCreatorByUserId",
      auth_user_exists: true,
    });
    throw new Error("Creator profile not found");
  }

  // Validate creator has user_id (schema integrity check)
  if (!creator.user_id) {
    console.error("Post Parlay: creator.user_id missing", {
      creator,
      user_id: user.id.slice(0, 8) + "...",
    });
    throw new Error("Invalid creator profile");
  }

  const finalPriceCents = input.price_cents;
  const unlockPrice = finalPriceCents / 100;
  const isPaid = finalPriceCents > 0;

  // Enforce free-parlay gating: block paid parlays if creator is not eligible
  if (unlockPrice > 0) {
    const eligible = await canCreatorChargeForParlays(user.id);

    if (!eligible) {
      console.info("Creator blocked from paid parlay", {
        creator_id: user.id.slice(0, 8) + "...",
      });
      throw new Error("CREATOR_NOT_ELIGIBLE_FOR_PAID_PARLAYS");
    }
  }

  // B. Compute derived fields BEFORE insert
  const legs = input.legs;
  const legCount = legs.length;

  // Derive sport from first leg
  const sport = legs.length > 0 && legs[0].sport_key
    ? getSportDisplayName(legs[0].sport_key)
    : "Unknown";

  // Compute risk_level based on leg count
  let risk_level: string;
  if (legCount <= 2) {
    risk_level = "low";
  } else if (legCount <= 4) {
    risk_level = "medium";
  } else {
    risk_level = "high";
  }

  // Get creator username from users table
  const { data: userRow } = await supabase
    .from("users")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();

  const creator_username = userRow?.username || null;

  // C. Insert parlay
  const { data: parlay, error: parlayError } = await supabase
    .from("parlays")
    .insert({
      creator_id: user.id,
      creator_username,
      caption: input.caption || null,
      sport,
      risk_level,
      locked: isPaid,
      price_cents: finalPriceCents,
      total_odds_american: input.total_odds_american,
    })
    .select()
    .single();

  if (parlayError || !parlay) {
    console.error("Post Parlay: Failed to insert parlay", {
      error: parlayError?.message,
      user_id: user.id.slice(0, 8) + "...",
    });
    throw new Error("Failed to create parlay");
  }

  // D. Insert parlay legs (CRITICAL - Authoritative settlement fields)
  const legsToInsert = legs.map((leg) => {
    if (!leg.game_id || !leg.market_key || !leg.selection) {
      throw new Error("Invalid leg payload: missing settlement fields");
    }

    return {
      parlay_id: parlay.id,
      game_id: leg.game_id,
      market_key: leg.market_key,        // h2h | spreads | totals
      selection: leg.selection,           // team OR Over/Under
      outcome_point: leg.outcome_point ?? null,
      description: leg.selection,         // display only
      odds: leg.odds_american,
    };
  });

  const { error: legsError } = await supabase
    .from("parlay_legs")
    .insert(legsToInsert);

  if (legsError) {
    console.error("Post Parlay: Failed to insert parlay legs", {
      error: legsError.message,
      parlay_id: parlay.id,
      legs_count: legsToInsert.length,
    });
    throw new Error("Failed to create parlay legs");
  }

  // Hard logging (temporary)
  console.log("Parlay created", {
    parlay_id: parlay.id,
    legs_inserted: legsToInsert.length,
  });

  // Increment free parlay count for free parlays
  if (unlockPrice === 0) {
    await supabase
      .from("creators")
      .update({
        free_parlays_posted: (creator.free_parlays_posted || 0) + 1,
      })
      .eq("id", creator.id);
  }

  // Revalidate feed and account pages
  revalidatePath("/app");
  revalidatePath("/account");

  return { success: true };
}

