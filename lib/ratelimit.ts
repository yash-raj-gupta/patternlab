/**
 * Lightweight in-memory sliding-window rate limiter.
 *
 * Works for single-instance dev. In serverless production (Vercel), each
 * function invocation may land on a different instance — counters won't
 * accumulate cross-instance, so swap to @upstash/ratelimit before going live.
 *
 * Tier-1 task: replace this file with Upstash-backed limiter when UPSTASH_REDIS_REST_URL
 * is configured.
 */

type Bucket = {
  tokens: number[]; // timestamps of recent hits
};

const store = new Map<string, Bucket>();

// Periodic cleanup so the map doesn't grow unbounded
let lastCleanup = Date.now();
function maybeCleanup(now: number) {
  if (now - lastCleanup < 60_000) return;
  lastCleanup = now;
  for (const [key, b] of store) {
    if (b.tokens.length === 0 || now - b.tokens[b.tokens.length - 1] > 5 * 60_000) {
      store.delete(key);
    }
  }
}

export type LimiterConfig = {
  /** Max hits allowed in `windowMs` */
  max: number;
  /** Window in milliseconds */
  windowMs: number;
  /** Namespace prefix to avoid key collisions across limiters */
  prefix: string;
};

export function makeLimiter(config: LimiterConfig) {
  return {
    /** Returns { ok, remaining, resetMs }. ok=false when limit exceeded. */
    async check(identifier: string) {
      const now = Date.now();
      maybeCleanup(now);
      const key = `${config.prefix}:${identifier}`;
      const bucket = store.get(key) ?? { tokens: [] };
      // Drop tokens outside the window
      const cutoff = now - config.windowMs;
      bucket.tokens = bucket.tokens.filter((t) => t > cutoff);

      if (bucket.tokens.length >= config.max) {
        store.set(key, bucket);
        return {
          ok: false,
          remaining: 0,
          resetMs: bucket.tokens[0] + config.windowMs - now,
        };
      }
      bucket.tokens.push(now);
      store.set(key, bucket);
      return {
        ok: true,
        remaining: config.max - bucket.tokens.length,
        resetMs: config.windowMs,
      };
    },
  };
}

// Pre-configured limiters
export const adminMutationLimiter = makeLimiter({
  max: 30,
  windowMs: 60_000,
  prefix: "rl:admin",
});

export const userMutationLimiter = makeLimiter({
  max: 60,
  windowMs: 60_000,
  prefix: "rl:user",
});

export class RateLimitError extends Error {
  constructor(public resetMs: number) {
    super(`rate limited — retry in ${Math.ceil(resetMs / 1000)}s`);
    this.name = "RateLimitError";
  }
}
