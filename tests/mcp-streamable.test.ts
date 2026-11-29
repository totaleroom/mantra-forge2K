import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import type { AddressInfo } from "net";

vi.mock("../server/auth.js", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(async ({ where }: { where: { mcpToken?: string } }) => {
        if (where?.mcpToken === "test-mcp-token") {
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
  };
});

import { mcpStreamableRouter } from "../server/routes/mcp-streamable.js";

async function parseMcpResponse(res: Response) {
  const ct = res.headers.get("content-type") || "";
  const text = await res.text();
  if (ct.includes("application/json")) {
    return JSON.parse(text);
  }
  const dataLines = text
    .split(/\r?\n/)
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trim())
    .filter(Boolean);
  return JSON.parse(dataLines[dataLines.length - 1] || "{}");
}

describe("MCP Streamable HTTP (/mcp and /api/mcp/http)", () => {
  let server: ReturnType<typeof serve>;
  let baseUrl = "";

  beforeAll(async () => {
    const app = new Hono();
    app.route("/", mcpStreamableRouter);
    server = serve({ fetch: app.fetch, port: 0 });
    await new Promise<void>((resolve) => {
      server.once("listening", () => resolve());
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it("rejects unauthenticated POST /mcp with 401", async () => {
    const res = await fetch(`${baseUrl}/mcp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: "test", version: "1.0.0" },
        },
      }),
    });
    expect(res.status).toBe(401);
  });

  it("handles initialize, tools/list, and compress_context tool call", async () => {
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "x-mcp-token": "test-mcp-token",
    };

    const initRes = await fetch(`${baseUrl}/mcp`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: "vitest", version: "1.0.0" },
        },
      }),
    });
    expect(initRes.status).toBe(200);
    const initJson = await parseMcpResponse(initRes);
    expect(initJson.result?.serverInfo?.name).toBe("mantra-forge-server");
    expect(initJson.result?.capabilities?.tools).toBeDefined();
    expect(initJson.result?.capabilities?.resources).toBeDefined();
    expect(initJson.result?.capabilities?.prompts).toBeDefined();

    const listRes = await fetch(`${baseUrl}/api/mcp/http`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        Authorization: "Bearer test-mcp-token",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/list",
        params: {},
      }),
    });
    expect(listRes.status).toBe(200);
    const listJson = await parseMcpResponse(listRes);
    const toolNames = (listJson.result?.tools || []).map((t: { name: string }) => t.name);
    expect(toolNames).toEqual(
      expect.arrayContaining([
        "generate_mantra_pack",
        "compress_context",
        "read_telemetry_health",
        "reflect_schema",
      ])
    );

    const callRes = await fetch(`${baseUrl}/mcp`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: {
          name: "compress_context",
          arguments: {
            text: "INFO line 1\nINFO line 1\nError: sample failure\n   at fn (app.ts:10:2)",
          },
        },
      }),
    });
    expect(callRes.status).toBe(200);
    const callJson = await parseMcpResponse(callRes);
    expect(callJson.result?.isError).not.toBe(true);
    expect(callJson.result?.content?.[0]?.text).toBeTruthy();
  });
});
