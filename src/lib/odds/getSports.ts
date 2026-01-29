import { getCached, setCached } from "./cache";

const ODDS_API_KEY = process.env.ODDS_API_KEY!;
const BASE_URL = "https://api.the-odds-api.com/v4";

export async function getSports() {
  // DEV ONLY: Return mock sports when env flag is set
  const DEV_MOCK_ODDS = process.env.NEXT_PUBLIC_DEV_MOCK_ODDS === "true";
  
  if (DEV_MOCK_ODDS) {
    return [
      { key: "basketball_nba", title: "NBA", active: true },
      { key: "americanfootball_nfl", title: "NFL", active: true },
      { key: "soccer_usa_mls", title: "Soccer", active: true },
      { key: "icehockey_nhl", title: "NHL", active: true },
      { key: "mma_mixed_martial_arts", title: "UFC", active: true },
    ];
  }

  const cacheKey = "odds:sports";
  const cached = await getCached(cacheKey);
  if (cached) return cached;

  const url = `${BASE_URL}/sports?apiKey=${ODDS_API_KEY}`;
  const res = await fetch(url, {
    next: { revalidate: 86400 },
  });

  if (!res.ok) {
    throw new Error(`Odds API sports error ${res.status}`);
  }

  const sports = await res.json();
  await setCached(cacheKey, sports, 86400);
  return sports;
}


