#!/bin/bash
# UserPromptSubmit hook — keyword-matched lessons, ONE SENTENCE each.
# Jen's spec 2026-06-10: match the prompt's keywords against lessons-log.jsonl and
# surface only the matches — each shown as its one-line TITLE (the summarized lesson),
# never the full .lesson paragraph. Stays silent when nothing strongly matches.
# Caps: score >= 2 keyword hits, top 3 only. Lean by design.

set -euo pipefail

STDIN_JSON=""
[ ! -t 0 ] && STDIN_JSON=$(cat)
USER_INPUT=$(echo "$STDIN_JSON" | jq -r '.prompt // empty' 2>/dev/null)
[ -z "$USER_INPUT" ] && USER_INPUT="${1:-}"

# Heartbeat: tail -f /tmp/preprompt.log to confirm the hook fires
PREPROMPT_LOG="/tmp/preprompt.log"
echo "[$(date +%H:%M:%S)] fired" >> "$PREPROMPT_LOG"
if [ "$(wc -l < "$PREPROMPT_LOG" 2>/dev/null || echo 0)" -gt 500 ]; then
  tail -n 500 "$PREPROMPT_LOG" > "${PREPROMPT_LOG}.tmp" && mv "${PREPROMPT_LOG}.tmp" "$PREPROMPT_LOG"
fi

# Best-effort stale hook-state cleanup
HOOK_STATE_DIR="${CLAUDE_PROJECT_DIR:-.}/.claude/hook-state"
[ -d "$HOOK_STATE_DIR" ] && find "$HOOK_STATE_DIR" -type f -name "task-completion-turn-*" -mtime +7 -delete 2>/dev/null || true

LOG="${CLAUDE_PROJECT_DIR:-.}/_platform/foundation/lessons/lessons-log.jsonl"
[ -f "$LOG" ] || exit 0

STOPWORDS="the and for with from this that have been were would could should into about your you can will what when where which there their them then they our out get got how its has had not but its all any are was who why one two its yes the use using used new old big small good bad fix make made just like only need want some more most much many less just very still even way ways thing things stuff really maybe might also seems looks look feel feels it is be do go so to no on of in at by or as am pm hi ok ya yes time times day days now today well sure yeah nope none nothing something anything"

KEYWORDS=$(echo "$USER_INPUT" \
  | tr '[:upper:]' '[:lower:]' \
  | tr -c '[:alnum:]' ' ' \
  | tr -s ' ' '\n' \
  | awk 'length($0) >= 3' \
  | { grep -vwFf <(echo "$STOPWORDS" | tr ' ' '\n') || true; } \
  | sort -u)
[ -z "$KEYWORDS" ] && exit 0

# Score each lesson: count distinct keyword hits across the whole record
MATCHES=()
while IFS= read -r line; do
  [ -z "$line" ] && continue
  echo "$line" | jq -e . >/dev/null 2>&1 || continue
  line_lc=$(echo "$line" | tr '[:upper:]' '[:lower:]')
  score=0
  for kw in $KEYWORDS; do
    echo "$line_lc" | grep -qF "$kw" && score=$((score + 1))
  done
  [ "$score" -lt 2 ] && continue   # require >= 2 keyword hits
  date=$(echo "$line" | jq -r '.date // "?"')
  type=$(echo "$line" | jq -r '.type // "lesson"')
  title=$(echo "$line" | jq -r '.title // empty')
  [ -z "$title" ] && continue
  MATCHES+=("$score|$date|$type|$title")
done < "$LOG"

[ ${#MATCHES[@]} -eq 0 ] && exit 0

# Sort by score desc, then date desc; take top 3; print title only (one sentence each)
OUT=$(printf '%s\n' "${MATCHES[@]}" \
  | sort -t'|' -k1,1nr -k2,2r \
  | head -n 3 \
  | awk -F'|' '{print "- ["$2"] ("$3") "$4}')

echo "━━━ RELEVANT LESSONS ━━━"
echo "$OUT"
echo "━━━"
