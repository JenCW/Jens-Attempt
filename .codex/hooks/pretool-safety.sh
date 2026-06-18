#!/bin/bash
# PreToolUse safety rails. Blocks irreversible/dangerous actions before they run.
# Reads tool call JSON from stdin. Outputs JSON decision OR exits 0 to allow.
#
# Block rules:
#  Bash:
#    - rm -rf on $HOME, /, or no-arg
#    - git push --force / -f / --force-with-lease (force push always)
#    - git config (touches user config)
#    - git add -A / git add .  (Rule 03)
#    - chmod 777
#    - redirecting to .env*       (>  .env  or  >>  .env)
#    - curl|wget piped to bash    (untrusted exec)
#  Edit/Write/MultiEdit/NotebookEdit:
#    - file_path matches .env, .env.* , *.key, id_rsa*, .git/config, secrets dirs

set -euo pipefail

INPUT_JSON=""
if [ ! -t 0 ]; then
  INPUT_JSON=$(cat)
fi

TOOL_NAME=$(echo "$INPUT_JSON" | jq -r '.tool_name // empty' 2>/dev/null || echo "")

block() {
  local reason="$1"
  jq -nc --arg reason "$reason" '{decision:"block", reason:$reason}'
  exit 0
}

case "$TOOL_NAME" in
  Bash)
    CMD=$(echo "$INPUT_JSON" | jq -r '.tool_input.command // empty' 2>/dev/null || echo "")
    [ -z "$CMD" ] && exit 0

    # rm -rf on dangerous targets
    if echo "$CMD" | grep -qE '\brm[[:space:]]+(-[a-zA-Z]*r[a-zA-Z]*f|-[a-zA-Z]*f[a-zA-Z]*r)([[:space:]]+(/|/[a-z]|\$HOME|~|\.)([[:space:]]|$))'; then
      block "rm -rf on home/root path. Refusing. Be specific: rm -rf /tmp/foo, not / or \$HOME."
    fi

    # git push force
    if echo "$CMD" | grep -qE '\bgit[[:space:]]+push\b.*(--force\b|--force-with-lease\b|[[:space:]]-f([[:space:]]|$))'; then
      block "git push --force blocked by safety hook. Force push rewrites shared history. Ask Jen explicitly if absolutely needed."
    fi

    # git config edits
    if echo "$CMD" | grep -qE '\bgit[[:space:]]+config\b'; then
      block "git config blocked. Rule 03: never update git config."
    fi

    # git add -A / git add .
    if echo "$CMD" | grep -qE '\bgit[[:space:]]+add[[:space:]]+(-A|\.)([[:space:]]|$)'; then
      block "git add -A and git add . blocked. Rule 03: list paths explicitly to avoid staging secrets/cruft."
    fi

    # chmod 777
    if echo "$CMD" | grep -qE '\bchmod[[:space:]]+0?777\b'; then
      block "chmod 777 blocked. Use a tighter mode (e.g. 755 for dirs, 644 for files, 700 for keys)."
    fi

    # redirect to .env*
    if echo "$CMD" | grep -qE '>>?[[:space:]]*[^[:space:]]*\.env(\b|\.[a-zA-Z0-9_-]+)'; then
      block ".env files are managed in Render env group BrandedFlow_Environment_Group. Never write to .env from code or shell."
    fi

    # curl|bash, wget|bash, similar piped exec
    if echo "$CMD" | grep -qE '(curl|wget)[^|]*\|[[:space:]]*(bash|sh|zsh)\b'; then
      block "Piping curl/wget into a shell blocked. Inspect the script first, then run it deliberately."
    fi
    ;;

  Edit|Write|MultiEdit|NotebookEdit)
    FILE_PATH=$(echo "$INPUT_JSON" | jq -r '.tool_input.file_path // .tool_input.notebook_path // empty' 2>/dev/null || echo "")
    [ -z "$FILE_PATH" ] && exit 0

    case "$FILE_PATH" in
      *.env|*.env.*|*/.env|*/.env.*)
        block ".env files are read-only from Claude's side. Credentials live in Render env group BrandedFlow_Environment_Group."
        ;;
      *.key|*id_rsa*|*.pem)
        block "Key files are read-only from Claude's side. Refusing to write/edit credentials."
        ;;
      */.git/config|*/.git/hooks/*)
        : # .git/hooks edits are intentional setup work; .git/config is blocked below
        if echo "$FILE_PATH" | grep -qE '/\.git/config$'; then
          block ".git/config blocked. Rule 03: never update git config."
        fi
        ;;
      */secrets/*|*/credentials/*)
        block "Secrets/credentials directories are read-only from Claude's side."
        ;;
    esac
    ;;
esac

exit 0
