# Onboarding Skill

Workspace: `client-delivery/factory/workspaces/onboarding/`
Inherits governance from: `foundation/`

## What This Skill Does
Executes the onboarding delivery process for one client, repeatably and deterministically. Stage is computed from milestone state — the skill never sets it by hand.

## When to Invoke
When a client reaches the `cdf.onboarding.*` phase in their delivery sequence.

## Preconditions
1. `clients/{client_id}/` folder exists (create via `create-client-folder` if not).
2. `clients/{client_id}/client-profile.json` exists (create via `process-client-intake` if not).
3. The `onboarding` block inside the profile will be auto-initialized by any runtime automation on first call.

## Deterministic Flow

Every mutation goes through one of four MCP automations. No freeform edits to `onboarding.stage` or `onboarding.milestones.*` — use the MCPs.

### 1. Check state
```
POST /run { automation: "validate-onboarding", client_id }
```
Read-only. Returns `stage`, `blockers`, `missing_for_intake_complete`, `missing_for_handoff`, `can_hand_off`.

### 2. Record milestone progress
```
POST /run {
  automation: "record-onboarding-milestone",
  client_id,
  milestone: "<one of 8>",
  status: "in_progress" | "complete" | "blocked",
  artifact_path?: "clients/{id}/...",
  blockers?: ["..."]
}
```
Sets the milestone and auto-recomputes stage.

### 3. Force stage recompute
```
POST /run { automation: "advance-onboarding-stage", client_id }
```
Rarely needed — `record-onboarding-milestone` already recomputes. Use for repair.

### 4. Handoff to research
```
POST /run {
  automation: "handoff-onboarding-to-research",
  client_id,
  research_scope: "one-line scope agreed with client"
}
```
Refused unless every intake milestone + `kickoff-complete` is complete and no blockers are open. Writes `clients/{id}/07_delivery/onboarding-handoff.json` and lands `handoff_complete`.

## The 9 Milestones

| Milestone | Proof required |
|---|---|
| `commercial-lock` | SOW signed, signatures on file |
| `stakeholder-map` | Decision makers, comms channel, approval path captured |
| `research-questionnaire` | Questionnaire submitted from hub `Client Intake` section; answers live at `clients/{id}/02_intake/questionnaire.json` (written only by `submit-client-questionnaire` MCP) |
| `client-profile-foundation` | Airtable base + IDs captured in `client-profile.json` |
| `sku-tracks-recorded` | `purchased_tracks` set on profile, matches directives |
| `access-asset-inventory` | DNS, analytics, brand files, logins collected |
| `automation-rails` | MCP + n8n env verified for this client, no secrets in repo |
| `kickoff-complete` | Kickoff held, agenda + outcomes captured |
| `handoff-research` | Scope string passed to research workspace (written only by handoff MCP) |

## Validators
- Deterministic state validation lives inside each MCP — all mutations pass through `_lib/onboarding.js` which refuses invalid milestone ids, invalid statuses, or stages the milestones don't justify.
- File-layout validator: `node validators/validate.js` — passes iff directive.md, skill.md, README.md, writeback/, and the 8 milestone READMEs all exist.

## Missing Items
Set on a milestone by calling `record-onboarding-milestone` with `status: "blocked"` and `blockers: ["..."]`. Stage immediately drops to `missing_items`. Clearing = calling again with `status: "in_progress"` (or `"complete"`) and `blockers: []`.

## Writeback
On completion, note edge cases or improvements in `writeback/`. Propagate to `foundation/directives/client-delivery/` if they affect other workspaces.
