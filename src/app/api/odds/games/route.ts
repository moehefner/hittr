import { NextResponse } from "next/server";
import { getGamesBySport } from "@/lib/odds/getGames";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sportKey = searchParams.get("sportKey");

  if (!sportKey) {
    return NextResponse.json({ error: "sportKey is required" }, { status: 400 });
  }

  // Log before request
  console.info("Odds API request started", {
    sport_key: sportKey,
    endpoint: "games",
  });

  try {
    const games = await getGamesBySport(sportKey);
    
    // Validate games is an array
    if (!Array.isArray(games)) {
      console.error("Odds API returned unexpected format", {
        sport_key: sportKey,
        type: typeof games,
      });
      return NextResponse.json({
        games: [],
        unavailable: true,
      });
    }
    
    // Filter to only upcoming games
    const upcomingGames = games.filter(
      (g: any) => new Date(g.commence_time) > new Date()
    );

    // Return success response with unavailable flag
    return NextResponse.json({
      games: upcomingGames,
      unavailable: false,
    });
  } catch (error: any) {
    // Log fetch exception or API error with detailed diagnostics
    if (error?.status !== undefined) {
      // Response was received but not OK
      console.error("Odds API request failed", {
        sport_key: sportKey,
        status: error.status,
        statusText: error.statusText,
        body: error.body || "",
      });
    } else {
      // Fetch threw an exception (network error, etc.)
      console.error("Odds API fetch exception", {
        sport_key: sportKey,
        error: error?.message || "Unknown error",
      });
    }

    // Return safe fallback - never throw
    return NextResponse.json({
      games: [],
      unavailable: true,
    });
  }
}
