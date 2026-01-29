import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rateLimit";

export async function GET(request: Request) {
  // Rate limiting: 30 requests per 60 seconds per IP
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ipAddress = forwardedFor
    ? forwardedFor.split(",")[0].trim()
    : request.headers.get("x-real-ip") || "unknown";

  const rateLimitResult = await rateLimit(
    `odds:ip:${ipAddress}`,
    30,
    60
  );

  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(request.url);
  const sportKey = searchParams.get("sportKey");

  if (!sportKey) {
    return NextResponse.json({ error: "sportKey is required" }, { status: 400 });
  }

  try {
    const supabase = await createSupabaseServerClient();

    // Fetch games from database
    const { data: games, error: gamesError } = await supabase
      .from("games")
      .select("*")
      .eq("sport_key", sportKey)
      .eq("completed", false)
      .gt("commence_time", new Date().toISOString())
      .order("commence_time", { ascending: true });

    if (gamesError) {
      console.error("Database games query failed", {
        sport_key: sportKey,
        error: gamesError.message,
      });
      return NextResponse.json({
        games: [],
        unavailable: true,
      });
    }

    if (!games || games.length === 0) {
      return NextResponse.json({
        games: [],
        unavailable: false,
      });
    }

    // Fetch game odds for all games
    const gameIds = games.map((g) => g.id);
    const { data: gameOdds, error: oddsError } = await supabase
      .from("game_odds")
      .select("*")
      .in("game_id", gameIds);

    if (oddsError) {
      console.error("Database game odds query failed", {
        sport_key: sportKey,
        error: oddsError.message,
      });
    }

    // Group odds by game_id and bookmaker to match original API response shape
    const oddsByGame = new Map<string, Map<string, any[]>>();

    if (gameOdds) {
      for (const odd of gameOdds) {
        if (!oddsByGame.has(odd.game_id)) {
          oddsByGame.set(odd.game_id, new Map());
        }
        const bookmakerMap = oddsByGame.get(odd.game_id)!;
        if (!bookmakerMap.has(odd.bookmaker_key)) {
          bookmakerMap.set(odd.bookmaker_key, []);
        }
        bookmakerMap.get(odd.bookmaker_key)!.push({
          key: odd.market_key,
          outcomes: odd.outcomes,
        });
      }
    }

    // Format games to match original API response shape
    const formattedGames = games.map((game) => {
      const bookmakers: any[] = [];
      const gameOddsMap = oddsByGame.get(game.id);

      if (gameOddsMap) {
        for (const [bookmakerKey, markets] of gameOddsMap.entries()) {
          bookmakers.push({
            key: bookmakerKey,
            title: bookmakerKey, // Fallback to key if title not available
            last_update: new Date().toISOString(),
            markets: markets.map((m) => ({
              ...m,
              last_update: new Date().toISOString(),
            })),
          });
        }
      }

      return {
        id: game.id,
        sport_key: game.sport_key,
        sport_title: game.sport_title,
        home_team: game.home_team,
        away_team: game.away_team,
        commence_time: game.commence_time,
        bookmakers: bookmakers.length > 0 ? bookmakers : [],
      };
    });

    return NextResponse.json({
      games: formattedGames,
      unavailable: false,
    });
  } catch (error: any) {
    console.error("Games fetch failed", {
      sport_key: sportKey,
      error: error?.message || "Unknown error",
    });

    return NextResponse.json({
      games: [],
      unavailable: true,
    });
  }
}
