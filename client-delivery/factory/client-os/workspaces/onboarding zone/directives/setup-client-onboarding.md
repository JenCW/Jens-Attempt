# Directive: Client Onboarding

**Status:** active
**Owner:** Jennifer Cortez-Walters
**Created:** 2026-03-14
**Rewritten:** 2026-04-21 (containment-first, runtime engine + questionnaire added)
**Scope:** Every new branded+Flow client engagement.

**How onboarding kicks off:** The intake questionnaire is launched from the hub at `hub.brandedandflow.com`. When Jen sends it (or a lead submits the public-facing version), submission spawns the automation: `client_id` generation, Airtable base setup, and the rest of the agreed-upon onboarding wiring. Once a client signs, the full onboarding sequence runs through the 9 milestones below.

**Jen kicks off every step.** No agent autonomously advances to the next phase, the next component, or the next install. Every transition — onboarding → research, research → brand, brand → website, etc. — happens when Jen says "go." The agents do the deterministic work inside a phase once Jen starts it. They do NOT roll over into the next one on their own. After onboarding completes, the remaining install components (Client Portal, Brand Build, Website, Contact Core, Field Flow, Legacy Loop) are spun up **in whatever order Jen chooses** — see `_platform/foundation/directives/04-client-delivery-factory.md`.

**Canonical location:** this file.

---

## Purpose

Run the onboarding for a new branded+Flow client. Bring the client from signed SOW to research-handoff complete — with access, assets, profile, automation rails, commercial terms, kickoff, SKUs, and stakeholder map all locked and recorded. **Website work, brand work, CRM build, and referral setup are NOT part of onboarding** — they belong to the install components handled in `04-client-delivery-factory.md`.

**Canonical source of truth for the 9 onboarding milestones:** `client-delivery/factory/milestones/manifest.json` (phase `onboarding`). This directive describes HOW to hit each milestone. The manifest defines WHAT the milestones are. If the manifest and this directive disagree, the manifest wins — update this directive.

---

## The 9 onboarding milestones (from the manifest)

| # | ID | What "done" looks like |
|---|---|---|
| 1 | `cdf.onboarding.commercial-lock` | SOW signed, scope boundaries written down, signatures on file |
| 2 | `cdf.onboarding.stakeholder-map` | Decision-makers named, approval path drawn, primary communication channel set |
| 3 | `cdf.onboarding.research-questionnaire` | Builder's story, differentiator inputs, ideal client, brand feel captured — artifact at `clients/{client_id}/02_intake/questionnaire.json`. Written only by `submit-client-questionnaire` MCP. |
| 4 | `cdf.onboarding.client-profile-foundation` | `clients/{client_id}/client-profile.json` exists with Airtable master record ID + client-specific base ID captured |
| 5 | `cdf.onboarding.sku-tracks-recorded` | Foundation / Elevate / add-on purchases recorded in the client profile + reflected in any directive the client depends on |
| 6 | `cdf.onboarding.access-asset-inventory` | DNS registrar access, analytics access, brand files received, relevant logins captured |
| 7 | `cdf.onboarding.automation-rails` | This client's MCP/n8n/env stack verified working. No secrets checked into repo. |
| 8 | `cdf.onboarding.kickoff-complete` | Kickoff call held, agenda followed, outcomes written up |
| 9 | `cdf.onboarding.handoff-research` | Research scope string agreed + `client_id` handed off so the research component can pick it up. Written only by `handoff-onboarding-to-research` MCP. |

**Exit condition for onboarding:** all 9 milestones = complete AND the stage engine lands `handoff_complete`. Once this lands, the remaining install components can be started in whatever order makes sense for the client.

---

## Runtime engine (stage model)

Onboarding state lives on `clients/{client_id}/client-profile.json` → `onboarding` block:
```json
{
  "onboarding": {
    "stage": "new",
    "milestones": { "commercial-lock": { "status": "pending", "artifact_path": null, "completed_at": null, "blockers": [] }, ... },
    "stage_history": [{ "stage": "new", "entered_at": "..." }],
    "updated_at": "..."
  }
}
```

Stage is **computed** from milestone statuses — never set by hand. `advance-onboarding-stage` and the other mutating MCPs recompute it every time.

Stages (8): `new → intake_started → intake_in_progress → missing_items → intake_complete → ready_for_kickoff → handoff_ready → handoff_complete`.

Intake-required milestones (seven): `commercial-lock`, `stakeholder-map`, `research-questionnaire`, `client-profile-foundation`, `sku-tracks-recorded`, `access-asset-inventory`, `automation-rails`.

Stage logic: `client-delivery/factory/workspaces/onboarding/tools/_lib/onboarding.js` (function `computeStage`).

---

## Inputs needed before starting

- Signed SOW and agreed scope
- Client legal name, display name, and a lowercase-kebab `client_id`
- Primary contact name, role, email, phone
- Purchased tier: **Foundation** or **Elevate** (see `_platform/foundation/identity/business-info.md`)
- Purchased add-ons (if any): social, templates, landing pages
- DNS registrar login OR agreement that client will give delegated access
- Existing analytics property (GA4 / Fathom) OR new-property plan
- Existing brand files (logo, guidelines) OR "none — build from scratch"
- Kickoff date

---

## Outputs

- `clients/{client_id}/client-profile.json` created (with `onboarding` block auto-initialized by the stage engine)
- `clients/{client_id}/02_intake/questionnaire.json` (research questionnaire answers)
- `clients/{client_id}/07_delivery/onboarding-handoff.json` (final handoff artifact)
- Client record in Airtable master base `appYXzdeB0MUlwqFN`
- Client-specific Airtable base created (or confirmed existing) with required fields
- Signed SOW stored (location per client profile)
- Stakeholder map recorded in profile
- Kickoff outcomes written to profile
- Research-handoff payload prepared for the research component

---

## Process (in order — each milestone must complete before the next)

### Milestone 1 — Commercial lock
- Confirm SOW is signed and signatures are on file
- Record SOW location (Drive link / file path) in profile
- Write scope boundaries to profile — what's explicitly IN scope and what's explicitly OUT

### Milestone 2 — Client profile + Airtable IDs
- Run MCP `create-client-folder` (create `clients/{client_id}/` from the template)
- Run MCP `extract-client-info` (pull intake data into a structured brief)
- Write/update `foundation/client-governance/{client_id}/client-profile.json`
- Run MCP `add-client-to-airtable` → capture the master-base record ID into the profile
- If the client has their own base, capture the client-specific base ID into the profile
- Run MCP `ensure-airtable-fields` on both bases to verify schema

### Milestone 3 — Access & asset inventory
- DNS registrar: delegated access confirmed (or registrar credentials stored per `client-profile.json` access policy — never in repo)
- Analytics: existing property access granted or new GA4 property created + view permissions confirmed
- Brand files received (logo assets, fonts, photography) OR "build from scratch" flagged
- All other logins (email platform, CRM platforms client already uses) captured

### Milestone 4 — Automation rails
- Verify `brandedflow.onrender.com/run` is healthy
- Verify n8n credentials exist for this client's flows (Twilio, email, webhook targets)
- Verify env group has this client's tokens
- **Guardrail:** no secrets may be committed to repo at any point — all tokens stay in the Render env group

### Milestone 5 — SKU / tracks recorded
- Write `profile.tiers.foundation = true` or `profile.tiers.elevate = true`
- Write `profile.addons = [...]`
- Update any client-specific directive that branches on tier

### Milestone 6 — Kickoff complete
- Kickoff call scheduled and held
- Agenda followed (see `clients/_template/client-os/` for canonical kickoff agenda)
- Meeting outcomes written to `profile.onboarding.kickoff_outcomes`
- Follow-up tasks created in the master Airtable base

### Milestone 7 — Stakeholder map
- Decision-makers named in profile with their role
- Approval path recorded (who signs off on brand, site, commercial changes)
- Primary communication channel set (email thread / Slack / text)

### Milestone 8 — Handoff to research
- Research scope string agreed with client ("research [niche] / [geography] / [differentiator angle]")
- `client_id` handed off to the research component (research workspace picks it up)
- Research kickoff scheduled

---

## Guardrails

- **NEVER commit without Jennifer's explicit yes.**
- **NEVER push to Netlify.** Netlify deploys are Jen's only.
- **NEVER store secrets in the repo.** Env group only.
- **NEVER mass-modify the client template (`clients/_template/`) during onboarding.** The template is updated via its own separate directive.
- **Website content customization is NOT part of onboarding** — that's the Website component.
- **Brand development is NOT part of onboarding** — that's the Brand Build component.
- **Referral setup is NOT part of onboarding** — that's Legacy Loop setup, a later phase.

---

## Tools / Scripts (executors)

**Onboarding-owned MCPs** — canonical at `client-delivery/factory/workspaces/onboarding/tools/`. Auto-loaded by the MCP server. Called via `POST https://brandedflow.onrender.com/run` with `{ automation: "<name>", ... }`.

| Automation | Purpose |
|---|---|
| `validate-onboarding` | Read-only status check. Returns stage, blockers, what's missing. |
| `record-onboarding-milestone` | Set one milestone's status/artifact/blockers. Auto-recomputes stage. |
| `advance-onboarding-stage` | Force stage recompute from milestones. Rarely needed — record does this. |
| `submit-client-questionnaire` | Validate questionnaire payload against schema, write artifact, mark `research-questionnaire` complete. |
| `handoff-onboarding-to-research` | Final gate. Refuses unless every intake milestone + `kickoff-complete` is complete and no blockers. Writes handoff artifact, lands `handoff_complete`. |

All support `dryRun: true`.

**Shared / cross-phase MCPs** — live at `_platform/mcps/` (not inside the onboarding workspace):

| Automation | Purpose in onboarding |
|---|---|
| `create-client-folder` | Scaffold `clients/{client_id}/` from template |
| `extract-client-info` | Parse intake into structured client brief |
| `add-client-to-airtable` | Create master-base record, return ID |
| `create-airtable-base` | Create per-client Airtable base |
| `ensure-airtable-fields` | Verify/create required fields in master + client base |
| `process-client-intake` | (optional) Ingest raw intake forms |
| `upsert-portal-user` | (Elevate / portal path) provision client portal access |

**Interface:**
- Research questionnaire UI is **parked** at `client-delivery/factory/workspaces/onboarding/ui/ClientIntake.md` (full TSX component preserved as markdown). Not wired to any app right now. Activation happens when `portals/client-portal-app/` is built — paste the component in, swap the client-selector for JWT-derived `client_id`, wire endpoints to client-portal-api.
- Form schema: `client-delivery/factory/workspaces/onboarding/schema/questionnaire-schema.json` (single source of truth for questions).
- Backend endpoints ready and live: `/intake/schema`, `/intake/clients`, `/intake/status/:id`, `/intake/submit` in `portals/hub-api/index.js`. Currently no UI calls them — kept as a template for `client-portal-api`.

**n8n workflow:** `client-delivery/factory/workspaces/onboarding/n8n/client-onboarding-workflow.json` (canonical). Loaded by `_platform/mcps/import-n8n-workflows.js`.

**Scripts:**
- `clients/_template/` — canonical workspace template (read-only during onboarding)
- `client-delivery/factory/milestones/manifest.json` — source of truth for onboarding milestone definitions
- `_platform/scripts/smoke-test-onboarding.js` — 21-check end-to-end test of the runtime engine

---

## Error handling

- If any MCP call fails: stop the phase. Do not try to proceed to the next milestone.
- Read the error, identify which milestone is blocked, and surface to Jennifer with:
  - Which milestone number
  - What the MCP returned
  - What it was supposed to do
  - Whether a retry is safe or if schema/access needs fixing first
- Never skip a milestone to "come back later" — research depends on all 8 being green.

---

## Learnings

_(Append edge cases and resolutions as they occur.)_

**2026-04-18** — Directive rewritten from Base44/Brevo-era content to align with the current `client-delivery/factory/milestones/manifest.json` and the Client Delivery Flow in `CLAUDE.md`. Website work, brand work, and content generation explicitly scoped OUT of onboarding.

**2026-04-21** — Runtime engine added. The 8 milestones were previously tracked as free-form markdown files with no gate — any agent could claim "done" without evidence. Replaced with a computed-stage engine in `_lib/onboarding.js`: stage is derived from milestone statuses, `handoff-onboarding-to-research` refuses unless every intake milestone + kickoff is complete. State lives on `clients/{id}/client-profile.json` → `onboarding` block.

**2026-04-21** — No `Clients` table in Airtable master base `appYXzdeB0MUlwqFN`. `foundation/schemas/airtable/master-schema.md` describes it as if it exists but it was never built. Onboarding state cannot live on that table. Confirmed via live `list_tables_for_base` — actual tables: Leads, Ad Campaigns, Content Calendar, Activity Log, Owner Ideas, FieldFlow Trades. Each client gets their own Airtable base (CRM), master base is company-internal. **Action:** onboarding state lives on `client-profile.json` JSON (fast, no schema to change). If a Clients table is later built, the stage engine can be extended to dual-write.

**2026-04-21** — Added 9th milestone `research-questionnaire` — captures builder origin story, differentiator inputs, ideal client, brand feel. 29 questions across 10 sections. Artifact lives at `clients/{id}/02_intake/questionnaire.json`. Schema is the single source of truth: any form (hub, client portal, Tally) reads from `schema/questionnaire-schema.json`; MCP validates against it.

**2026-04-21** — Containment refactor. Onboarding assets were scattered across `_platform/mcps/`, `_platform/n8n/`, `foundation/directives/`, `foundation/client-governance/`, `.claude/agents/`, `.claude/skills-library/`. Agents couldn't see the full workspace in one place → guessed, duplicated, drifted. Fixed by: (1) tools moved to `workspaces/onboarding/tools/`, (2) directive moved to `workspaces/onboarding/directives/` with pointer stub at old path, (3) schema moved to `workspaces/onboarding/schema/`, (4) n8n workflow moved to `workspaces/onboarding/n8n/`, (5) MCP server updated to scan `workspaces/*/tools/` automatically, (6) n8n import script updated to search workspace n8n folders. Claude Code's `.claude/agents/` and `.claude/skills-library/` are loader-required paths — those stay but carry "canonical: workspace" pointers and are mirrored from `workspaces/onboarding/agent.md` + `skills/client-onboarding-skill.md`.

**2026-04-21** — Interface scope correction. Built the questionnaire UI inside the internal hub (`hub/app/src/components/ClientIntake.tsx`) — wrong. Belongs in the client portal so authenticated builders fill it out themselves. Removed from the hub and parked at `workspaces/onboarding/ui/ClientIntake.md` (full TSX preserved as markdown with activation checklist). Next step when the client portal app is built: paste into `portals/client-portal-app/`, swap client-selector dropdown for JWT-derived `client_id`, wire to `client-portal-api`.

**2026-04-21** — Agent operating lesson. Scatter was caused by skipping Step 1 of DOE (read directive before writing code). Rule: on any workspace task, open the workspace directive + skill FIRST, list existing tools, build INTO the workspace. Appending a Learnings entry to this directive after self-anneal is mandatory so the next session doesn't re-learn the same thing.
