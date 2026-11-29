#!/usr/bin/env bash
# Operator healthcheck for the Mantra Forge MCP HTTP endpoint (T05).
# Token is sourced from the environment only (MCP_TOKEN); never from the DB,
# and never echoed to stdout/stderr.
set -euo pipefail

SCRIPT_NAME="${0##*/}"

usage() {
  printf 'Usage: %s <base-url>   (token supplied via MCP_TOKEN env var)\n' "$SCRIPT_NAME" >&2
}

# Redact the token and any Authorization-style value from arbitrary text
# before it is printed. Never print raw curl/error output without scrubbing.
scrub() {
  local text="${1-}"
  if [[ -n "${MCP_TOKEN:-}" ]]; then
    text="${text//"$MCP_TOKEN"/[REDACTED]}"
  fi
  printf '%s\n' "$text" \
    | sed -E \
        -e 's/([Aa]uthorization[[:space:]]*:[[:space:]]*)[^[:space:]]+/\1[REDACTED]/g' \
        -e 's/([Xx]-[Mm][Cc][Pp]-[Tt]oken[[:space:]]*:[[:space:]]*)[^[:space:]]+/\1[REDACTED]/g'
}

BASE="${1:-}"
if [[ -z "$BASE" ]]; then
  printf 'Error: base URL argument is required.\n' >&2
  usage
  exit 2
fi
BASE="${BASE%/}"

if [[ -z "${MCP_TOKEN:-}" ]]; then
  printf 'Error: MCP_TOKEN is missing or empty. Export it from your secret source before running this healthcheck.\n' >&2
  usage
  exit 2
fi

IFS= read -r -d '' JSON_BODY <<'JSON' || true
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"mcp-healthcheck","version":"1.0.0"}}}
JSON

# Capture body + status in one variable; no temp files are written.
# curl's exit code is preserved so connection failures are reported properly.
set +e
RAW="$(curl --silent --show-error --request POST \
  --header "x-mcp-token: ${MCP_TOKEN}" \
  --header 'Content-Type: application/json' \
  --header 'Accept: application/json, text/event-stream' \
  --data-binary "$JSON_BODY" \
  --write-out $'\n__MCP_STATUS__%{http_code}\n' \
  "${BASE}/api/mcp/http" 2>&1)"
CURL_RC=$?
set -e

STATUS="${RAW##*__MCP_STATUS__}"
STATUS="${STATUS%%$'\n'*}"
BODY="${RAW%%$'\n__MCP_STATUS__'*}"

if [[ "$CURL_RC" -eq 0 && "$STATUS" == "200" && "$BODY" == *"mantra-forge-server"* ]]; then
  printf 'MCP healthcheck OK: HTTP %s, server=%s\n' "$STATUS" "mantra-forge-server"
  exit 0
fi

EXCERPT="${BODY:0:200}"
EXCERPT="${EXCERPT//$'\r'/ }"
EXCERPT="${EXCERPT//$'\n'/ }"
printf 'MCP healthcheck FAILED: HTTP %s (curl rc=%s)\n' "$(scrub "$STATUS")" "$CURL_RC" >&2
printf 'Body excerpt: %s\n' "$(scrub "$EXCERPT")" >&2
exit 1
