function getGowaConfig() {
    const baseUrl = (process.env.GOWA_BASE_URL || "").replace(/\/$/, "");
    const basicAuth = process.env.GOWA_BASIC_AUTH || "";
    if (!baseUrl || !basicAuth)
        return null;
    return { baseUrl, basicAuth };
}
/** GoWA REST provider — server-side only; never expose credentials to frontend. */
export class GowaWhatsAppProvider {
    name = "gowa";
    isConfigured() {
        return getGowaConfig() !== null;
    }
    async sendText(phone, message, deviceId) {
        const cfg = getGowaConfig();
        if (!cfg) {
            return { ok: false, error: "GOWA_BASE_URL or GOWA_BASIC_AUTH not configured" };
        }
        const digits = phone.replace(/\D/g, "");
        const payload = { phone: digits, message };
        if (deviceId)
            payload.device_id = deviceId;
        const auth = Buffer.from(cfg.basicAuth, "utf-8").toString("base64");
        try {
            const res = await fetch(`${cfg.baseUrl}/send/message`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Basic ${auth}`,
                },
                body: JSON.stringify(payload),
            });
            if (!res.ok) {
                const text = await res.text().catch(() => "");
                return { ok: false, error: `GOWA HTTP ${res.status}: ${text.slice(0, 200)}` };
            }
            const data = (await res.json().catch(() => ({})));
            return { ok: true, messageId: data.message_id || data.id };
        }
        catch (err) {
            const msg = err instanceof Error ? err.message : "GOWA send failed";
            return { ok: false, error: msg };
        }
    }
}
let _provider = null;
export function getWhatsAppProvider() {
    if (!_provider) {
        _provider = new GowaWhatsAppProvider();
    }
    return _provider;
}
export function isWhatsAppEnabled() {
    return getWhatsAppProvider().isConfigured();
}
//# sourceMappingURL=gowaProvider.js.map