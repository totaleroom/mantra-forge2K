/**
 * LRU via Map insertion-order. On access the entry is deleted and re-set so it
 * moves to the tail (most-recently-used); the head is evicted when over cap.
 */
class LRUSessionCache {
    maxEntries;
    ttlMs;
    map = new Map();
    hits = 0;
    misses = 0;
    constructor(maxEntries = 2000, ttlMs = 30_000) {
        this.maxEntries = maxEntries;
        this.ttlMs = ttlMs;
    }
    get(token) {
        const entry = this.map.get(token);
        if (!entry) {
            this.misses++;
            return null;
        }
        const now = Date.now();
        if (now > entry.expireAt || now > entry.value.expiresAt) {
            this.map.delete(token);
            this.misses++;
            return null;
        }
        this.map.delete(token);
        this.map.set(token, entry);
        this.hits++;
        return entry.value;
    }
    set(token, value) {
        const now = Date.now();
        if (value.expiresAt <= now)
            return; // never cache already-expired sessions
        if (this.map.has(token))
            this.map.delete(token);
        this.map.set(token, { value, expireAt: now + this.ttlMs });
        while (this.map.size > this.maxEntries) {
            const oldest = this.map.keys().next().value;
            if (oldest === undefined)
                break;
            this.map.delete(oldest);
        }
    }
    invalidate(token) {
        this.map.delete(token);
    }
    getStats() {
        return {
            session_cache_hits: this.hits,
            session_cache_misses: this.misses,
            session_cache_size: this.map.size,
        };
    }
}
function createSessionCache() {
    const backend = (process.env.SESSION_CACHE_BACKEND || "memory").toLowerCase();
    if (backend === "redis") {
        console.warn("[sessionCache] Redis backend not yet implemented; using in-process LRU.");
    }
    return new LRUSessionCache();
}
const cache = createSessionCache();
export function getSession(token) {
    return cache.get(token);
}
export function setSession(token, value) {
    cache.set(token, value);
}
export function invalidate(token) {
    cache.invalidate(token);
}
export function getStats() {
    return cache.getStats();
}
//# sourceMappingURL=sessionCache.js.map