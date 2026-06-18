# Hub status schema (approved)

**Purpose:** Defines the shape of status updates written to `hub/`. Tasks that write to `hub/` must conform to this schema.

## Status entry (stub)

When implemented, hub status entries will include at least:

- `updated_at` (ISO 8601)
- `source` (workspace or session identifier)
- `type` (e.g. session_wrap, workspace_summary)
- `payload` (structured status content per type)

## Conformance

Only writes that conform to this schema (and the hub-write directive and contract) are permitted. The pre-tool hook does not validate schema; conformance is behavioral (orchestrator/executor) and may be enforced by a verifier step.
