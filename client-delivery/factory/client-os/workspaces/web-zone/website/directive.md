---
workspace_id: factory.web
inherits: foundation/directives/operating-contract.md
skill: ./skill.md
executor: mcp:POST /run (automation selected per milestone)
verifier: ./validators/validate.js
inputs:
  - client_id
outputs:
  - clients/{client_id}/{artifact-type}/
  - hub/outputs/company/clients/{client_id}/
definition_of_done: All cdf.web.* checks in validators/ pass
milestone_id_prefix: cdf.web
---

# Website Directive

This workspace inherits Foundation governance and may not override Foundation rules.

Inherits from: `foundation/directives/operating-contract.md`
Workspace: `client-delivery/factory/workspaces/website/`
Milestone IDs: `cdf.web.*`

## Mission
Deliver the website milestone for a branded+flow client, repeatably and to spec.

## Inputs Required
- `client_id` (Airtable record)
- Prior milestone artifacts as required (see milestone dependency in `milestones/manifest.json`)

## Outputs Produced
- Client artifacts → `clients/{client_id}/{artifact-type}/`
- Status → `hub/outputs/company/clients/{client_id}/`

## Executor
MCP: `POST https://brandedflow.onrender.com/run`

## Definition of Done
All `cdf.web.*` checks in `validators/` pass.

## Writeback
See `writeback/`. Improvements write to `foundation/directives/client-delivery/`.
