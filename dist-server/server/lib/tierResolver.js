import { isSuperAdminUser } from "./superadmin.js";
/** UI/feature-gating resolution — prefers subscriptionTier. */
export function resolveUserTier(user) {
    if (isSuperAdminUser(user))
        return "admin";
    const tier = user.subscriptionTier || user.memberType || "free";
    if (tier === "team")
        return "team";
    if (tier === "pro")
        return "pro";
    return "free";
}
/** Billing/entitlement resolution — prefers memberType. */
export function resolveBillingTier(user) {
    if (isSuperAdminUser(user))
        return "admin";
    const tier = user.memberType || user.subscriptionTier || "free";
    if (tier === "team")
        return "team";
    if (tier === "pro")
        return "pro";
    return "free";
}
export function isMcpEligible(user) {
    if (isSuperAdminUser(user))
        return true;
    // Self-hosted operator opt-in: widen the gate to every authenticated user.
    if (process.env.MCP_ALLOW_FREE === "true")
        return true;
    const tier = resolveBillingTier(user);
    return tier === "team" || tier === "pro";
}
//# sourceMappingURL=tierResolver.js.map