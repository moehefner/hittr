import { oddsFetch } from "./client";
import { getCached, setCached } from "./cache";

export async function getGamesBySport(sportKey: string) {
  const cacheKey = `odds:games:${sportKey}`;
  const cached = await getCached(cacheKey);
  if (cached) return cached;

  const games = await oddsFetch<any[]>(
    `/sports/${sportKey}/odds?regions=us&markets=h2h,spreads,totals,player_points,player_rebounds,player_assists`
  );

  await setCached(cacheKey, games, 90);
  return games;
}

