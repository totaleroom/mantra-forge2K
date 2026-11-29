# 🔌 Mantra Forge MCP Server — Connection Guide

**Mantra Forge** runs a built-in **Model Context Protocol (MCP) server**. The primary endpoint is `/api/mcp/http` using **Streamable HTTP**; `/api/mcp` (SSE) remains a legacy alias for this release. Connect any MCP-compatible AI agent to it for live project context access.

---

## Finding MCP in the UI

For a superadmin, MCP lives under **Settings → Integrations & MCP → MCP server — generate token**. Open that page and click **Generate MCP Key** to create a token, then pass it in the `x-mcp-token` header below. The admin panel is under **Settings → Admin panel → Admin console**. Both entries are hidden for free accounts in the UI, but the server-side tier gate remains authoritative — hiding a menu item does not grant or revoke access.

> New clients: use Streamable HTTP — `"type": "http"`, URL `/api/mcp/http`, token in the `x-mcp-token` header. The legacy SSE examples below still work for this release.

---

## ✅ Streamable HTTP (recommended)

Connect with `"type": "http"` to `/api/mcp/http` and pass your MCP token in the `x-mcp-token` header. Get the token from `GET /api/user/mcp-token`, which returns `mcpToken` and `streamableUrl`; the URL contains **no token**, so never append `?token=`.

```json
{
  "mcpServers": {
    "mantra-forge": {
      "type": "http",
      "url": "http://localhost:3000/api/mcp/http",
      "headers": {
        "x-mcp-token": "<YOUR_TOKEN>"
      }
    }
  }
}
```

Eligible by default: superadmin, team and pro. Self-hosted operators can widen access to Free with `MCP_ALLOW_FREE=true`.

---

## ⚡ Quick Connection (legacy SSE at `/api/mcp`)

> The client examples below target the legacy SSE endpoint `/api/mcp`; prefer the Streamable HTTP config above for new clients.

### Cursor IDE
Go to **Cursor Settings → MCP → Add Server**:
```json
{
  "mcpServers": {
    "mantra-forge": {
      "url": "http://localhost:3000/api/mcp",
      "headers": {
        "Authorization": "Bearer <your-session-token>"
      }
    }
  }
}
```

### Claude Code
Add to `~/.claude/mcp.json` or use the `/mcp` command:
```json
{
  "mcpServers": {
    "mantra-forge": {
      "transport": "sse",
      "url": "http://localhost:3000/api/mcp"
    }
  }
}
```

### Cline (VS Code)
Add in **Cline Settings → MCP Servers**:
```json
{
  "mantra-forge": {
    "url": "http://localhost:3000/api/mcp",
    "transport": "sse"
  }
}
```

### Windsurf (Cascade)
Add via **Windsurf Settings → Extensions → MCP**:
```json
{
  "servers": {
    "mantra-forge": {
      "serverUrl": "http://localhost:3000/api/mcp"
    }
  }
}
```

---

## 🔐 Authentication (legacy SSE)

The legacy `/api/mcp` SSE endpoint authenticates with your Mantra Forge session. There are two ways to authenticate. For the primary Streamable HTTP endpoint, use the `x-mcp-token` header flow above.

### Method 1: Session Cookie (Automatic)
If your AI agent is running on the same machine and you're logged into Mantra Forge, the session cookie is automatically included. No extra config needed.

### Method 2: Session Token in Header
Get your session token from the browser:
1. Open Mantra Forge in browser
2. Open DevTools → Application → Cookies
3. Copy the `better-auth.session_token` value (format: `<token>.<signature>`)
4. Use it in the `Authorization: Bearer` header

---

## 📋 Eligibility by Tier

| Feature | Free | Team | Admin |
|---------|------|------|-------|
| MCP Server Access | ❌ | ✅ | ✅ |
| Active Pack Sync | ❌ | ✅ | ✅ |
| Context Export | ❌ | ✅ | ✅ |

> **Note**: `admin@mantra.com` has unrestricted MCP access regardless of subscription tier.

---

## 🛠️ Available MCP Tools

Once connected to Mantra Forge's own `/api/mcp` server, the following tools are exposed to your AI agent (defined in `server/mcp.ts`):

| Tool | Description |
|------|-------------|
| `generate_mantra_pack` | Runs the full Mantra Forge prompt orchestration pipeline and returns all generated files + a validation summary. Inputs: `idea`, `mode` (`app`/`agent`), `tags`, `providerId`, `model`, optional `apiKey`. |
| `compress_context` | Losslessly compresses large git diffs, build logs, and stack traces via the RTK Token Saver filters. Input: `text`. |
| `read_telemetry_health` | Reads the generated `.agent/health-report.json` from a project root. Input: `projectPath`. |
| `reflect_schema` | Parses `.prisma` or SQL DDL to extract tables, fields, and relations. Input: `schemaContent`. |

**Concurrency limit:** `generate_mantra_pack` is wrapped in a **per-user semaphore (max 1 concurrent generation)** so one user's MCP run can't monopolize the event loop. If you queue too many, you'll get a `Generation throttled` error — retry shortly.

**Resources & prompts:** the server also exposes the active pack's files as resources at `mantra://project/<file-key>` (auto-updated when you sync an active pack via `POST /api/mcp/active-pack`), and a `bootstrap_project` prompt that walks an agent through the generated `AGENTS.md` quick-start.

---

## 🧩 Agent-Grounding MCP Tools (Generated Into Your Project)

Mantra Forge also **generates** an MCP server into your scaffolded project (`.agent/mcp-server.ts` from `src/data/mcpServerTemplate.js`). That generated server — which you run inside *your* project with `npm install && npx tsx .agent/mcp-server.ts` — exposes four agent-grounding tools that keep your coding agent aligned with the generated build order and schema:

| Tool | Description |
|------|-------------|
| `get_build_order` | Returns the concatenated `.agent/build-order` phase files (00-bootstrap → 03-frontend). |
| `get_conventions` | Returns code-style and anti-patterns conventions from `.agent/conventions/`. |
| `validate_against_schema` | Heuristic check that code references an entity name and ≥2 fields from `.agent/data/schema.md`. Inputs: `code`, `entity`. |
| `next_phase` | Returns the first build-order phase whose exit criteria still contain an unchecked `- [ ]` checkbox. |

> **Distinction:** the `/api/mcp` server above is Mantra Forge's own live server (generates packs). These four tools live in the **generated** MCP server inside your project (grounds your agent while building). Each build-order phase uses machine-checkable exit criteria in the form `- [ ] Run: … → expect …`, which `next_phase` reads to find the next incomplete phase.

---

## 🌐 Production / Remote Setup (legacy SSE example)

If Mantra Forge is deployed to a VPS (e.g. Coolify/Render), the example below targets the legacy `/api/mcp` SSE endpoint. For new clients, use `/api/mcp/http` with `"type": "http"` and the `x-mcp-token` header as shown in the Streamable HTTP section above.
```json
{
  "mcpServers": {
    "mantra-forge-prod": {
      "url": "https://your-mantra-domain.com/api/mcp",
      "headers": {
        "Authorization": "Bearer <session-token>"
      }
    }
  }
}
```

---

## 🔗 Related

- [API Reference](./API_REFERENCE.md) — Full REST API docs
- [AGENTS.md](../AGENTS.md) — Project AI instructions
- [AI Ecosystem Guide](./research/AI_ECOSYSTEM_INTELLIGENCE_2026.md) — How Mantra Forge fits in the AI tools landscape
