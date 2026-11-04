import crypto from "crypto";
/**
 * Continuous-refill token bucket. Starts full so a fresh key may burst up to
 * `capacity`, then sustains `refillPerMin` per minute. Threadsafe under the
 * Node single-threaded event loop (no await between read and write).
 */
class InMemoryTokenBucket {
    name;
    capacity;
    refillPerMin;
    buckets = new Map();
    _allowed = 0;
    _denied = 0;
    constructor(name, capacity, refillPerMin) {
        this.name = name;
        this.capacity = capacity;
        this.refillPerMin = refillPerMin;
    }
    get refillPerMs() {
        return this.refillPerMin / 60_000;
    }
    consume(key, cost) {
        const now = Date.now();
        let bucket = this.buckets.get(key);
        if (!bucket) {
            bucket = { tokens: this.capacity, lastRefillMs: now };
            this.buckets.set(key, bucket);
        }
        const elapsed = now - bucket.lastRefillMs;
        if (elapsed > 0) {
            bucket.tokens = Math.min(this.capacity, bucket.tokens + elapsed * this.refillPerMs);
            bucket.lastRefillMs = now;
        }
        if (bucket.tokens >= cost) {
            bucket.tokens -= cost;
            this._allowed++;
            return { ok: true, retryAfterMs: 0 };
        }
        this._denied++;
        const deficit = cost - bucket.tokens;
        const retryAfterMs = Math.ceil(deficit / this.refillPerMs);
        return { ok: false, retryAfterMs };
    }
    get allowed() {
        return this._allowed;
    }
    get denied() {
        return this._denied;
    }
    get activeBuckets() {
        return this.buckets.size;
    }
}
function createLimiter(name, capacity, refillPerMin) {
    const backend = (process.env.RATE_LIMIT_BACKEND || "memory").toLowerCase();
    if (backend === "redis") {
        // Redis-backed limiter belongs to the scale-out phase. The swap point is
        // here so adding instances later means implementing this branch, not
        // touching call sites. Fall back to in-process for now (no new deps).
        console.warn(`[rateLimiter] Redis backend not yet implemented; using in-process for "${name}".`);
    }
    return new InMemoryTokenBucket(name, capacity, refillPerMin);
}
/**
 * Per-user / per-workspace limiter for the BYOK AI proxy. ~90/min comfortably
 * absorbs one generation's fan-out (~20-40 parallel callAI calls) while
 * preventing a single user from monopolizing the proxy or making other users
 * behind the same IP queue.
 */
export const aiProxyLimiter = createLimiter("aiProxy", 90, 90);
/**
 * Per-IP abuse backstop applied to all /api/*. ~600/min lets legitimate
 * multi-user traffic behind one NAT pass while stopping floods.
 */
export const abuseLimiter = createLimiter("abuse", 600, 600);
/** Per-IP limiter for client-side error reports (~30/min). */
export const clientEventsLimiter = createLimiter("clientEvents", 30, 30);
/** Tight limiter for emergency admin bypass attempts (~5/min per IP). */
export const adminBypassLimiter = createLimiter("adminBypass", 5, 5);
/** Short, stable, non-secret bucket key derived from arbitrary identifying input. */
export function hashKey(input) {
    return crypto
        .createHash("sha256")
        .update(input)
        .digest("base64url")
        .slice(0, 32);
}
export function getStats() {
    return {
        ratelimit_429_total: aiProxyLimiter.denied + abuseLimiter.denied,
        ratelimit_allowed_total: aiProxyLimiter.allowed + abuseLimiter.allowed,
        ratelimit_active_buckets: aiProxyLimiter.activeBuckets + abuseLimiter.activeBuckets,
    };
}
/**
 * Build a Hono middleware that consumes `cost` tokens (default 1) from
 * `limiter`, deriving the bucket key via `getKey`. On rejection it returns
 * 429 with a seconds-granularity `Retry-After` header.
 */
export function makeRateLimitMiddleware(limiter, opts) {
    const cost = opts.cost ?? 1;
    return async (c, next) => {
        const key = opts.getKey(c);
        const result = limiter.consume(key, cost);
        if (!result.ok) {
            const retryAfterSec = Math.max(1, Math.ceil(result.retryAfterMs / 1000));
            c.header("Retry-After", String(retryAfterSec));
            return c.json({ error: "Too many requests. Please try again later." }, 429);
        }
        return await next();
    };
}
//# sourceMappingURL=rateLimiter.js.map