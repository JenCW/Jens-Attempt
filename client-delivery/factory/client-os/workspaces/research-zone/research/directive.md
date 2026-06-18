# Research Directive

This workspace inherits Foundation governance and may not override Foundation rules.

Inherits from: `foundation/directives/operating-contract.md`
Workspace: `client-delivery/factory/workspaces/research/`
Milestone IDs: `cdf.research.*`

## Mission
Deliver research artifacts for a branded+flow client: market research, niche, competitive analysis, ICP, and target list.

## Inputs Required
- `client_id` (Airtable record)
- Foundation context: `_platform/foundation/operating-contract.md` + `_platform/foundation/identity/business-info.md`

## Outputs Produced
- Research artifacts → `clients/{client_id}/research/`
- ICP → `clients/{client_id}/icp/`
- Target list → `clients/{client_id}/target-list/`
- Status → `hub/outputs/company/clients/{client_id}/`

## Executor
Canonical runners: `business-os/sales/research/` and `business-os/sales/target-list/`
MCP dispatch: `POST https://brandedflow.onrender.com/run`

Do NOT run research scripts from this workspace folder. Always route to business-os runners.

## Definition of Done
All `cdf.research.*` checks in `validators/` pass.

## Writeback
See `writeback/`. Improvements write to `foundation/directives/client-delivery/`.
