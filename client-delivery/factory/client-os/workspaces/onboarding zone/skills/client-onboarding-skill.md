---
name: client-onboarding
description: Run onboarding for a new branded+Flow client. Handles SOW lock, stakeholder map, research questionnaire, client profile + Airtable IDs, SKU recording, access/asset inventory, automation rails, kickoff, handoff to research. Onboarding runs first; remaining install components (Brand Build, Website, CRM, Field Flow, Legacy Loop, Client Portal) are spun up after — any order. Does NOT do website, brand, CRM, or content work itself.
---

> **Canonical location:** this file.
> **Loader mirror:** `.claude/skills-library/client-onboarding/SKILL.md` (must exist there to be discoverable by the Skill tool — keep it in sync with this file).

# Client Onboarding

## When to use

- A new client has signed and needs to be brought into the system
- Re-running onboarding for an existing client (exit conditions need re-verifying)
- Running the delivery sequence for a new branded+Flow client

## Source of truth

- **Workspace:** `client-delivery/factory/workspaces/onboarding/`
- **Directive:** `client-delivery/factory/workspaces/onboarding/directives/setup-client-onboarding.md` (full HOW for each milestone)
- **Manifest:** `client-delivery/factory/milestones/manifest.json` (canonical milestone list)
- **Stage engine:** `client-delivery/factory/workspaces/onboarding/tools/_lib/onboarding.js`

**Read the directive first.** This skill is an index — it does not restate the directive's steps.

## The 9 onboarding milestones

| # | Milestone | Proof required |
|---|---|---|
| 1 | `commercial-lock` | SOW signed, signatures on file |
| 2 | `stakeholder-map` | Decision makers, comms channel, approval path captured |
| 3 | `research-questionnaire` | Questionnaire submitted from Client Intake form; answers at `clients/{id}/02_intake/questionnaire.json` |
| 4 | `client-profile-foundation` | Airtable base + IDs captured in `client-profile.json` |
| 5 | `sku-tracks-recorded` | `purchased_tracks` set on profile, matches directives |
| 6 | `access-asset-inventory` | DNS, analytics, brand files, logins collected |
| 7 | `automation-rails` | MCP + n8n env verified for this client, no secrets in repo |
| 8 | `kickoff-complete` | Kickoff held, agenda + outcomes captured |
| 9 | `handoff-research` | Scope string passed to research workspace (written only by handoff MCP) |

**Exit condition:** all 9 green. Then Phase 2 (Research) begins.

## Inputs needed before starting

- [ ] Client legal name + display name + `client_id` (kebab-case)
- [ ] Signed SOW filed
- [ ] Primary contact (name, role, email, phone)
- [ ] Tier purchased: Foundation or Elevate
- [ ] Add-ons purchased (social, templates, landing pages)
- [ ] Kickoff date agreed
- [ ] DNS registrar access plan
- [ ] Analytics plan (existing GA4 or new)
- [ ] Brand files status (existing or build from scratch)

## Executors called

**Onboarding-specific MCPs** (canonical: `client-delivery/factory/workspaces/onboarding/tools/`; loader mirror: `_platform/mcps/`):

| MCP | Used for milestone |
|-----|---|
| `validate-onboarding` | any (status check) |
| `record-onboarding-milestone` | 1, 2, 4, 5, 6, 7, 8 (status updates) |
| `advance-onboarding-stage` | rare — repair tool |
| `submit-client-questionnaire` | 3 |
| `handoff-onboarding-to-research` | 9 (final gate) |

**Multi-purpose MCPs** (`_platform/mcps/`, used beyond onboarding):

| MCP | Used for milestone |
|-----|---|
| `create-client-folder` | 4 |
| `extract-client-info` | 4 |
| `add-client-to-airtable` | 4 |
| `create-airtable-base` | 4 |
| `ensure-airtable-fields` | 4, 7 |
| `process-client-intake` | 4 (optional draft) |
| `upsert-portal-user` | Elevate tier only, 8/9 |

All called via `POST https://brandedflow.onrender.com/run`.

## Post-onboarding checklist

- [ ] `clients/{client_id}/client-profile.json` exists with `onboarding.stage: "handoff_complete"`
- [ ] Master Airtable base has the record; client base has required fields
- [ ] SOW link in profile
- [ ] Stakeholder map in profile
- [ ] Research questionnaire answers at `clients/{id}/02_intake/questionnaire.json`
- [ ] Kickoff outcomes in profile
- [ ] Handoff artifact at `clients/{id}/07_delivery/onboarding-handoff.json`

## Out of scope (do NOT do these in onboarding)

- Website creation / copy / design → Phase 4
- Brand strategy / logo / typography → Phase 3
- Research / ICP / target list → Phase 2
- Legacy Loop / referral setup → later phase
- Anything customer-visible that depends on brand decisions

## End of task

State:
```
Confidence: high | medium | low — <one sentence why>
Directive: [updated <path> / created <path> / N/A]
Self-annealing: [applied: <what> / N/A]
```

"Directive updated" means a file under `client-delivery/factory/workspaces/onboarding/directives/` (or any other directive folder) actually changed. CLAUDE.md edits, memory writes, or code changes do NOT count as directive updates.
