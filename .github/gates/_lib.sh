#!/usr/bin/env bash
# Shared helpers for ADR-001 CI gates.
# All gates source this. Keeps output format consistent and centralises the
# warn-only-vs-enforcing switch.
#
# WARN-ONLY MODE (default): every gate exits 0 even on findings, so the live
# build is never broken by these scaffolds. Findings are still printed loudly.
# Flip a single gate to enforcing by setting ADR_GATE_ENFORCE=1 in its env
# (see .github/gates/README.md). Global override: ADR_GATES_ENFORCE_ALL=1.

set -uo pipefail

# Resolve repo root (two levels up from .github/gates).
GATE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${GATE_DIR}/../.." && pwd)"
cd "${REPO_ROOT}"

# Directories that are application/agent/workflow code we actually own and check.
# Excludes vendored deps, build output, and template/retired trees noted in ADR.
SCAN_DIRS=(business-os hub _platform)

# Build-artifact / vendored paths excluded from every scan (not owned source).
EXCLUDE_RE='node_modules|/dist/|/build/|/\.next/|/\.netlify/|/\.snapshots/|/out/|\.min\.js|/logs/|/coverage/'

# grep over owned JS source only: no node_modules, no built bundles, no minified.
gate_grep() {
  grep -rEn "$1" --include='*.js' "${SCAN_DIRS[@]}" 2>/dev/null \
    | grep -vE "${EXCLUDE_RE}"
}

# grep over SQL.
gate_grep_sql() {
  grep -rEn "$1" --include='*.sql' "${SCAN_DIRS[@]}" 2>/dev/null \
    | grep -vE "${EXCLUDE_RE}"
}

# Portable replacement for `mapfile`/`readarray` (absent on bash 3.2 / macOS).
# Usage: read_lines VARNAME < <(command)
read_lines() {
  local __var="$1" __line; local -a __arr=()
  while IFS= read -r __line; do
    [ -n "${__line}" ] && __arr+=("${__line}")
  done
  if [ "${#__arr[@]}" -eq 0 ]; then
    eval "${__var}=()"
  else
    eval "${__var}=(\"\${__arr[@]}\")"
  fi
}

_findings=0

_gate_name() { printf '%s' "${GATE_NAME:-adr-gate}"; }

note()    { printf '  - %s\n' "$*"; }
finding() { _findings=$((_findings+1)); printf '  ✗ %s\n' "$*"; }
ok()      { printf '  ✓ %s\n' "$*"; }
todo()    { printf '  · TODO(adr-gate): %s\n' "$*"; }

banner() {
  printf '\n=== GATE: %s ===\n' "$(_gate_name)"
  printf 'ADR clause: %s\n' "${1:-}"
}

# Final verdict. Honours the warn-only switch.
verdict() {
  local enforce=0
  [ "${ADR_GATES_ENFORCE_ALL:-0}" = "1" ] && enforce=1
  [ "${ADR_GATE_ENFORCE:-0}" = "1" ] && enforce=1

  echo
  if [ "${_findings}" -eq 0 ]; then
    printf 'RESULT: %s — PASS (0 findings)\n' "$(_gate_name)"
    return 0
  fi

  if [ "${enforce}" = "1" ]; then
    printf 'RESULT: %s — FAIL (%d findings) [ENFORCING]\n' "$(_gate_name)" "${_findings}"
    return 1
  fi
  printf 'RESULT: %s — WARN (%d findings) [warn-only; exit 0]\n' "$(_gate_name)" "${_findings}"
  return 0
}
