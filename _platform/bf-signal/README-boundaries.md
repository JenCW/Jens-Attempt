# bf-signal — boundary note

Component disposition: **Keep (repair)** — the de-facto single memory runtime,
live and load-bearing; competing memory code is dead.
Basis: ADR-001 § Memory Boundaries, § System Dispositions ("bf-Signal" Keep/repair).

See `README.md` for endpoints, roles, and setup. This note is the boundary
contract only. (Repairs from Phase 1/3 are landed: tenant scope is server-derived,
the request pool runs as non-bypass `app_runtime`, and writes go through a tenant
transaction. This note states the target boundary those repairs hold to.)

## PURPOSE

Be the **one** memory runtime for the platform — canonical memory plus the
`/bootstrap` orientation surface. There is no second memory store; the MCP
server's old memory-storage code is dead and the active path proxies here.

## OWNS

- Canonical memory: `bfcs` + `public.memory_*`.
- The `/bootstrap` system-prompt assembly and the session-wrap/handoff record.
- The scope-key and type-tag taxonomy on every memory item:
  - **scope-keyed** — tenant / entity / session-TTL / platform-shared
    (read-only, never client data).
  - **type-tagged** — working / episodic / procedural / policy.

## MUST

- Derive tenant scope **server-side** from authenticated identity. Never trust a
  caller-supplied `workspace_id` / tenant value.
- Run every request under the non-owner, non-bypass `app_runtime` role inside a
  tenant transaction (`SET LOCAL app.workspace_id`), so forced row-level security
  isolates tenant-zero from clients and client from client.
- Authenticate `/bootstrap` and `/sessions` (the historical unauth exposure is
  closed; keep it closed).
- Enforce a **validated write path**: agents never write directly — candidate →
  validated → persist; store summaries, not raw transcripts.
- Fail closed: refuse to start under a bypass-capable DB role; in DB-down enter
  recovery mode (no directive/memory writes).

## MUST NOT

- Accept caller-supplied tenant scope, or let one tenant's query read another
  tenant's rows.
- Expose any mutating or session/bootstrap endpoint unauthenticated on a public
  URL.
- Let agents write straight to memory, bypassing the validated path.
- Promote tenant-private memory to platform-shared (that pipeline is deferred to
  after the second paying client — DLP-scanned, versioned, revocable).
- Hold raw vendor credentials, or import any workflow module (platform never
  imports workflow — see `docs/architecture/import-seam.md`).

## Open repair (tracked)

RAG/pgvector is deployed but disabled (embedding key unset); when restored it must
be RLS-scoped and off the OLTP primary. Weak BF-Signal API keys are flagged for
rotation.
