# Elevate (Optional) Directive

This workspace inherits Foundation governance and may not override Foundation rules.

Inherits from: `foundation/directives/operating-contract.md`
Workspace: `client-delivery/factory/workspaces/elevate-optional/`
Milestone IDs: `cdf.elevate-optional.*`

## Mission
Deliver the elevate-optional milestone for a branded+flow client, repeatably and to spec.

## Inputs Required
- `client_id` (Airtable record)
- Prior milestone artifacts as required (see milestone dependency in `milestones/manifest.json`)

## Outputs Produced
- Client artifacts → `clients/{client_id}/{artifact-type}/`
- Status → `hub/outputs/company/clients/{client_id}/`

## Executor
MCP: `POST https://brandedflow.onrender.com/run`

## Definition of Done
All `cdf.elevate-optional.*` checks in `validators/` pass.

## Writeback
See `writeback/`. Improvements write to `foundation/directives/client-delivery/`.
