import { prisma } from "../auth.js";
/** Apply subscription tier to user + owner workspace (SQLite-safe transaction). */
export async function applySubscriptionToUser(email, tier, status = "active") {
    const user = await prisma.user.findUnique({
        where: { email: email.trim() },
    });
    if (!user) {
        return { ok: false, reason: `User not found for email: ${email}` };
    }
    await prisma.$transaction(async (tx) => {
        await tx.user.update({
            where: { id: user.id },
            data: {
                subscriptionTier: tier,
                subscriptionStatus: status,
                memberType: tier,
            },
        });
        const membership = await tx.member.findFirst({
            where: { userId: user.id, role: "owner" },
        });
        if (membership) {
            await tx.workspace.update({
                where: { id: membership.workspaceId },
                data: {
                    subscriptionTier: tier,
                    subscriptionStatus: status,
                    memberType: tier,
                },
            });
        }
    });
    return { ok: true, userId: user.id };
}
//# sourceMappingURL=billingTier.js.map