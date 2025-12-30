const ODDS_API_KEY = process.env.ODDS_API_KEY!;
const BASE_URL = "https://api.the-odds-api.com/v4";

export async function oddsFetch<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${endpoint}&apiKey=${ODDS_API_KEY}`, {
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error("Odds API error");
  }

  return res.json();
}

