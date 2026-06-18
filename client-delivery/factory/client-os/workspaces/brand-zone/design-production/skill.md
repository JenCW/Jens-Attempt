# Design Production Skill

Workspace: `client-delivery/factory/workspaces/design-production/`
Inherits governance from: `foundation/`

## What This Skill Does

Turns approved Brand OS outputs into polished client-ready visual assets by orchestrating an external design system
(Claude Design or similar). It never makes strategy, research, or brand decisions — it only renders what Brand OS
has already locked, then validates the output matches.

## When to Invoke

When a client reaches the `cdf.design.*` milestones — typically after `brand-os` handoff is complete and before
`portal` / `delivery` handoff.

## Flow

1. **Intake** — confirm Brand OS handoff is complete. Load all required brand inputs for this client.
   Refuse if any required input is missing.
2. **Asset selection** — produce the asset plan (what to render, specs per asset, quantity, format).
   Record milestone `asset-plan-approved` once the plan is stakeholder-approved. (Gated: will not complete
   unless all 8 required Brand OS input files exist.)
3. **Variant batch generation** — call the external design system with Brand OS inputs. Render **3–6 distinct
   variants per asset** (layout / visual approach / hierarchy differ; strategy does not). Save the variant
   manifest. Record milestone `variant-batch-generated` complete. No single-pass generation allowed.
4. **Creative review loop** — iterate with Jen. Generate more variants, drop losers, refine. The milestone
   cycles `in_progress` ↔ `blocked` across rounds. Stage stays `reviewing` throughout. Close the loop by
   recording `creative-review-loop=complete` only when Jen says the loop is closed.
5. **Direction lock** — **human gate.** Jen picks the winning variant by ID. The orchestrator never advances
   this milestone on its own. Record `direction-locked=complete` with the selection artifact.
6. **Revisions** — revise the locked direction until every asset matches the Brand OS inputs and the locked
   layout / hierarchy. Record milestone `revisions-complete`.
7. **Export** — export final files in required formats to
   `hub/outputs/company/clients/{client_id}/design-production/`. Record milestone `final-assets-exported` with
   the breadcrumb path.
8. **Handoff** — call `handoff-design-production-to-delivery` with a `handoff_scope` describing what is being
   delivered. Gate refuses unless all six milestones are `complete` and no blockers are open.

## Tools (MCPs under `tools/`)

- `validate-design-production` — read-only gate check
- `record-design-production-milestone` — write milestone status + artifact_path + blockers
- `advance-design-production-stage` — recompute + persist the stage
- `handoff-design-production-to-delivery` — close the phase, write handoff artifact

## External Tool Boundary

Claude Design (or any external renderer) is an executor, not an orchestrator. This workspace calls it via whatever
interface is used at the time (MCP, API, manual paste), receives pixels back, validates against Brand OS, and
stores the validated output. No strategy or brand logic lives in the external tool's prompt or config — only
rendering instructions derived from Brand OS inputs.

## Validators

All checks in `validators/` must pass before marking milestone done. Run
`npm run verify:design-production-smoke` as the end-to-end runtime test.

## Writeback

On completion, run `writeback/` loop with lessons learned about asset selection, drift patterns, and external-tool
reliability.
