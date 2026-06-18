#!/bin/bash
# PreToolUse — Rule 11 enforcement.
#
# Blocks Write/Edit/MultiEdit/NotebookEdit on department + workspace +
# platform paths until Claude has declared its routing decision out loud
# ("Routing to X" OR "No executor exists — building inline") for the
# specific dept/workspace.
#
# Protected paths:
#   business-os/<dept>/          → marker name = business-os__<dept>
#   client-delivery/factory/workspaces/<ws>/
#                                → marker name = factory__<ws>
#   _platform/                   → marker name = _platform
#
# To unblock a path, Claude touches the corresponding marker file in
# .claude/hook-state/executor-scan/ AFTER announcing the routing decision.
# Markers expire after 30 min so the scan must be redone if context goes cold.

set -euo pipefail

INPUT_JSON=""
if [ ! -t 0 ]; then
  INPUT_JSON=$(cat)
fi

TOOL_NAME=$(printf '%s' "$INPUT_JSON" | jq -r '.tool_name // ""' 2>/dev/null || echo "")
case "$TOOL_NAME" in
  Write|Edit|MultiEdit|NotebookEdit) ;;
  *) exit 0 ;;
esac

FILE_PATH=$(printf '%s' "$INPUT_JSON" | jq -r '.tool_input.file_path // .tool_input.notebook_path // ""' 2>/dev/null || echo "")
[ -z "$FILE_PATH" ] && exit 0

PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(pwd)}"

# Determine marker name for this path.
MARKER_NAME=""
DEPT_LABEL=""

if echo "$FILE_PATH" | grep -qE '/business-os/[^/]+/'; then
  DEPT=$(echo "$FILE_PATH" | sed -nE 's|.*/business-os/([^/]+)/.*|\1|p')
  MARKER_NAME="business-os__${DEPT}"
  DEPT_LABEL="business-os/${DEPT}"
elif echo "$FILE_PATH" | grep -qE '/client-delivery/factory/workspaces/[^/]+/'; then
  WS=$(echo "$FILE_PATH" | sed -nE 's|.*/client-delivery/factory/workspaces/([^/]+)/.*|\1|p')
  MARKER_NAME="factory__${WS}"
  DEPT_LABEL="client-delivery/factory/workspaces/${WS}"
elif echo "$FILE_PATH" | grep -qE '/_platform/'; then
  MARKER_NAME="_platform"
  DEPT_LABEL="_platform"
fi

# Path not under governance — allow.
[ -z "$MARKER_NAME" ] && exit 0

# Skip pure docs/JSON in those folders — orchestrator rule targets code execution,
# not editing context.md, status.json, README, lessons-log, etc.
case "$FILE_PATH" in
  *.md|*.mdx|*.txt) exit 0 ;;
  */CONTEXT.md|*/README.md|*/CHANGELOG*|*/LICENSE) exit 0 ;;
  */outputs/*.json|*/data/*.json) exit 0 ;;
  */lessons-log.jsonl|*/sessions-log.jsonl) exit 0 ;;
esac

STATE_DIR="$PROJECT_DIR/.claude/hook-state/executor-scan"
mkdir -p "$STATE_DIR"

MAX_AGE_SEC=1800
NOW=$(date +%s)
MARKER_FILE="$STATE_DIR/$MARKER_NAME"

if [ -f "$MARKER_FILE" ]; then
  mtime=$(stat -f %m "$MARKER_FILE" 2>/dev/null || stat -c %Y "$MARKER_FILE" 2>/dev/null || echo 0)
  if [ $((NOW - mtime)) -le "$MAX_AGE_SEC" ]; then
    exit 0
  fi
fi

# Build dept-specific hint of where the executors live.
case "$MARKER_NAME" in
  business-os__sales)
    HINT="Deployed agent: sales-agent-api at https://sales-agent-api-usdl.onrender.com. Department script: business-os/sales/run.js. Daily cron: 7am PT."
    ;;
  business-os__marketing)
    HINT="Deployed agent: marketing-agent-api at https://marketing-agent-api.onrender.com. Department scripts: business-os/marketing/run.js + run-daily.js. Daily cron: 6am PT."
    ;;
  business-os__finance)
    HINT="Department script: business-os/finance/run.js (daily Stripe pull). MCPs touching Stripe live in _platform/mcps/."
    ;;
  business-os__operations)
    HINT="Department script: business-os/operations/run.js (service health every 4h). Render API + n8n at n8n-automation-r6iy.onrender.com."
    ;;
  business-os__administration)
    HINT="Department script: business-os/administration/run.js. Inbox MCP: _platform/mcps/fetch-and-triage-outlook-inbox.js."
    ;;
  factory__*)
    WS=${MARKER_NAME#factory__}
    HINT="Workspace ${WS} should have its own skill + directive + executor + validator + self-anneal step. Check client-delivery/factory/workspaces/${WS}/ for what exists before editing code there."
    ;;
  _platform)
    HINT="29 MCPs at _platform/mcps/. MCP server at _platform/mcp-server/ → brandedflow.onrender.com. BF-Signal at _platform/bf-signal/ → bf-context-stream.onrender.com. n8n workflows at _platform/n8n/."
    ;;
  *)
    HINT="Check for an existing MCP, n8n workflow, agent API endpoint, or script before writing inline code."
    ;;
esac

REASON=$(cat <<EOF
ORCHESTRATOR GATE (Rule 11) — Edit blocked on ${DEPT_LABEL}.

Target file: ${FILE_PATH}

You are about to edit code inside a folder that has (or should have)
its own autonomous executor. Per Rule 11
(CLAUDE.md § How to behave, rule 7), inline execution is
the last resort, not the first.

Run the executor scan FIRST:

1. Does an MCP at _platform/mcps/ already do this?
2. Does an n8n workflow at _platform/n8n/ already do this?
3. Does an agent API endpoint do this?
4. Does an existing script in this folder do this?
5. Does an existing slash command do this?

Folder-specific hint:
${HINT}

Then announce your decision in chat:

  • "Routing to <name of executor>" — and call the executor instead
    of writing inline.
  • "No executor exists — building inline" — and only then write.

Once announced, unblock this folder for 30 minutes:

  touch '$MARKER_FILE'

Then retry the edit.

WHY: every time inline execution replaces the agent doing its own
work, the agent loses a chance to learn, compound, and get smarter.
Jen built the executors so the system grows without her in the loop.
EOF
)

jq -n --arg reason "$REASON" \
  '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:$reason},systemMessage:$reason}'
exit 0
