import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rateLimit";

export async function GET(req: Request) {
  // Rate limiting: 30 requests per 60 seconds per IP
  const forwardedFor = req.headers.get("x-forwarded-for");
  const ipAddress = forwardedFor
    ? forwardedFor.split(",")[0].trim()
    : req.headers.get("x-real-ip") || "unknown";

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

  const { searchParams } = new URL(req.url);
  const game_id = searchParams.get("game_id");
  const sport_key = searchParams.get("sport_key");

  if (!game_id || !sport_key) {
    return NextResponse.json({ markets: [], unavailable: true });
  }

  try {
    const supabase = await createSupabaseServerClient();

    // Fetch player props from database
    const { data: playerProps, error } = await supabase
      .from("player_props")
      .select("*")
      .eq("game_id", game_id);

    if (error) {
      console.error("Database player props query failed", {
        game_id,
        sport_key,
        error: error.message,
      });
      return NextResponse.json({ markets: [], unavailable: true });
    }

    if (!playerProps || playerProps.length === 0) {
      return NextResponse.json({ markets: [], unavailable: true });
    }

    // Convert to flat array format matching original API response
    // Original: game.bookmakers.flatMap(b => b.markets.filter(m => m.key.startsWith("player_")))
    const playerMarkets = playerProps.map((prop) => ({
      key: prop.market_key,
      outcomes: prop.outcomes,
      bookmaker_key: prop.bookmaker_key,
    }));

    return NextResponse.json({
      markets: playerMarkets,
      unavailable: false,
    });
  } catch (err: any) {
    console.error("Player props fetch failed", {
      game_id,
      sport_key,
      error: err.message,
    });

    return NextResponse.json({ markets: [], unavailable: true });
  }
}
