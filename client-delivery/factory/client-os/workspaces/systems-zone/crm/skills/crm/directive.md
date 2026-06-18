---
workspace_id: factory.crm
inherits: foundation/directives/operating-contract.md
skill: ./skill.md
executor: mcp:POST /run (automation selected per milestone)
verifier: ./validators/validate.js
inputs:
  - client_id
outputs:
  - clients/{client_id}/{artifact-type}/
  - hub/outputs/company/clients/{client_id}/
definition_of_done: All cdf.crm.* checks in validators/ pass
milestone_id_prefix: cdf.crm
---

# CRM Directive

This workspace inherits Foundation governance and may not override Foundation rules.

Inherits from: `foundation/directives/operating-contract.md`
Workspace: `client-delivery/factory/workspaces/crm/`
Milestone IDs: `cdf.crm.*`

## Mission
Deliver the crm milestone for a branded+flow client, repeatably and to spec.

## Inputs Required
- `client_id` (Airtable record)
- Prior milestone artifacts as required (see milestone dependency in `milestones/manifest.json`)

## Outputs Produced
- Client artifacts → `clients/{client_id}/{artifact-type}/`
- Status → `hub/outputs/company/clients/{client_id}/`

## Executor
MCP: `POST https://brandedflow.onrender.com/run`

## Definition of Done
All `cdf.crm.*` checks in `validators/` pass.

## Writeback
See `writeback/`. Improvements write to `foundation/directives/client-delivery/`.
