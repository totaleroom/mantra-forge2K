/** Thrown when the per-key wait queue is full (backpressure). */
export class ConcurrencyLimitError extends Error {
    constructor(message) {
        super(message);
        this.name = "ConcurrencyLimitError";
    }
}
const DEFAULT_MAX_QUEUE_PER_KEY = 4;
/**
 * In-process semaphore. Each key has its own { active, waiting } queue. When a
 * slot is released and a waiter exists, the slot is handed off directly
 * (active is re-incremented on the waiter's behalf before resolving) so a
 * racing new caller can't steal the slot between the release and the waiter's
 * continuation — the handoff is synchronous within the releaser's finally.
 */
class InProcessSemaphore {
    queues = new Map();
    activeNow = 0;
    queuedNow = 0;
    rejectedTotal = 0;
    maxQueuePerKey;
    constructor(maxQueuePerKey = DEFAULT_MAX_QUEUE_PER_KEY) {
        this.maxQueuePerKey = maxQueuePerKey;
    }
    async withSlot(key, max, fn) {
        let queue = this.queues.get(key);
        if (!queue) {
            queue = { active: 0, waiting: [] };
            this.queues.set(key, queue);
        }
        const q = queue;
        if (q.active >= max) {
            if (q.waiting.length >= this.maxQueuePerKey) {
                this.rejectedTotal++;
                throw new ConcurrencyLimitError("Too many concurrent generations queued for this user. Please retry shortly.");
            }
            this.queuedNow++;
            try {
                await new Promise((resolve) => {
                    q.waiting.push({ resolve });
                });
            }
            finally {
                this.queuedNow--;
            }
            // Slot handed off by a releasing holder (active already incremented).
        }
        else {
            q.active++;
            this.activeNow++;
        }
        try {
            return await fn();
        }
        finally {
            q.active--;
            this.activeNow--;
            const next = q.waiting.shift();
            if (next) {
                q.active++;
                this.activeNow++;
                next.resolve();
            }
            if (q.active === 0 && q.waiting.length === 0) {
                this.queues.delete(key);
            }
        }
    }
    getStats() {
        return {
            mcp_active_generations: this.activeNow,
            mcp_queued: this.queuedNow,
            mcp_rejected: this.rejectedTotal,
        };
    }
}
function createSemaphore() {
    const backend = (process.env.SEMAPHORE_BACKEND || "memory").toLowerCase();
    if (backend === "redis") {
        console.warn("[semaphore] Redis backend not yet implemented; using in-process.");
    }
    return new InProcessSemaphore();
}
const semaphore = createSemaphore();
export function withSlot(key, max, fn) {
    return semaphore.withSlot(key, max, fn);
}
export function getStats() {
    return semaphore.getStats();
}
//# sourceMappingURL=semaphore.js.map