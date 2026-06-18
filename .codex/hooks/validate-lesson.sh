#!/bin/bash
# Validates a lesson before it's appended to lessons-log.jsonl
# Usage: ./validate-lesson.sh '<json string>'
# Exits 0 with "OK" if valid, exits 1 with "REJECT: <reason>" if not

set -euo pipefail
INPUT="${1:-}"

# 1. Must parse as JSON
if ! echo "$INPUT" | jq -e . >/dev/null 2>&1; then
  echo "REJECT: not valid JSON" >&2
  exit 1
fi

# 2. Required fields must exist
for field in date scope domain tools tags title lesson; do
  if ! echo "$INPUT" | jq -e "has(\"$field\")" >/dev/null; then
    echo "REJECT: missing required field '$field'" >&2
    exit 1
  fi

  # For non-array, non-nullable fields, also check non-empty
  if [ "$field" != "tools" ] && [ "$field" != "tags" ] && [ "$field" != "client" ]; then
    value=$(echo "$INPUT" | jq -r ".$field // empty")
    if [ -z "$value" ] || [ "$value" = "null" ]; then
      echo "REJECT: field '$field' is empty or null" >&2
      exit 1
    fi
  fi
done

# 3. Scope must be specific or general
scope=$(echo "$INPUT" | jq -r '.scope')
if [ "$scope" != "specific" ] && [ "$scope" != "general" ]; then
  echo "REJECT: scope must be 'specific' or 'general', got '$scope'" >&2
  exit 1
fi

# 4. Date must be ISO format (YYYY-MM-DD)
date=$(echo "$INPUT" | jq -r '.date')
if ! echo "$date" | grep -qE '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'; then
  echo "REJECT: date must be YYYY-MM-DD, got '$date'" >&2
  exit 1
fi

# 5. type must be one of decision/feature/rationale/lesson (default: lesson if absent)
entry_type=$(echo "$INPUT" | jq -r '.type // "lesson"')
case "$entry_type" in
  decision|feature|rationale|lesson) ;;
  *)
    echo "REJECT: type must be decision/feature/rationale/lesson, got '$entry_type'" >&2
    exit 1
    ;;
esac

# 6. tools and tags must be arrays (empty allowed)
for field in tools tags; do
  type=$(echo "$INPUT" | jq -r ".$field | type")
  if [ "$type" != "array" ]; then
    echo "REJECT: field '$field' must be an array, got $type" >&2
    exit 1
  fi
done

echo "OK"
exit 0
