import { GAME_MARKETS, PLAYER_PROP_MARKETS } from "./markets";

const ODDS_API_KEY = process.env.ODDS_API_KEY!;
const BASE_URL = "https://api.the-odds-api.com/v4";

type OddsEndpoint = "games" | "odds" | "scores";

export async function oddsFetch<T>({
  sport_key,
  endpoint,
  markets,
  params: customParams,
}: {
  sport_key: string;
  endpoint: OddsEndpoint;
  markets?: string[];
  params?: Record<string, string | number>;
}): Promise<T> {
  let url: string;

  if (endpoint === "scores") {
    const params = new URLSearchParams({
      apiKey: ODDS_API_KEY,
      ...(customParams?.daysFrom && { daysFrom: String(customParams.daysFrom) }),
    });
    url = `${BASE_URL}/sports/${sport_key}/scores?${params.toString()}`;
  } else {
    let finalMarkets: string[];

    if (endpoint === "games") {
      finalMarkets = GAME_MARKETS;
    } else if (endpoint === "odds") {
      finalMarkets = PLAYER_PROP_MARKETS;
    } else {
      finalMarkets = [];
    }

    const params = new URLSearchParams({
      apiKey: ODDS_API_KEY,
      markets: finalMarkets.join(","),
      regions: "us",
      oddsFormat: "american",
    });

    url = `${BASE_URL}/sports/${sport_key}/odds?${params.toString()}`;
  }

  const res = await fetch(url, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    // Try to read response body for logging (truncated to 500 chars)
    let bodyText = "";
    try {
      bodyText = await res.text();
      if (bodyText.length > 500) {
        bodyText = bodyText.substring(0, 500) + "...";
      }
    } catch {
      // Ignore errors reading body
    }

    const error = new Error(
      `Odds API error (${endpoint}) ${res.status}: ${bodyText}`
    ) as any;
    error.status = res.status;
    error.statusText = res.statusText;
    error.body = bodyText;
    throw error;
  }

  return res.json();
}


