#!/bin/bash
# Append a validated lesson to lessons-log.jsonl
# Usage: ./append-lesson.sh '<json string>'
# Exits 0 with "Appended: <title>" on success
# Exits 1 if validation fails (reason on stderr) or file write fails

set -euo pipefail

INPUT="${1:-}"
LOG="${CLAUDE_PROJECT_DIR:-.}/_platform/foundation/lessons/lessons-log.jsonl"
HOOK_DIR="$(cd "$(dirname "$0")" && pwd)"
VALIDATOR="$HOOK_DIR/validate-lesson.sh"

if [ ! -x "$VALIDATOR" ]; then
  echo "ERROR: validator not found or not executable at $VALIDATOR" >&2
  exit 1
fi

# Validate first; abort on any rejection
if ! "$VALIDATOR" "$INPUT" >/dev/null; then
  "$VALIDATOR" "$INPUT" >/dev/null 2>&1 || REJECTION=$("$VALIDATOR" "$INPUT" 2>&1 >/dev/null || true)
  echo "Append aborted — validation failed: ${REJECTION:-unknown}" >&2
  exit 1
fi

# Minify to single line (defensive — validate doesn't enforce)
ONELINE=$(echo "$INPUT" | jq -c .)

# Ensure parent dir exists
mkdir -p "$(dirname "$LOG")"

# Ensure log ends with newline before appending
if [ -f "$LOG" ] && [ -s "$LOG" ]; then
  last_byte=$(tail -c1 "$LOG")
  if [ "$last_byte" != "" ]; then
    printf '\n' >> "$LOG"
  fi
fi

printf '%s\n' "$ONELINE" >> "$LOG"

TITLE=$(echo "$ONELINE" | jq -r '.title')
echo "Appended: $TITLE"

# ─── Mirror to BF-Signal (best-effort) ────────────────────────────────
# Local write above is canonical. BF-Signal mirror sends a copy to Render
# so external tools (ChatGPT, Claude.ai web, n8n flows, deployed agents)
# see the same notes via GET /api/memory/nodes. Failures here do not
# affect the local copy — they're logged and the script continues.
set +e
ENV_FILE="${CLAUDE_PROJECT_DIR:-.}/_platform/mcp-server/.env"
if [ -f "$ENV_FILE" ]; then
  # Load BF_API_KEYS_JSON via eval — process substitution doesn't work in non-interactive bash.
  # The .env stores it as a quoted string with literal \n escapes; printf '%b' decodes those to newlines so jq can parse.
  ENV_LINE=$(grep '^BF_API_KEYS_JSON=' "$ENV_FILE")
  [ -n "$ENV_LINE" ] && eval "export $ENV_LINE"
  BF_KEYS_DECODED=$(printf '%b' "${BF_API_KEYS_JSON:-}")
  BF_KEY=$(echo "$BF_KEYS_DECODED" | jq -r 'to_entries | map(select(.value == "executor" or .value == "admin" or .value == "propose")) | .[0].key // empty' 2>/dev/null)
  if [ -n "$BF_KEY" ]; then
    # Map local types to BF-Signal's allowed enum (lesson | decision | fact).
    # Preserve the original local type as a "type:<original>" tag so it survives the mirror.
    MIRROR_PAYLOAD=$(echo "$ONELINE" | jq -c '{
      node_type: (
        .type as $t |
        if $t == "decision" then "decision"
        elif $t == "lesson" then "lesson"
        elif $t == "feature" or $t == "rationale" then "fact"
        else "lesson"
        end
      ),
      title: .title,
      content: .lesson,
      tags: ((.tags // []) + [.domain, .scope, ("type:" + (.type // "lesson"))] | map(select(. != null)) | unique),
      confidence: "high"
    }')
    HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST \
      https://bf-context-stream.onrender.com/api/memory/nodes \
      -H "Content-Type: application/json" \
      -H "x-bf-api-key: $BF_KEY" \
      -d "$MIRROR_PAYLOAD" \
      --max-time 15)
    if [ "$HTTP_STATUS" = "200" ]; then
      echo "Mirrored to BF-Signal (HTTP 200)"
    else
      echo "WARN: BF-Signal mirror returned HTTP $HTTP_STATUS — local copy saved, no action needed" >&2
    fi
  else
    echo "INFO: no write-capable BF-Signal key in $ENV_FILE — mirror skipped" >&2
  fi
else
  echo "INFO: $ENV_FILE not found — BF-Signal mirror skipped" >&2
fi
set -e
