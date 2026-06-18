#!/usr/bin/env bash
# Deletes Playwright MCP logs older than 3 days.
# Run periodically to prevent .playwright-mcp/ from bloating the repo.
#
# Manual: ./_platform/scripts/clean-playwright-logs.sh
# Cron suggestion (daily at 3am): 0 3 * * * cd /path/to/brandedflow-v2 && ./_platform/scripts/clean-playwright-logs.sh

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
LOG_DIR="$REPO_ROOT/.playwright-mcp"

if [ ! -d "$LOG_DIR" ]; then
  echo "No .playwright-mcp/ folder — nothing to clean."
  exit 0
fi

# Count before
before=$(find "$LOG_DIR" -type f 2>/dev/null | wc -l | tr -d ' ')
size_before=$(du -sh "$LOG_DIR" 2>/dev/null | awk '{print $1}')

# Delete files older than 3 days
find "$LOG_DIR" -type f -mtime +3 -delete 2>/dev/null

# Count after
after=$(find "$LOG_DIR" -type f 2>/dev/null | wc -l | tr -d ' ')
size_after=$(du -sh "$LOG_DIR" 2>/dev/null | awk '{print $1}')
deleted=$((before - after))

echo "✅ Playwright log cleanup: deleted $deleted files. Before: $before ($size_before) → After: $after ($size_after)"
