# Admin / MCP / Role Discoverability Refactor

> Executor: Dirac CLI (`/home/hermes/bin/dirac`) in `--plan` then `--act`.
> Hermes owns the plan, restore point, sensors, and final verification.

**Action class:** R1. **Restore point:** git worktree `/home/hermes/projects/mantra-forge2k-admin-refactor`, branch `refactor/admin-discoverability` at `b8cf21b`.
**Do not touch:** `/opt/mantra-forge`, `.env`, `prisma/dev.db*`, PM2, nginx, any live DB. No deploy in this plan.

## Goal
A superadmin can find, within one click of Settings: (1) their role/tier, (2) MCP server + token state + generate action, (3) admin panel. A free account sees none of those and the server still rejects them.

## FAKTA (grounded this turn)
- `server/lib/superadmin.ts`: superadmin = `role === "admin"` OR email in whitelist (`admin@mantra.com`, `yuradhyan@gmail.com`). DB: `yuradhyan@gmail.com` is `role=admin`, `subscriptionTier=team`, `mcpToken` EMPTY.
- `src/data/settingsConstants.js`: MCP tab lives in section `integrations` (`teamOnly`), admin in section `superadmin` (`adminOnly`). Both sections are filtered out for free accounts by `getVisibleSettingsSections`.
- No role/tier indicator is rendered anywhere in `SettingsModal.jsx`.
- Token lifecycle already works: GET/POST `/api/user/mcp-token`, `streamableUrl` added at `3e58def`. Do not reimplement it.

## Tasks

### T1 — Role/tier badge (new test first)
- Render a compact identity card in `SettingsModal` header/details: email, resolved role (`Superadmin` / `Team` / `Free`), tier, MCP state (`token active` / `no token`), using existing `getSettingsAccess(user, { billingTier })` and `isSuperAdmin`. No new API.
- Add `tests/settings-access.test.ts` asserting: superadmin → `canSuperadmin=true`, `canIntegrations=true`, role label `Superadmin`; free → both false, label `Free`.
- Sensor: `npx vitest run tests/settings-access.test.ts` RED→GREEN; `npm run typecheck` 0.

### T2 — MCP discoverability
- Promote the MCP entry: keep it under `integrations` but rename the section label to `Integrations & MCP` and the tab label to `MCP server — generate token`. When no `mcpToken`, show an inline `Generate MCP Key` CTA beside the empty-state text (call the existing `handleGenerateMcpToken`). Keep the Streamable HTTP block from `f74d83b` first.
- No server/gate changes. Sensor: typecheck 0; `npx vitest run tests/mcp-streamable.test.ts tests/mcp-token-response.test.ts` all pass.

### T3 — Admin panel discoverability
- Rename `superadmin` section label to `Admin panel`; keep `adminOnly` gate. Add one line under the section heading: `Telemetry, users, workspaces, prompts, flags`. Do not add a new route and do not weaken `canSuperadmin`.
- Sensor: `npm run typecheck` 0; full `npm test` = 46+ pass / 2 known baseline failures only.

### T4 — Docs
- Update `docs/agent/TIERS.md` and `docs/MCP_CONNECTION_GUIDE.md` with the new labels and where a superadmin finds each item.
- Sensor: grep both for `Admin panel` and `MCP server`.

### T5 — Final gate (controller runs, not Dirac)
- `npm run typecheck` 0, `npm run build` 0, `npm test` no new failures vs baseline 2.
- Commit on this branch. No deploy without explicit R3 instruction.

## Acceptance criteria
- Superadmin: role visible; MCP + token CTA visible; Admin panel visible — all inside Settings.
- Free account: Integrations/MCP and Admin panel absent in UI; backend still 401/403.
- Sensors as listed above; no `.env`/DB/prod writes.

## Handoff prompt contract (Dirac)
Include: action class R1, worktree path, restore point `b8cf21b`, sensor commands, and the forbidden paths above. Require a 3–5 line executive summary plus exit codes, not raw logs.
