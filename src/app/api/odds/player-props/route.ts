import { NextResponse } from "next/server";
import { oddsFetch } from "@/lib/odds/client";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const game_id = searchParams.get("game_id");
  const sport_key = searchParams.get("sport_key");

  if (!game_id || !sport_key) {
    return NextResponse.json({ markets: [], unavailable: true });
  }

  try {
    const data = await oddsFetch<any[]>({
      sport_key,
      endpoint: "odds",
    });

    const game = data.find((g) => g.id === game_id);

    if (!game || !game.bookmakers?.length) {
      return NextResponse.json({ markets: [], unavailable: true });
    }

    const playerMarkets = game.bookmakers.flatMap((b) =>
      b.markets.filter((m) => m.key.startsWith("player_"))
    );

    return NextResponse.json({
      markets: playerMarkets,
      unavailable: false,
    });
  } catch (err: any) {
    console.error("Odds API player props failed", {
      game_id,
      sport_key,
      error: err.message,
    });

    return NextResponse.json({ markets: [], unavailable: true });
  }
}
