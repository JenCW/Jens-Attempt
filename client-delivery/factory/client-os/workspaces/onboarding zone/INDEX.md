# Onboarding Workspace — Index

Single registry of every onboarding asset. If it's listed here, the workspace owns it. If it's "loader mirror," the canonical is here but a system requires a copy at another path.

**Workspace root:** `client-delivery/factory/workspaces/onboarding/`

---

## Directive + Skill + Agent (the DOE triad)

| Asset | Canonical path | Loader mirror |
|---|---|---|
| Directive | `directives/setup-client-onboarding.md` | Pointer stub at `foundation/directives/setup-client-onboarding.md` |
| Skill | `skills/client-onboarding-skill.md` | Mirror at `.claude/skills-library/client-onboarding/SKILL.md` (Claude Code Skill tool requires this path) |
| Agent | `agent.md` | Mirror at `.claude/agents/client-onboarding.md` (Claude Code Agent tool requires this path) |

Loader mirrors are thin — they carry a "canonical: workspace" note at the top and restate the core content. Keep in sync when the canonical changes.

---

## Tools (executors) — auto-loaded by the MCP server

All files at `tools/` are loaded by `_platform/mcp-server/` at startup. Call via `POST https://brandedflow.onrender.com/run` with `{ automation: "<name>", ... }`.

| Automation | File | Purpose |
|---|---|---|
| `validate-onboarding` | `tools/validate-onboarding.js` | Read-only status check |
| `record-onboarding-milestone` | `tools/record-onboarding-milestone.js` | Set one milestone's status; auto-recomputes stage |
| `advance-onboarding-stage` | `tools/advance-onboarding-stage.js` | Force stage recompute from milestones |
| `submit-client-questionnaire` | `tools/submit-client-questionnaire.js` | Validate + save research questionnaire |
| `handoff-onboarding-to-research` | `tools/handoff-onboarding-to-research.js` | Final gate + handoff artifact |

All support `dryRun: true`.

**Shared stage logic** used by every tool: `tools/_lib/onboarding.js` (canonical, workspace-owned).

**Bridge to shared utilities:** `tools/_lib/client.js` re-exports `_platform/mcps/_lib/client.js` (shared client-profile helpers used across MCPs, not onboarding-only).

---

## Schema (questionnaire definition)

| File | Purpose |
|---|---|
| `schema/questionnaire-schema.json` | 29 questions across 10 sections. Single source of truth — UI reads it, MCP validates against it. |

Consumed by:
- `tools/submit-client-questionnaire.js` (validation)
- `portals/hub-api/index.js` (`GET /intake/schema`)
- `hub/app/src/components/ClientIntake.tsx` (form render)

---

## n8n workflow

| File | Purpose |
|---|---|
| `n8n/client-onboarding-workflow.json` | Webhook → generate draft profile → save via MCP → email review link |

Imported into n8n by `_platform/mcps/import-n8n-workflows.js` (scans `_platform/n8n/` + every `workspaces/*/n8n/`).

---

## Milestone docs (thin workspace shells)

Each milestone has a stub README explaining where its implementation lives. The milestone registry is `client-delivery/factory/milestones/manifest.json`.

| Milestone | Folder |
|---|---|
| commercial-lock | `commercial-lock/README.md` |
| stakeholder-map | `stakeholder-map/README.md` |
| research-questionnaire | `research-questionnaire/README.md` |
| client-profile-foundation | `client-profile-foundation/README.md` |
| sku-tracks-recorded | `sku-tracks-recorded/README.md` |
| access-asset-inventory | `access-asset-inventory/README.md` |
| automation-rails | `automation-rails/README.md` |
| kickoff-complete | `kickoff-complete/README.md` |
| handoff-research | `handoff-research/README.md` |

---

## Validators + Writeback

| Path | Purpose |
|---|---|
| `validators/validate.js` | File-layout check — ensures directive/skill/README + 9 milestone dirs exist. Called via `node validators/validate.js`. |
| `writeback/` | Learnings and improvements propagate from here back into `foundation/directives/client-delivery/` |

---

## UI (parked — waiting for client portal)

| File | Status | Notes |
|---|---|---|
| `ui/ClientIntake.md` | Parked | Full TSX component preserved as markdown. Activation checklist inside. Paste into `portals/client-portal-app/src/components/` when that app is built. |

## Reference-only (listed for completeness; canonical lives elsewhere)

| Asset | Where it lives | Why not in workspace |
|---|---|---|
| Hub API intake endpoints | `portals/hub-api/index.js` (`/intake/schema`, `/intake/clients`, `/intake/status/:id`, `/intake/submit`) | Express routes live inside the server file. Unused by any UI right now; will be mirrored into `client-portal-api` when the client-facing app ships. |
| `create-client-folder` | `_platform/mcps/` | Used across phases, not onboarding-only |
| `extract-client-info` | `_platform/mcps/` | Used across phases |
| `add-client-to-airtable` | `_platform/mcps/` | Used across phases |
| `create-airtable-base` | `_platform/mcps/` | Used across phases |
| `ensure-airtable-fields` | `_platform/mcps/` | Used across phases |
| `process-client-intake` | `_platform/mcps/` | Used across phases |
| `dual-write-lead-to-airtable` | `_platform/mcps/` | Lead-capture primary use, not onboarding |
| `upsert-portal-user` | `_platform/mcps/` | Used across phases (Elevate tier) |

---

## State per client (what the runtime writes)

| Path | What lives there |
|---|---|
| `clients/{client_id}/client-profile.json` | `.onboarding` block — stage, milestones, stage_history |
| `clients/{client_id}/02_intake/questionnaire.json` | Answers to the research questionnaire |
| `clients/{client_id}/07_delivery/onboarding-handoff.json` | Final handoff artifact for the research component |

---

## Test

`_platform/scripts/smoke-test-onboarding.js` — 21-check end-to-end test of the runtime engine. Run with:
```bash
NODE_PATH=_platform/mcp-server/node_modules node _platform/scripts/smoke-test-onboarding.js
```

Creates throwaway client `smoketest-onboarding`, runs the full stage lifecycle, tears down on success.
