import { redis } from "./odds/cache";

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetInSeconds: number;
};

/**
 * Redis-based sliding window rate limiter
 * Uses INCR + EXPIRE pattern for efficient rate limiting
 * 
 * @param key - Rate limit key (will be prefixed with "ratelimit:")
 * @param limit - Maximum number of requests allowed
 * @param windowSeconds - Time window in seconds
 * @returns Rate limit result with allowed status, remaining requests, and reset time
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const fullKey = `ratelimit:${key}`;

  try {
    // Increment counter (creates key if doesn't exist)
    const count = await redis.incr(fullKey);

    // If this is the first request (count === 1), set expiration
    if (count === 1) {
      await redis.expire(fullKey, windowSeconds);
    }

    // Get TTL to calculate reset time
    const ttl = await redis.ttl(fullKey);
    const resetInSeconds = ttl > 0 ? ttl : windowSeconds;

    // Check if limit exceeded
    const allowed = count <= limit;
    const remaining = allowed ? Math.max(0, limit - count) : 0;

    return {
      allowed,
      remaining,
      resetInSeconds,
    };
  } catch (error) {
    // Fail open: if Redis fails, allow the request
    // This prevents Redis outages from breaking the app
    return {
      allowed: true,
      remaining: limit,
      resetInSeconds: windowSeconds,
    };
  }
}
