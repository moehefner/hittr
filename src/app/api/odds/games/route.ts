import { NextResponse } from "next/server";
import { getGamesBySport } from "@/lib/odds/getGames";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sportKey = searchParams.get("sportKey");

    if (!sportKey) {
      return NextResponse.json({ error: "sportKey is required" }, { status: 400 });
    }

    const games = await getGamesBySport(sportKey);
    
    // Filter to only upcoming games
    const upcomingGames = games.filter(
      (g: any) => new Date(g.commence_time) > new Date()
    );

    return NextResponse.json(upcomingGames);
  } catch (error) {
    console.error("Error fetching games:", error);
    return NextResponse.json({ error: "Failed to fetch games" }, { status: 500 });
  }
}

