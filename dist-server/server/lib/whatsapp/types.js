/** WhatsApp provider abstraction — all business logic routes through here. */
export function phoneToJid(phone) {
    const digits = phone.replace(/\D/g, "");
    return `${digits}@s.whatsapp.net`;
}
export function jidToPhone(jid) {
    return jid.split("@")[0]?.replace(/\D/g, "") || "";
}
//# sourceMappingURL=types.js.map