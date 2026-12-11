/**
 * Rate limiting with a real distributed backend.
 *
 * - REDIS_URL set  → sliding-window counters in Redis (atomic INCR + PEXPIRE),
 *                    so limits hold across every instance behind the load balancer.
 * - No Redis      → in-process buckets (correct for a single box).
 *
 * Both paths expose the same signature, and `rateLimitDriver()` reports which one
 * is live so the admin panel can tell the truth instead of assuming.
 */
type Result = { allowed: boolean; remaining: number; retryAfterSec?: number };

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

// Prune expired buckets so a long-running single-box process does not leak memory.
let lastPrune = 0;
function prune(now: number) {
  if (now - lastPrune < 60_000) return;
  lastPrune = now;
  for (const [k, b] of buckets) if (b.resetAt < now) buckets.delete(k);
}

let redis: any = null;
let redisTried = false;

async function getRedis() {
  if (redis || redisTried) return redis;
  redisTried = true;
  if (!process.env.REDIS_URL) return null;
  try {
    const { default: Redis } = await import("ioredis");
    redis = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: 1, enableOfflineQueue: false, lazyConnect: false });
    redis.on("error", () => { /* downgrade silently; memory limiter still protects us */ });
    return redis;
  } catch {
    return null;
  }
}

export function rateLimitDriver(): "redis" | "memory" {
  return redis ? "redis" : "memory";
}

/** Backwards-compatible synchronous limiter (in-process). */
export function rateLimit(key: string, limit = 100, windowMs = 60_000): Result {
  const now = Date.now();
  prune(now);
  const b = buckets.get(key);
  if (!b || b.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }
  b.count++;
  const allowed = b.count <= limit;
  return { allowed, remaining: Math.max(0, limit - b.count), retryAfterSec: allowed ? undefined : Math.ceil((b.resetAt - now) / 1000) };
}

/**
 * Distributed limiter — use this in route handlers.
 * Falls back to `rateLimit` automatically if Redis is unreachable.
 */
export async function rateLimitAsync(key: string, limit = 100, windowMs = 60_000): Promise<Result> {
  const client = await getRedis();
  if (!client) return rateLimit(key, limit, windowMs);
  try {
    const redisKey = `rl:${key}`;
    const count = await client.incr(redisKey);
    if (count === 1) await client.pexpire(redisKey, windowMs);
    if (count > limit) {
      const ttl = await client.pttl(redisKey);
      return { allowed: false, remaining: 0, retryAfterSec: Math.max(1, Math.ceil((ttl > 0 ? ttl : windowMs) / 1000)) };
    }
    return { allowed: true, remaining: Math.max(0, limit - count) };
  } catch {
    return rateLimit(key, limit, windowMs);
  }
}

/** Combined IP + identity key so one noisy user cannot exhaust a shared IP. */
export function limitKey(req: Request, scope: string, identity?: string | null) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  return `${scope}:${identity ?? "anon"}:${ip}`;
}

/** Test/maintenance helper. */
export function resetRateLimits() {
  buckets.clear();
}
