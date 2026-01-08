import { oddsFetch } from "./client";
import { getCached, setCached } from "./cache";

export async function getGamesBySport(sportKey: string) {
  const cacheKey = `odds:games:${sportKey}`;
  const cached = await getCached(cacheKey);
  if (cached) return cached;

  const games = await oddsFetch<any[]>({
    sport_key: sportKey,
    endpoint: "games",
  });

  await setCached(cacheKey, games, 90);
  return games;
}


