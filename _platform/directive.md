# Directive — _platform / Phases 1-3: Secure, Broker, Forced RLS

## Phase 3b — MCP app_runtime cutover (ADR-001 Phase 3) — active 2026-06-11

**Objective:** remove the runtime bypass — MCP's runtime DB role becomes `app_runtime` (NOBYPASSRLS), so MCP can never bypass RLS; FORCE the bf-signal RLS tables once no live owner-path remains.

**Findings (verified):** MCP's live memory path PROXIES to bf-signal (`memory-tools.js` → `/api/memory/*`); the direct-SQL `memory-routes.js` is DEAD (unmounted). MCP's only direct DB tables are its own OGEVU set (directives, tasks, acks, task_logs, failures, anneal_tasks) + `action_ledger` — none RLS'd; `app_runtime` has full CRUD + sequence USAGE on all (verified). No live service runs owner-SQL against the 10 RLS tables.

**Done:**
- **FORCE applied** to the 10 bf-signal RLS tables (2026-06-11) — safe because no live owner-path touches them; isolation re-verified (tenant-zero=240, fake=0) and live app intact.
- MCP `initDatabase()`: schema DDL runs as owner; runtime pool = `APP_RUNTIME_DATABASE_URL`; boot self-test refuses to start under a bypass role (start() exits(1) → Render keeps old instance, no outage). Fixed the stray NUL byte in `index.js` (regex `[\r\n\t\x00-\x1f]` was literal control bytes → now escaped; behavior identical, file is text again).

**Out of scope / follow-ups:** dead `memory-routes.js` + `run-memory-migration.js` + `migrate.js` (owner raw-SQL landmines — remove); hub/sales/proposals app_runtime cutover; bfcs tables need a workspace key; fieldflow reconcile; weak BF-Signal API keys (guessable words — rotate).

---

## Phase 3a — Forced Row-Level Security, bf-signal slice (ADR-001 Phase 3) — active 2026-06-11

**Source of truth:** docs/architecture/ADR-001 (Accepted), Phase 3. **Owner:** Jen. **Interim agent:** Claude.

**Objective:** make tenant isolation structural — DB-level forced row-level security on the bf-signal–owned memory tables, enforced by a non-bypass runtime role with per-request tenant context. Prove the full pattern on one service before rolling to MCP/hub/proposals.

**Decisions (founder-approved 2026-06-11):**
- Canonical tenant key = `workspace_id` (live data + 14 public tables already use it; tenant-zero = `0d16948a-…`). fieldflow `builder_id`/`client_id` reconcile later as a named step.
- Thin slice first: bf-signal only. n8n control-plane off-DB and the fieldflow reconcile are separate named steps.

**Scope (exact):**
1. bf-signal request path connects as `app_runtime` (NOBYPASSRLS); migrations/DDL run as the owner/migrator. Boot self-test halts the process if the request role can bypass RLS.
2. `withTenant(workspace_id, fn)` opens a transaction and `SET LOCAL app.workspace_id` (parameterized). Every owned-table query runs inside it.
3. `workspace_id` derived SERVER-SIDE (tenant-zero today) — bf-signal stops trusting caller-supplied `workspace_id` (closes the ADR leak).
4. `tenant_isolation` policy + RLS **ENABLE** on the 10 `uuid` `workspace_id` tables bf-signal owns (memory_nodes, events, memory_tasks, memory_todos, docs, lessons, plans, projects, diagrams, session_transcripts). Policy fail-closed: unset/empty GUC → zero rows (`NULLIF(current_setting('app.workspace_id',true),'')::uuid`). `action_ledger` excluded (text-typed, MCP-owned, not touched by bf-signal).
5. Staged: ENABLE+policy → verify live (reads/writes + cross-tenant negative test as app_runtime). **FORCE is DEFERRED** to the MCP-cutover slice — FORCE binds the owner too, and MCP still connects as neondb_owner and touches some of these tables without tenant context; forcing now would break MCP. ENABLE enforces on app_runtime (bf-signal) while leaving owner-path MCP working.

**Out of scope (later named steps):** the FORCE step (waits on MCP cutover); MCP/hub/proposals app_runtime cutover; bfcs tables (need a workspace key added); fieldflow `builder_id`/`client_id` reconcile; n8n control-plane move off the client DB; the universal connection-opener (runtime consolidation).

**Rules:** same as Phases 1-2. Fail closed. No live migration or deploy without Jen's explicit go. Rollback = pool back to owner URL + DISABLE/DROP POLICY + redeploy prior.

---

## Phase 2 — Credential Broker (ADR-001 Phase 2) — active 2026-06-11

**Objective:** vendor credentials leave MCP's environment entirely; a broker on its own trust boundary holds them encrypted and issues them per-automation, per-tenant, logged.

**Scope:**
1. New service `bf-broker` (`_platform/broker/`, own Render service, free tier): encrypted vault (AES-256-GCM, master key ONLY in the broker's service-level env — never the shared env group), `POST /creds/issue` authenticated by a broker-MCP shared secret, per-automation vendor manifest enforced server-side, every issuance logged to a `broker.issuance_log` table.
2. New Postgres schema `broker` owned by a new `broker_svc` role; `app_runtime` and `neondb_owner` services get no grants. Vault rows: vendor, tenant ('tenant-zero' default), encrypted payload.
3. MCP `/run` + Retell webhook path: fetch creds from broker per the invoked automation's manifest; pass via `context.creds`; automations refactored from `process.env.X` to `context.creds.X` for vendor secrets (config vars stay env).
4. After verification: vendor secret keys removed from MCP's reachable env (detach from shared group; re-add only non-secret config + DB + broker token at service level).
5. Egress network allowlist: NOT available on Render — documented gap, in-process fetch allowlist deferred to the runtime consolidation phase.

**Out of scope:** sales/marketing agent APIs keep their direct vendor keys until they consolidate onto the runtime (ADR Phase 7); n8n keeps its 7 active-flow creds until flows move behind the broker.

**Rules:** same as Phase 1, plus: lead intake (dual-write), SMS, email, and Retell webhook paths must verify green (dryRun + live where safe) before MCP loses its vendor keys. Rollback = re-attach env group.

---

# Phase 1 (closed 2026-06-11): Secure the Live System

**Source of truth:** docs/architecture/ADR-001 (Accepted 2026-06-10), Phase 1.
**Status:** active. **Owner:** Jen. **Interim agent:** Claude (no executor exists for _platform yet).

## Objective

Close every live unauthenticated mutating endpoint and the unauthenticated BF-Signal reads. Code-level only; nothing deploys without Jen's explicit go.

## Scope (exact)

1. Hub API: require the existing write key on every route except `GET /health`; Hub frontend sends the key.
2. BF-Signal: `requireRole` on `/bootstrap`, `/session/wrap`, and all `/sessions*` reads; `/health` stays open (warmup pings). Update `/prime` command to send the key.
3. sales-agent-api + marketing-agent-api: new `x-api-key` middleware (fail closed), exempting `/health` and OAuth `/auth/*` redirect routes; update in-repo callers (run.js, run-daily.js, dashboards) to send keys. Fix the broken notify-jen MCP call. Close the go-live header bypass.
4. MCP server: remove the unused public `POST /lead` (zero in-repo callers).

## Out of scope (needs Jen, listed in the deploy checklist)

- Neon non-owner role + closing public DB connections (live infra).
- Pulling raw keys out of the live n8n instance; adding auth headers to live n8n workflows.
- Render env vars for the new keys; key distribution to external AI tools.
- Deploys. Commits only with Jen's explicit yes.

## Rules

- Minimal diffs; match existing code style; no new dependencies.
- Fail closed: missing key config → 503, never open.
- No production secrets in the repo. No client data. No reformatting.
