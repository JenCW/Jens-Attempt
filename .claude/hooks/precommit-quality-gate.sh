#!/bin/bash
# PreToolUse — blocks `git commit` until the precommit-quality chain has run.
#
# Required chain BEFORE any commit fires (in this order, in the same turn):
#   1. superpowers:verification-before-completion skill — run + address concerns
#   2. code-simplifier agent — run + apply changes
#   3. lint + refactor scan — run on touched packages, apply fixes
#
# Each step writes a marker file under .claude/hook-state/precommit/.
# When all 3 markers exist AND are <30min old, the hook allows the commit
# and clears the markers (one-shot). Stale markers (>30min) are ignored —
# the chain has to run again.

set -euo pipefail

INPUT_JSON=""
if [ ! -t 0 ]; then
  INPUT_JSON=$(cat)
fi

TOOL_NAME=$(printf '%s' "$INPUT_JSON" | jq -r '.tool_name // ""' 2>/dev/null || echo "")
[ "$TOOL_NAME" = "Bash" ] || exit 0

CMD=$(printf '%s' "$INPUT_JSON" | jq -r '.tool_input.command // ""' 2>/dev/null || echo "")
# Match `git commit` only at command-start or after a shell separator (; && || | () )
# so quoted strings like `echo "ran git commit"` don't false-positive.
if ! printf '%s' "$CMD" | grep -qE '(^[[:space:]]*|[;&|(][[:space:]]*)git[[:space:]]+commit([[:space:]]|$)'; then
  exit 0
fi

PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(pwd)}"

# Docs-only bypass — skip the gate when every staged path is prose / config.
# The verify+simplify+lint chain targets code; running a code-simplifier agent
# on a markdown spec is wasted cycles. Match: *.md, *.mdx, *.txt, .gitignore,
# LICENSE, CHANGELOG*, anything under docs/.
STAGED=$(cd "$PROJECT_DIR" 2>/dev/null && git diff --cached --name-only 2>/dev/null || true)
if [ -n "$STAGED" ]; then
  DOCS_ONLY=1
  while IFS= read -r f; do
    [ -z "$f" ] && continue
    case "$f" in
      *.md|*.mdx|*.txt|.gitignore|LICENSE|CHANGELOG*|docs/*) ;;
      *) DOCS_ONLY=0; break ;;
    esac
  done <<< "$STAGED"
  if [ "$DOCS_ONLY" = "1" ]; then
    exit 0
  fi
fi

STATE_DIR="$PROJECT_DIR/.claude/hook-state/precommit"
mkdir -p "$STATE_DIR"

MAX_AGE_SEC=1800
NOW=$(date +%s)

check_marker() {
  local name="$1"
  local f="$STATE_DIR/$name"
  [ -f "$f" ] || return 1
  local mtime
  mtime=$(stat -f %m "$f" 2>/dev/null || stat -c %Y "$f" 2>/dev/null || echo 0)
  [ $((NOW - mtime)) -le "$MAX_AGE_SEC" ] || return 1
  return 0
}

MISSING=()
check_marker verification || MISSING+=("verification")
check_marker simplify     || MISSING+=("simplify")
check_marker lint         || MISSING+=("lint")

if [ ${#MISSING[@]} -eq 0 ]; then
  # Do NOT clear markers here — let .git/hooks/pre-commit be the single clearer.
  # Otherwise Claude's hook + git's hook fight: Claude clears, git sees empty, blocks.
  exit 0
fi

REASON=$(cat <<EOF
PRECOMMIT QUALITY GATE — commit blocked.

Missing markers: ${MISSING[*]}

Required chain BEFORE this commit can run (in this order, this turn):

1. Invoke skill superpowers:verification-before-completion via the Skill tool. Run the verification commands it specifies (tests, type-checks, curls — whatever applies to the diff). Address any concerns it surfaces.
   Then: touch '$STATE_DIR/verification'

2. Invoke the code-simplifier agent via the Agent tool (subagent_type=code-simplifier) on the changed files. Apply the simplifications it returns.
   Then: touch '$STATE_DIR/simplify'

3. Scan the touched directories for lint + refactor signals. For any package.json in a touched dir with a 'lint' or 'typecheck' script, cd in and run it. Surface findings and apply fixes. If no lint/typecheck script exists for a touched dir, note that explicitly.
   Then: touch '$STATE_DIR/lint'

After all 3 markers exist, retry the git commit — the hook will allow it and clear the markers automatically.

Markers expire after 30 minutes. If stale, redo the chain from step 1.
EOF
)

jq -n --arg reason "$REASON" \
  '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:$reason},systemMessage:$reason}'
exit 0
