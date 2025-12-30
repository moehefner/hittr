import { oddsFetch } from "./client";
import { getCached, setCached } from "./cache";

export async function getSports() {
  const cacheKey = "odds:sports";
  const cached = await getCached(cacheKey);
  if (cached) return cached;

  const sports = await oddsFetch<any[]>("/sports?");
  await setCached(cacheKey, sports, 86400);
  return sports;
}

