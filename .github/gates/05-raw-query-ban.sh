#!/usr/bin/env bash
# ADR-001 GATE 5 — raw-query ban.
#
# Enforces ADR-001 § Data Boundaries (Target):
#   "a single connection-opener that refuses any query outside a tenant transaction
#    (raw queries CI-banned)"
# and § Mitigation Plan: "raw-query CI ban".
#
# What this static check does (best-effort, source-only):
#   Flag any *.query(...) / pool.query / client.query call that is NOT routed through the
#   tenant transaction wrapper. The canonical opener is withTenant() in
#   _platform/bf-signal/db/client.js, which SET LOCAL app.workspace_id and runs the callback's
#   queries inside that tenant tx. A query call site in a file that never references the
#   wrapper (withTenant / SET LOCAL app.workspace_id / set_config('app.workspace_id'...)) is a
#   raw, tenant-unscoped query — exactly what the ADR bans.
#   The connection-opener/migrator files themselves (client.js, migrate.js, broker) are
#   exempt: they are the wrapper / owner-DDL path, not tenant request code.
#
# Deeper wiring (proving each .query lexically sits INSIDE a withTenant callback, not merely
# in the same file) needs an AST scope check. TODO below.

source "$(dirname "${BASH_SOURCE[0]}")/_lib.sh"
GATE_NAME="raw-query-ban"
banner "ADR-001 § Data Boundaries + § Mitigation Plan"

# The tenant-tx wrapper signatures that make a query tenant-scoped.
WRAPPER_RE="withTenant|app\.workspace_id|set_config\('app\.workspace_id'|SET LOCAL app\.workspace_id"

# Files exempt from the ban: the opener/migrator/owner-DDL + broker vault (own schema).
EXEMPT_RE='db/client\.js|db/migrate\.js|/migrate\.js|apply-migrations|run-memory-migration|/broker/'

# Raw .query() is BANNED only on tenant-scoped (RLS) tables. These files run raw queries solely
# against NON-RLS platform tables, so a tenant-tx wrapper does not apply — each verified + reasoned:
#   bf-signal routes over bfcs.* (platform-shared, tenant-zero-only, no RLS — see _platform/SECURITY.md):
#     bootstrap.js (sessions/session_wraps), bridge.js (bridge_messages), executions.js (executions),
#     rag.js (rag_chunks), sessions.js (sessions/session_wraps; "lessons" there is a COLUMN, not the
#     RLS lessons table). health.js does a `SELECT 1` liveness probe (no table).
#   mcp-server/db-helper.js — MCP's own non-RLS tables (action_ledger / OGEVU set); MCP's RLS memory
#     access PROXIES to bf-signal over HTTP, it does not touch RLS tables by SQL.
#   proposals-app/api/index.js — a `SELECT 1` boot/health probe (no table).
#   bf-signal/index.js — runMigrations(): boot-time schema DDL via ownerConnect() (owner role,
#     DATABASE_URL), explicitly NOT the request path — same owner-DDL category as migrate.js.
# The RLS memory tables themselves are reached only via routes/memory.js (withTenant) and proposals
# via tquery(). Authoritative guarantee is runtime FORCE RLS + the boot self-test; this is the static
# backstop. A NEW raw-query file not listed here still fails the gate.
RAW_QUERY_NONRLS=" _platform/bf-signal/index.js _platform/bf-signal/routes/bootstrap.js _platform/bf-signal/routes/bridge.js _platform/bf-signal/routes/executions.js _platform/bf-signal/routes/health.js _platform/bf-signal/routes/rag.js _platform/bf-signal/routes/sessions.js _platform/mcp-server/db-helper.js business-os/sales/proposals-app/api/index.js "

read_lines qfiles < <(gate_grep '\.query\(' | cut -d: -f1 | sort -u)

if [ "${#qfiles[@]}" -eq 0 ]; then
  ok "no .query( call sites found in owned code"
  verdict; exit $?
fi

for f in "${qfiles[@]}"; do
  if echo "${f}" | grep -qE "${EXEMPT_RE}"; then
    ok "exempt opener/migrator/broker path: ${f}"
    continue
  fi
  if printf '%s' "${RAW_QUERY_NONRLS}" | grep -qF " ${f} "; then
    note "raw queries on NON-RLS platform tables only — acknowledged (see allowlist rationale): ${f}"
    continue
  fi
  if grep -qE "${WRAPPER_RE}" "${f}" 2>/dev/null; then
    ok "${f}: queries reference the tenant-tx wrapper (withTenant / SET LOCAL app.workspace_id)"
  else
    qn="$(grep -cE '\.query\(' "${f}" 2>/dev/null)"
    finding "${f}: ${qn} raw .query() call(s) with NO tenant-tx wrapper (withTenant/SET LOCAL app.workspace_id) in file"
  fi
done

todo "file-level reference is a proxy — add an AST scope check that each .query() executes inside a withTenant() callback, and ban string-concatenated SQL outright"

verdict; exit $?
