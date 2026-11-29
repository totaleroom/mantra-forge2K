import { Hono } from "hono";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { mcpServer } from "../mcp.js";
import { prisma } from "../auth.js";
import { authMiddleware, isMcpEligible } from "../middleware/auth.js";
import crypto from "crypto";
import { bindSessionUser, unbindSession, getUserIdForSession, saveActivePackForUser, } from "../lib/activePackStore.js";
import { userHasWorkspaceAccess } from "../lib/workspaceMembership.js";
export const mcpRouter = new Hono();
// Keep track of active SSE sessions
const activeTransports = new Map();
function extractMcpToken(c) {
    const header = c.req.header("x-mcp-token") || "";
    if (header)
        return header;
    const auth = c.req.header("authorization") || "";
    if (auth.toLowerCase().startsWith("bearer "))
        return auth.slice(7).trim();
    // Legacy fallback for SSE EventSource clients that cannot set headers.
    return c.req.query("token") || "";
}
async function resolveUserByMcpToken(token) {
    if (!token)
        return null;
    return await prisma.user.findUnique({ where: { mcpToken: token } });
}
// GET /api/mcp - Initiates SSE connection (token bound to an authenticated user)
mcpRouter.get("/api/mcp", async (c) => {
    const token = extractMcpToken(c);
    if (!token) {
        return c.json({ error: "Unauthorized: Missing MCP token." }, 401);
    }
    let authenticatedUser;
    try {
        const user = await resolveUserByMcpToken(token);
        if (!user) {
            return c.json({ error: "Unauthorized: Invalid token." }, 401);
        }
        if (!isMcpEligible(user)) {
            return c.json({ error: "Forbidden: MCP server requires a Pro or Team subscription." }, 403);
        }
        authenticatedUser = user;
    }
    catch (err) {
        console.error("[MCP SSE] Auth error:", err.message);
        return c.json({ error: "Internal auth error" }, 500);
    }
    // Get raw Node.js ServerResponse
    const nodeRes = c.env?.outgoing || c.res?.raw;
    if (!nodeRes) {
        return c.json({ error: "Not running in a Node.js environment" }, 500);
    }
    // Create transport mapping post messages to endpoint
    const transport = new SSEServerTransport("/api/mcp/message", nodeRes);
    activeTransports.set(transport.sessionId, transport);
    // Bind the session to the authenticated user so POSTs can be verified.
    const boundUserId = authenticatedUser?.id || null;
    if (boundUserId) {
        bindSessionUser(transport.sessionId, boundUserId);
    }
    await mcpServer.connect(transport);
    transport.onclose = () => {
        activeTransports.delete(transport.sessionId);
        unbindSession(transport.sessionId);
        console.log(`[MCP SSE] Session disconnected: ${transport.sessionId}`);
    };
    console.log(`[MCP SSE] Session connected: ${transport.sessionId} (user: ${boundUserId})`);
    return new Response(null);
});
// POST /api/mcp/message - Receives messages for an active, authenticated SSE session
mcpRouter.post("/api/mcp/message", async (c) => {
    const sessionId = c.req.query("sessionId");
    if (!sessionId) {
        return c.json({ error: "Missing sessionId parameter" }, 400);
    }
    const transport = activeTransports.get(sessionId);
    if (!transport) {
        return c.json({ error: "Invalid or expired sessionId" }, 404);
    }
    // The session must be bound to an authenticated user from the SSE connect.
    const boundUserId = getUserIdForSession(sessionId);
    if (!boundUserId) {
        return c.json({ error: "Session is not authenticated" }, 401);
    }
    // Every POST must present the same MCP token that opened the SSE session.
    const presentedToken = extractMcpToken(c);
    if (!presentedToken) {
        return c.json({ error: "Missing MCP token" }, 401);
    }
    try {
        const presentingUser = await resolveUserByMcpToken(presentedToken);
        if (!presentingUser || presentingUser.id !== boundUserId) {
            return c.json({ error: "Token does not match the session user" }, 401);
        }
    }
    catch {
        return c.json({ error: "Session auth verification failed" }, 401);
    }
    const nodeReq = c.env?.incoming || c.req?.raw;
    const nodeRes = c.env?.outgoing || c.res?.raw;
    if (!nodeReq || !nodeRes) {
        return c.json({ error: "Not running in Node.js environment" }, 500);
    }
    await transport.handlePostMessage(nodeReq, nodeRes);
    return c.text("OK");
});
// POST /api/mcp/active-pack - Saves the browser's active context pack to a
// per-user path (no global last-writer-wins) and triggers MCP resource updates.
mcpRouter.post("/api/mcp/active-pack", authMiddleware, async (c) => {
    const userContext = c.get("user");
    if (!userContext) {
        return c.json({ error: "Unauthorized" }, 401);
    }
    try {
        const body = await c.req.json();
        if (body.workspaceId != null && body.workspaceId !== "") {
            const workspaceId = String(body.workspaceId);
            const allowed = await userHasWorkspaceAccess(userContext.id, workspaceId);
            if (!allowed) {
                return c.json({ error: "Forbidden: not a member of workspace" }, 403);
            }
        }
        saveActivePackForUser(userContext.id, body);
        console.log(`[MCP Sync] Active pack saved for user ${userContext.id}: ${body.projectName}`);
        if (body.files) {
            try {
                await mcpServer.sendResourceListChanged();
            }
            catch (_e) {
                // Ignore if no clients connected
            }
            for (const key of Object.keys(body.files)) {
                try {
                    await mcpServer.sendResourceUpdated({ uri: `mantra://project/${key}` });
                }
                catch (_e) {
                    // Ignore
                }
            }
        }
        return c.json({ success: true });
    }
    catch (err) {
        console.error("[MCP Sync] Active pack sync failed:", err.message);
        return c.json({ error: "Active pack sync failed" }, 500);
    }
});
// GET /api/user/mcp-token
mcpRouter.get("/api/user/mcp-token", authMiddleware, async (c) => {
    const userContext = c.get("user");
    if (!userContext) {
        return c.json({ error: "Unauthorized" }, 401);
    }
    try {
        const user = await prisma.user.findUnique({
            where: { id: userContext.id },
        });
        if (!user) {
            return c.json({ error: "User not found" }, 404);
        }
        const eligible = isMcpEligible(user);
        const reqUrl = new URL(c.req.url);
        const base = reqUrl.origin;
        return c.json({
            eligible,
            mcpToken: user.mcpToken || null,
            // Header-based auth is preferred; the query token remains as a legacy
            // fallback for SSE EventSource clients that cannot set headers.
            connectionUrl: user.mcpToken ? `${base}/api/mcp?token=${user.mcpToken}` : "",
            streamableUrl: user.mcpToken ? `${base}/api/mcp/http` : "",
        });
    }
    catch (err) {
        console.error("[MCP Token] fetch failed:", err.message);
        return c.json({ error: "Failed to fetch MCP token" }, 500);
    }
});
// POST /api/user/mcp-token/generate
mcpRouter.post("/api/user/mcp-token/generate", authMiddleware, async (c) => {
    const userContext = c.get("user");
    if (!userContext) {
        return c.json({ error: "Unauthorized" }, 401);
    }
    try {
        const user = await prisma.user.findUnique({
            where: { id: userContext.id },
        });
        if (!user) {
            return c.json({ error: "User not found" }, 404);
        }
        if (!isMcpEligible(user)) {
            return c.json({ error: "Forbidden: Premium feature." }, 403);
        }
        const token = crypto.randomBytes(32).toString("hex");
        await prisma.user.update({
            where: { id: user.id },
            data: { mcpToken: token },
        });
        return c.json({ success: true, mcpToken: token });
    }
    catch (err) {
        console.error("[MCP Token] generate failed:", err.message);
        return c.json({ error: "Failed to generate MCP token" }, 500);
    }
});
// POST /api/user/mcp-token/revoke
mcpRouter.post("/api/user/mcp-token/revoke", authMiddleware, async (c) => {
    const userContext = c.get("user");
    if (!userContext) {
        return c.json({ error: "Unauthorized" }, 401);
    }
    try {
        await prisma.user.update({
            where: { id: userContext.id },
            data: { mcpToken: null },
        });
        return c.json({ success: true });
    }
    catch (err) {
        console.error("[MCP Token] revoke failed:", err.message);
        return c.json({ error: "Failed to revoke MCP token" }, 500);
    }
});
//# sourceMappingURL=mcp-sse.js.map