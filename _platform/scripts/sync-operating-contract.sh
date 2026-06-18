#!/usr/bin/env bash
# Mirrors the canonical orientation file to its operating-contract duplicate.
# Run after editing _platform/foundation/bootstrap-body.md.
# Set up as a git pre-commit hook to enforce it on every commit.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SOURCE="$REPO_ROOT/_platform/foundation/bootstrap-body.md"
MIRROR="$REPO_ROOT/_platform/foundation/operating-contract.md"

if [ ! -f "$SOURCE" ]; then
  echo "❌ Source file missing: $SOURCE"
  exit 1
fi

cp "$SOURCE" "$MIRROR"
echo "✅ Synced bootstrap-body.md → operating-contract.md ($(wc -l < "$SOURCE") lines)"
