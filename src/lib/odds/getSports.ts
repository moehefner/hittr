import { getCached, setCached } from "./cache";

const ODDS_API_KEY = process.env.ODDS_API_KEY!;
const BASE_URL = "https://api.the-odds-api.com/v4";

export async function getSports() {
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


