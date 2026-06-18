# branded+Flow — Data Isolation & RLS Posture

ADR-001 § Data Boundaries: every **owned, tenant-scoped** table carries a tenant key
(`workspace_id`) and **FORCE ROW LEVEL SECURITY**, enforced at runtime by a non-bypass role
(`app_runtime`) plus a boot self-test that refuses to start under a bypass-capable role. CI
Gate 1 (`.github/gates/01-rls-completeness.sh`) is the build-time backstop: a new owned table
that is neither FORCE-RLS'd nor on the allowlist below fails the build.

## Tenant-scoped (FORCE RLS) tables

- **bf-Signal memory** (10): `memory_nodes`, `events`, `memory_tasks`, `memory_todos`, `docs`,
  `lessons`, `plans`, `projects`, `diagrams`, `session_transcripts` — keyed by `workspace_id`,
  policy `tenant_isolation`, fail-closed (unset GUC → zero rows). (Phase 3a/3b.)
- **proposals client-PII** (3): `documents`, `document_event_deliveries`, `document_handoffs` —
  `workspace_id` + FORCE RLS (H1b). Accessed only via `db/client.js` `tquery`/`withTenant`.

## Intentionally NON-RLS (platform-shared) — the Gate 1 allowlist

Each entry is shared, single-tenant-zero operational state with **no per-tenant rows**, written
and read only by internal branded+Flow services (bf-Signal / mcp-server) as the platform
operator — never by or on behalf of a client tenant. They are **platform-shared by design**, not
a deferral:

- **bfcs.\*** (7): `directives`, `directive_versions`, `executions`, `sessions`, `session_wraps`,
  `rag_chunks`, `bridge_messages` — the agent control plane (directives, run logs, session
  bridge, RAG corpus). Tenant-zero only; no client ever creates or reads these rows. **(H1a
  decision, founder-approved 2026-06-17: permanent platform-shared, keep on the allowlist.)**
- **workspaces** — the tenant registry itself; not tenant-scoped (it *defines* tenants).

### Rule for new bfcs / shared tables

If a future change makes any allowlisted table hold **per-tenant** rows (a `workspace_id`/
`tenant_id`/`client_id` column, or client-supplied data), it must move to the tenant-scoped set
above (tenant key + FORCE RLS) and come off this allowlist. Gate 1 flags any *new* owned table
automatically; this file is the human record of *why* each exemption is safe.
