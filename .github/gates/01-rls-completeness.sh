#!/usr/bin/env bash
# ADR-001 GATE 1 — row-level-security completeness.
#
# Enforces ADR-001 § Data Boundaries (Target):
#   "single Neon Postgres, forced row-level security as the permanent model ...
#    a boot self-test that halts on a bypass-capable role"
# and § Definition of Done:
#   "Every owned table has a tenant key and forced row-level security".
#
# What this static check does (source-only):
#   For every CREATE TABLE in tracked .sql under owned dirs, require EITHER
#     (a) the table is covered by FORCE ROW LEVEL SECURITY (direct ALTER, or via a
#         DO/FOREACH owned_tables ARRAY in a migration that applies FORCE), OR
#     (b) the table is on the documented RLS_EXEMPT allowlist below (platform-shared
#         or explicitly deferred — each with a reason).
#   A newly-created owned table that is neither FORCE-RLS'd nor allowlisted is a FINDING.
#   This is what makes the gate catch a regression: a future untenanted table fails the gate.
#
# Live Neon introspection (pg_class.relforcerowsecurity across all tables + a cross-tenant
# negative test) is the AUTHORITATIVE runtime check — see the boot self-tests in
# _platform/bf-signal/db/client.js and _platform/mcp-server/index.js. This static gate is
# the build-time backstop.

source "$(dirname "${BASH_SOURCE[0]}")/_lib.sh"
GATE_NAME="row-level-security-completeness"
banner "ADR-001 § Data Boundaries + § Definition of Done"

# Owned tables intentionally OUTSIDE the tenant-RLS model. Each MUST have a documented reason.
#   bfcs.* — platform-shared operational tables (directives/versions, executions, sessions,
#            session_wraps, rag_chunks, bridge_messages): single tenant-zero scope by design,
#            no per-tenant rows. (See ADR § Memory Boundaries — platform-shared.)
#   workspaces — the tenant registry itself; not tenant-scoped.
#   documents / document_handoffs / document_event_deliveries — proposals client-PII; exempt
#            ONLY while branded+Flow is the sole (tenant-zero) tenant. RLS + a tenant key are
#            REQUIRED before the second client tenant (ADR; founder-confirmed 2026-06-14).
RLS_EXEMPT=" directives directive_versions executions sessions session_wraps rag_chunks bridge_messages workspaces documents document_handoffs document_event_deliveries "

# ---- CREATE TABLE set (schema-prefix stripped, deduped) -----------------------------------
read_lines created < <(gate_grep_sql 'CREATE TABLE' \
  | sed -E 's/.*CREATE TABLE (IF NOT EXISTS )?//I' \
  | sed -E 's/[ (].*//' \
  | sed -E 's/^[a-zA-Z0-9_]+\.//' \
  | tr -d '"' | sort -u | grep -vE '^\s*$')

if [ "${#created[@]}" -eq 0 ]; then
  note "no CREATE TABLE statements found in tracked .sql under: ${SCAN_DIRS[*]}"
  todo "no owned-table DDL located statically — the runtime boot self-test is authoritative"
  verdict; exit $?
fi
note "owned tables discovered in DDL: ${#created[@]}"

# ---- Build the FORCE / ENABLE coverage sets ----------------------------------------------
# (a) direct: `ALTER TABLE [schema.]<t> FORCE ROW LEVEL SECURITY`
# (b) loop:   <t> quoted inside an owned_tables ARRAY in a .sql file that applies FORCE/ENABLE
collect_loop_tables() {  # $1 = keyword (FORCE|ENABLE)
  local kw="$1" f acc=""
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    acc="${acc} $(sed -n '/owned_tables[^=]*=.*ARRAY\[/,/\]/p' "$f" | grep -oE "'[a-z_]+'" | tr -d "'" | tr '\n' ' ')"
  done < <(grep -rlE "${kw} ROW LEVEL SECURITY" "${SCAN_DIRS[@]}" --include='*.sql' 2>/dev/null | grep -vE "${EXCLUDE_RE}")
  printf '%s' "${acc}"
}

forced_direct="$(gate_grep_sql 'ALTER TABLE .*FORCE ROW LEVEL SECURITY' \
  | sed -E "s/.*ALTER TABLE //I; s/ .*//; s/^[a-zA-Z0-9_]+\.//" | tr -d "\"'" | tr '\n' ' ')"
forced_set=" $(printf '%s %s' "${forced_direct}" "$(collect_loop_tables FORCE)" | tr ' ' '\n' | sort -u | tr '\n' ' ') "
enabled_set=" $(printf '%s' "$(collect_loop_tables ENABLE)" | tr ' ' '\n' | sort -u | tr '\n' ' ') "

in_set() { printf '%s' "$2" | grep -qE "(^| )$1( |$)"; }

# ---- Verdict per table --------------------------------------------------------------------
for t in "${created[@]}"; do
  if in_set "${t}" "${forced_set}"; then
    ok "${t}: FORCE RLS covered"
  elif in_set "${t}" "${RLS_EXEMPT}"; then
    note "${t}: acknowledged non-RLS (documented allowlist — platform-shared or deferred)"
  elif in_set "${t}" "${enabled_set}"; then
    finding "${t}: RLS ENABLEd but never FORCEd (owner role still bypasses — ADR requires FORCE)"
  else
    finding "${t}: owned table is neither FORCE-RLS'd nor on the documented non-RLS allowlist"
  fi
done

todo "before client #2: remove documents/document_handoffs/document_event_deliveries from RLS_EXEMPT and add a tenant key + FORCE RLS (founder-confirmed deferral)"
verdict; exit $?
