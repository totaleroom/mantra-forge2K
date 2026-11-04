/** Standardized success envelope. */
export function ok(c, data = {}) {
    return c.json({ success: true, ...data });
}
/** Standardized failure envelope. */
export function fail(c, status, message) {
    return c.json({ error: message }, status);
}
//# sourceMappingURL=http.js.map