#!/bin/bash
# UserPromptSubmit — context anchor banner.
# Prints which repo + branch + session topic at the top of each prompt so Jen
# can identify which agent window she is reading at a glance. ADHD accommodation.

set -euo pipefail

PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(pwd)}"
REPO_NAME=$(basename "$PROJECT_DIR")
BRANCH=$(cd "$PROJECT_DIR" 2>/dev/null && git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "no-branch")

TOPIC="(no topic)"
TOPIC_FILE="$PROJECT_DIR/.session-topic.txt"
if [ -f "$TOPIC_FILE" ]; then
  raw=$(head -1 "$TOPIC_FILE" | tr -d '\r' | tr -d '\n')
  if [ -n "$raw" ]; then
    if [ ${#raw} -gt 60 ]; then
      TOPIC="${raw:0:57}..."
    else
      TOPIC="$raw"
    fi
  fi
fi

# Cyan divider, repo · branch · topic on the middle line
printf '\n\033[38;5;30m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n'
printf '  %s · %s · %s\n' "$REPO_NAME" "$BRANCH" "$TOPIC"
printf '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\033[0m\n'
