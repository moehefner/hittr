import { Redis } from "@upstash/redis";

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export async function getCached<T>(key: string): Promise<T | null> {
  return redis.get<T>(key);
}

export async function setCached(key: string, value: any, ttlSeconds: number) {
  await redis.set(key, value, { ex: ttlSeconds });
}

export async function deleteCached(key: string) {
  await redis.del(key);
}

export async function deleteCachedPattern(pattern: string) {
  // Get all keys matching pattern
  const keys = await redis.keys(pattern);
  if (keys && keys.length > 0) {
    // Delete all matching keys
    await redis.del(...keys);
  }
}

