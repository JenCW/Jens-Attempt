# 2026-04-20 — P1 validator scaffolding + compound verifier fixes

## Deliverable

- `writeback/README.md` added to all 12 CDF workspaces (brand-os, crm, elevate-optional, email-marketing, nurture, onboarding, portal, reporting, research, fieldflow, systems, website)
- Filter bug fixed in `_platform/scripts/run-cdf-validators.js` — support dirs `_template/` and `lib/` no longer reported as failing workspaces
- Three stale paths fixed in `_platform/scripts/verify-compounding-loop.js`:
  - layer map doc → `docs/canonical-operating-model-lean.md` (replaces missing `docs/layer-canonical-map.md`)
  - strategy layer check → `clients/_template/client-os` (replaces non-existent `client-os/` at root)
  - client workspace skills iteration → `clients/<id>/client-os/` (replaces non-existent `client-os/<workspace>/skills`)
- Umbrella `npm run verify` script added (runs `verify:compound` + `verify:cdf`)

## Learning

- `npm run verify:cdf` and `npm run verify:compound` were both failing silently against stale repo layout assumptions. The verifier scripts had not been updated after the `client-os` → `clients/_template/client-os` restructure and the `docs/layer-canonical-map.md` retirement.
- The `run-cdf-validators.js` filter checked for `_templates` (plural) but the actual support dir is `_template` (singular). Trivial typo that had been masking 2 false failures.
- `foundation/schemas/airtable/schemas/` defines 4 tables (ServiceTracks, Stages, Approvals, Assets) that all link to a **Clients** table. Neither Clients nor the 4 child tables exist in the production master base `appYXzdeB0MUlwqFN` yet, and no `clients.json` schema exists in the repo. This is a real dependency gap for P1 completion, not just "apply the schemas."

## Signal

- `npm run verify` is now the single local check for operating-model wiring — use it in any future P1 or CDF work.
- Before the schema-apply step can run, Jennifer must decide (1) Clients table schema source, (2) whether to apply the 4 existing schemas to production, (3) whether the agent-team-debate skill runs pre-apply per doe-orchestrator-protocol.md §149.
- Next natural P1 slices once Airtable is unblocked: wire Hub API writeback of `output_summary` fields on Stages completion; connect `validated_at` timestamp to successful `npm run verify:cdf` runs.
