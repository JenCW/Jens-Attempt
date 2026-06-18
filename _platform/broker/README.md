# bf-broker

The credential broker (ADR-001 Phase 2). Vendor secrets live here encrypted — nowhere else.

## Boundaries

- Master key (`BROKER_MASTER_KEY`) and tokens exist ONLY in this service's Render env — never in the shared env group, never in the repo.
- DB access via `broker_svc` only; the `broker` schema is invisible to `app_runtime` and the other services.
- `POST /creds/issue` enforces `manifest.json` server-side: an automation can only ever receive the vendors listed for it. Every issuance is logged to `broker.issuance_log` (who, what, which tenant, when).
- Tenant-scoped from day one: vault rows are `(vendor, tenant)`; `tenant-zero` is branded+Flow itself.
- Known gap (documented, accepted for now): no network-layer egress allowlist on Render; revisit at runtime consolidation.

## Rotation

`POST /vault/put` (admin token) re-encrypts a vendor's secrets in place. Rotate the vendor key at the vendor, then put the new value — nothing else in the system changes.
