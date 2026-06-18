---
workspace_id: factory.onboarding
inherits: foundation/directives/operating-contract.md
skill: ./skill.md
executor: mcp:POST /run
verifier: ./validators/validate.js
state_source: clients/{client_id}/client-profile.json (onboarding block)
runtime_executors:
  - validate-onboarding
  - record-onboarding-milestone
  - advance-onboarding-stage
  - submit-client-questionnaire
  - handoff-onboarding-to-research
inputs:
  - client_id
outputs:
  - clients/{client_id}/{artifact-type}/
  - clients/{client_id}/07_delivery/onboarding-handoff.json
  - hub/outputs/company/clients/{client_id}/
definition_of_done: All cdf.onboarding.* milestones marked complete in client-profile.json; handoff-research artifact written.
milestone_id_prefix: cdf.onboarding
---

# Onboarding Directive

This workspace inherits Foundation governance and may not override Foundation rules.

Inherits from: `foundation/directives/operating-contract.md`
Workspace: `client-delivery/factory/workspaces/onboarding/`
Milestone IDs: `cdf.onboarding.*`

## Mission
Deliver the onboarding milestone for a branded+flow client, repeatably and to spec. Take a client from New Client → Handoff Complete with deterministic stage gates, no improvising.

## Inputs Required
- `client_id` (kebab-case, matches `clients/{client_id}/` folder)
- `clients/{client_id}/client-profile.json` must exist (created by `process-client-intake`)
- Prior milestone artifacts as required (see `milestones/manifest.json`)

## Outputs Produced
- Client artifacts → `clients/{client_id}/{artifact-type}/`
- Onboarding state → `clients/{client_id}/client-profile.json` `onboarding` block
- Handoff artifact → `clients/{client_id}/07_delivery/onboarding-handoff.json`
- Status → `hub/outputs/company/clients/{client_id}/`

## Executor
MCP: `POST https://brandedflow.onrender.com/run`

Named runtime automations (all in `_platform/mcps/`):

| Automation | Purpose |
|---|---|
| `validate-onboarding` | Read-only check. Returns `stage`, `blockers`, `missing_for_intake_complete`, `missing_for_handoff`, `can_hand_off`. |
| `record-onboarding-milestone` | Set one milestone's `status` (pending\|in_progress\|complete\|blocked), `artifact_path`, and `blockers`. Auto-advances stage. |
| `advance-onboarding-stage` | Recompute stage from milestone state and persist. Refuses to land a stage the milestones don't justify. |
| `submit-client-questionnaire` | Validate questionnaire payload against the canonical schema, write `clients/{id}/02_intake/questionnaire.json`, mark `research-questionnaire` milestone complete. Served by the hub (Vite/React) at the `client-intake` section via hub-api `POST /intake/submit`. |
| `handoff-onboarding-to-research` | Final gate. Refuses unless every intake milestone + kickoff is complete and no blockers are open. Writes handoff artifact, marks `handoff-research` complete, lands `handoff_complete`. |

## Stage Model
Stored on `client-profile.json` → `onboarding.stage`. Stage is **computed** from milestone statuses, not set manually. `advance-onboarding-stage` is the only writer.

| Stage | Enters when |
|---|---|
| `new` | Onboarding block fresh; no milestones started. |
| `intake_started` | Any milestone moved to `in_progress`, nothing complete. |
| `intake_in_progress` | At least one milestone complete, no blockers. |
| `missing_items` | One or more milestones `blocked` or have `blockers[]`. Overrides `intake_in_progress`. |
| `intake_complete` | All six intake milestones complete, no blockers. |
| `ready_for_kickoff` | Same as intake_complete until `kickoff-complete` runs. (Transient.) |
| `handoff_ready` | `kickoff-complete` marked complete. |
| `handoff_complete` | `handoff-research` marked complete (only the handoff MCP writes this). |

Intake milestones (seven): `commercial-lock`, `stakeholder-map`, `research-questionnaire`, `client-profile-foundation`, `sku-tracks-recorded`, `access-asset-inventory`, `automation-rails`.

## Gates
- No stage advance without matching milestone state — enforced by `computeStage` in `_lib/onboarding.js`.
- Handoff refused if any intake milestone or `kickoff-complete` is incomplete, or any milestone has open `blockers[]`.
- Every mutating automation supports `dryRun: true` for preview.

## Output Format
All runtime automations return a Signal block:
```
{ ok, action_taken, client_id, signal, severity, required_action, reason, record_id, validation, ... }
```

## Definition of Done
All `cdf.onboarding.*` milestones marked `complete` in `client-profile.json` and handoff artifact written at `clients/{client_id}/07_delivery/onboarding-handoff.json`. File-layout validator (`validators/validate.js`) passes.

## Writeback
See `writeback/`. Improvements write to `foundation/directives/client-delivery/`.
