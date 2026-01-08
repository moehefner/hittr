import { getCached, setCached } from "./cache";

const ODDS_API_KEY = process.env.ODDS_API_KEY!;
const BASE_URL = "https://api.the-odds-api.com/v4";

export interface OddsScoreGame {
  id: string;
  sport_key: string;
  completed: boolean;
  scores: {
    name: string;
    score: number;
  }[];
}

export async function getScoresBySport(sportKey: string): Promise<OddsScoreGame[]> {
  const cacheKey = `odds:scores:${sportKey}`;
  const cached = await getCached<OddsScoreGame[]>(cacheKey);
  if (cached) return cached;

  const params = new URLSearchParams({
    apiKey: ODDS_API_KEY,
    daysFrom: "2",
  });

  const url = `${BASE_URL}/sports/${sportKey}/scores?${params.toString()}`;

  const res = await fetch(url, {
    next: { revalidate: 120 },
  });

  if (!res.ok) {
    console.error("Odds API scores error", {
      sportKey,
      status: res.status,
      statusText: res.statusText,
    });
    return [];
  }

  const scores = await res.json() as OddsScoreGame[];
  await setCached(cacheKey, scores, 120);
  return scores;
}
