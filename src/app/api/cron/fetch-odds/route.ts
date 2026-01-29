import { NextResponse } from "next/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/server";
import { oddsFetch } from "@/lib/odds/client";
import { getSports } from "@/lib/odds/getSports";
import { GAME_MARKETS, PLAYER_PROP_MARKETS } from "@/lib/odds/markets";

export const dynamic = "force-dynamic";

// Supported sports for odds ingestion
const SUPPORTED_SPORTS = [
  "basketball_nba",
  "americanfootball_nfl",
  "soccer_usa_mls",
  "icehockey_nhl",
  "mma_mixed_martial_arts",
];

export async function POST(request: Request) {
  // REQUIRED cron security - CRON_SECRET must be set in production
  const secret = request.headers.get("x-cron-secret");

  if (!process.env.CRON_SECRET) {
    console.error("❌ CRON_SECRET not configured");
    return NextResponse.json(
      { error: "Cron secret not configured" },
      { status: 500 }
    );
  }

  if (secret !== process.env.CRON_SECRET) {
    console.error("❌ Unauthorized cron request for fetch-odds");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createSupabaseServiceRoleClient();
  let totalGames = 0;
  let totalGameOdds = 0;
  let totalPlayerProps = 0;
  const errors: string[] = [];

  try {
    console.log("🚀 Odds ingestion cron started");

    // Process each supported sport
    for (const sportKey of SUPPORTED_SPORTS) {
      try {
        console.log(`📊 Processing sport: ${sportKey}`);

        // Fetch games with game markets (h2h, spreads, totals)
        const gamesData = await oddsFetch<any[]>({
          sport_key: sportKey,
          endpoint: "games",
        });

        if (!Array.isArray(gamesData) || gamesData.length === 0) {
          console.log(`⚠️ No games found for ${sportKey}`);
          continue;
        }

        // Filter to only upcoming games
        const upcomingGames = gamesData.filter(
          (g) => new Date(g.commence_time) > new Date()
        );

        console.log(`✅ Found ${upcomingGames.length} upcoming games for ${sportKey}`);

        // Upsert games
        for (const game of upcomingGames) {
          const { error: gameError } = await supabase
            .from("games")
            .upsert(
              {
                id: game.id,
                sport_key: game.sport_key,
                sport_title: game.sport_title || sportKey,
                home_team: game.home_team,
                away_team: game.away_team,
                commence_time: game.commence_time,
                completed: false,
                updated_at: new Date().toISOString(),
              },
              { onConflict: "id" }
            );

          if (gameError) {
            errors.push(`Failed to upsert game ${game.id}: ${gameError.message}`);
            continue;
          }

          totalGames++;

          // Upsert game odds (h2h, spreads, totals)
          if (game.bookmakers && Array.isArray(game.bookmakers)) {
            for (const bookmaker of game.bookmakers) {
              if (!bookmaker.markets || !Array.isArray(bookmaker.markets)) {
                continue;
              }

              for (const market of bookmaker.markets) {
                // Only process game markets
                if (!GAME_MARKETS.includes(market.key)) {
                  continue;
                }

                const { error: oddsError } = await supabase
                  .from("game_odds")
                  .upsert(
                    {
                      game_id: game.id,
                      bookmaker_key: bookmaker.key,
                      market_key: market.key,
                      outcomes: market.outcomes || [],
                      updated_at: new Date().toISOString(),
                    },
                    { onConflict: "game_id,bookmaker_key,market_key" }
                  );

                if (oddsError) {
                  errors.push(
                    `Failed to upsert game odds for ${game.id}/${bookmaker.key}/${market.key}: ${oddsError.message}`
                  );
                } else {
                  totalGameOdds++;
                }
              }
            }
          }
        }

        // Fetch player props for all games in this sport
        // Note: Odds API returns player props in the same /odds endpoint
        // We need to fetch it separately with PLAYER_PROP_MARKETS
        try {
          const playerPropsData = await oddsFetch<any[]>({
            sport_key: sportKey,
            endpoint: "odds", // This uses PLAYER_PROP_MARKETS
          });

          if (Array.isArray(playerPropsData)) {
            for (const game of playerPropsData) {
              // Only process games we've already stored
              const { data: existingGame } = await supabase
                .from("games")
                .select("id")
                .eq("id", game.id)
                .single();

              if (!existingGame) {
                continue; // Skip if game not in our DB
              }

              if (game.bookmakers && Array.isArray(game.bookmakers)) {
                for (const bookmaker of game.bookmakers) {
                  if (!bookmaker.markets || !Array.isArray(bookmaker.markets)) {
                    continue;
                  }

                  for (const market of bookmaker.markets) {
                    // Only process player prop markets
                    if (!market.key.startsWith("player_")) {
                      continue;
                    }

                    const { error: propsError } = await supabase
                      .from("player_props")
                      .upsert(
                        {
                          game_id: game.id,
                          bookmaker_key: bookmaker.key,
                          market_key: market.key,
                          outcomes: market.outcomes || [],
                          updated_at: new Date().toISOString(),
                        },
                        { onConflict: "game_id,bookmaker_key,market_key" }
                      );

                    if (propsError) {
                      errors.push(
                        `Failed to upsert player props for ${game.id}/${bookmaker.key}/${market.key}: ${propsError.message}`
                      );
                    } else {
                      totalPlayerProps++;
                    }
                  }
                }
              }
            }
          }
        } catch (playerPropsError: any) {
          errors.push(
            `Failed to fetch player props for ${sportKey}: ${playerPropsError.message}`
          );
        }
      } catch (sportError: any) {
        errors.push(`Failed to process ${sportKey}: ${sportError.message}`);
        console.error(`❌ Error processing ${sportKey}:`, sportError);
      }
    }

    console.log("✅ Odds ingestion cron finished", {
      totalGames,
      totalGameOdds,
      totalPlayerProps,
      errors: errors.length,
    });

    return NextResponse.json({
      success: true,
      totalGames,
      totalGameOdds,
      totalPlayerProps,
      errors: errors.length > 0 ? errors.slice(0, 10) : [], // Limit error output
    });
  } catch (error: any) {
    console.error("🔥 Odds ingestion cron failed:", error);

    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Odds ingestion job failed",
        totalGames,
        totalGameOdds,
        totalPlayerProps,
      },
      { status: 500 }
    );
  }
}
