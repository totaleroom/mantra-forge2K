import crypto from "crypto";
/**
 * Constant-time string comparison. Returns false when lengths differ
 * (length equality is required before crypto.timingSafeEqual can be called).
 */
export function timingSafeEqualString(a, b) {
    const aBuf = Buffer.from(String(a), "utf-8");
    const bBuf = Buffer.from(String(b), "utf-8");
    if (aBuf.length !== bBuf.length) {
        return false;
    }
    return crypto.timingSafeEqual(aBuf, bBuf);
}
//# sourceMappingURL=crypto.js.map