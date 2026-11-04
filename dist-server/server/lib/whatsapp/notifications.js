import { prisma } from "../../auth.js";
import { getWhatsAppProvider } from "./gowaProvider.js";
import { phoneToJid, jidToPhone } from "./types.js";
import { getDefaultTenant } from "./tenantResolver.js";
const TIER_LABELS = {
    free: "Free",
    pro: "Pro",
    team: "Team",
};
async function resolveTenantForNotify(tenantSlug) {
    if (tenantSlug) {
        const { getTenantBySlug } = await import("./tenantResolver.js");
        return getTenantBySlug(tenantSlug);
    }
    return getDefaultTenant();
}
/** Send payment / tier confirmation to opted-in contacts for a user (tenant-aware). */
export async function notifyPaymentConfirmation(email, tier, status, tenantSlug) {
    if (!getWhatsAppProvider().isConfigured()) {
        console.log("[WhatsApp] Skipping payment notify — GOWA not configured");
        return;
    }
    const tenant = await resolveTenantForNotify(tenantSlug);
    if (!tenant) {
        console.log("[WhatsApp] No tenant configured for payment notify");
        return;
    }
    const user = await prisma.user.findUnique({ where: { email: email.trim() } });
    if (!user)
        return;
    const memberships = await prisma.member.findMany({
        where: { userId: user.id },
        select: { workspaceId: true },
    });
    const workspaceIds = memberships.map((m) => m.workspaceId);
    if (workspaceIds.length === 0)
        return;
    const contacts = await prisma.whatsAppContact.findMany({
        where: {
            tenantId: tenant.id,
            workspaceId: { in: workspaceIds },
            optedIn: true,
            notifyPayments: true,
            OR: [{ userId: user.id }, { userId: null }],
        },
    });
    if (contacts.length === 0) {
        console.log(`[WhatsApp:${tenant.slug}] No opted-in contacts for ${email}`);
        return;
    }
    const tierLabel = TIER_LABELS[tier] || tier;
    const brand = tenant.brandName;
    const site = tenant.siteUrl;
    const message = status === "canceled"
        ? `${brand}: langganan Anda telah diubah ke tier ${tierLabel}. Kunjungi ${site} untuk detail.`
        : `✅ Pembayaran dikonfirmasi! Akun ${brand} Anda sekarang tier *${tierLabel}*. Terima kasih! 🙏\n\n${site}`;
    const provider = getWhatsAppProvider();
    for (const contact of contacts) {
        const result = await provider.sendText(contact.phone, message, tenant.gowaDeviceId || undefined);
        if (!result.ok) {
            console.error(`[WhatsApp:${tenant.slug}] Payment notify failed for ${contact.phone}: ${result.error}`);
        }
    }
}
export async function upsertWhatsAppContact(tenantId, workspaceId, userId, phone, displayName) {
    const digits = phone.replace(/\D/g, "");
    const jid = phoneToJid(digits);
    const row = await prisma.whatsAppContact.upsert({
        where: { tenantId_workspaceId_phone: { tenantId, workspaceId, phone: digits } },
        create: {
            tenantId,
            workspaceId,
            userId,
            phone: digits,
            jid,
            displayName: displayName || null,
            optedIn: true,
            notifyPayments: true,
            notifyTierChanges: true,
        },
        update: {
            userId,
            jid,
            displayName: displayName || undefined,
            optedIn: true,
        },
    });
    return { id: row.id, phone: row.phone, jid: row.jid || jid };
}
export async function findContactByJid(jid, tenantId) {
    const phone = jidToPhone(jid);
    if (!phone)
        return null;
    const contact = await prisma.whatsAppContact.findFirst({
        where: {
            ...(tenantId ? { tenantId } : {}),
            OR: [{ jid }, { phone }],
        },
        select: { id: true, workspaceId: true, userId: true, phone: true },
    });
    return contact;
}
//# sourceMappingURL=notifications.js.map