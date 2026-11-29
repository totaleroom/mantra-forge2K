import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import type { AddressInfo } from "net";

vi.mock("../server/auth.js", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(async ({ where }: { where: { id?: string } }) => {
        if (where?.id === "user-test-1") {
          return { id: "user-test-1", mcpToken: "test-mcp-token", tier: "team" };
        }
        return null;
      }),
    },
  },
}));

vi.mock("../server/middleware/auth.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../server/middleware/auth.js")>();
  return {
    ...actual,
    isMcpEligible: vi.fn((user: { tier?: string } | null) => user?.tier === "team"),
    authMiddleware: async (c: any, next: any) => {
      c.set("user", { id: "user-test-1", tier: "team" });
      return await next();
    },
  };
});

import { mcpRouter } from "../server/routes/mcp-sse.js";

describe("GET /api/user/mcp-token response", () => {
  let server: ReturnType<typeof serve>;
  let base = "";

  beforeAll(async () => {
    const app = new Hono();
    app.route("/", mcpRouter);
    server = serve({ fetch: app.fetch, port: 0 });
    await new Promise<void>((resolve) => {
      server.once("listening", () => resolve());
    });
    const addr = server.address() as AddressInfo;
    base = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("returns a streamableUrl without a token query param", async () => {
    const res = await fetch(`${base}/api/user/mcp-token`);
    expect(res.status).toBe(200);
    const json = await res.json();

    expect(json.streamableUrl).toBe(`${base}/api/mcp/http`);
    expect(json.streamableUrl).not.toContain("token=");
  });
});
