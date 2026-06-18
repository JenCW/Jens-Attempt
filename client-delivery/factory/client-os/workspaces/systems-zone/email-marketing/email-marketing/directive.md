# Email Marketing Directive

This workspace inherits Foundation governance and may not override Foundation rules.

Inherits from: `foundation/directives/operating-contract.md`
Workspace: `client-delivery/factory/workspaces/email-marketing/`
Milestone IDs: `cdf.email-marketing.*`

## Mission
Deliver the email-marketing milestone for a branded+flow client, repeatably and to spec.

## Inputs Required
- `client_id` (Airtable record)
- Prior milestone artifacts as required (see milestone dependency in `milestones/manifest.json`)

## Outputs Produced
- Client artifacts → `clients/{client_id}/{artifact-type}/`
- Status → `hub/outputs/company/clients/{client_id}/`

## Executor
MCP: `POST https://brandedflow.onrender.com/run`

## Definition of Done
All `cdf.email-marketing.*` checks in `validators/` pass.

## Writeback
See `writeback/`. Improvements write to `foundation/directives/client-delivery/`.
