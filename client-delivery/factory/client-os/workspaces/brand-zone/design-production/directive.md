# Design Production Directive

This workspace inherits Foundation governance and may not override Foundation rules.

Inherits from: `foundation/directives/operating-contract.md`
Workspace: `client-delivery/factory/workspaces/design-production/`
Milestone IDs: `cdf.design.*`

## Mission

Render approved Brand OS outputs into polished, client-ready visual assets using external design systems
(e.g. Claude Design). Orchestration + validation only.

## Hard Rules (non-negotiable)

- **No strategy decisions.** Brand strategy is locked upstream.
- **No research interpretation.** Research is locked upstream.
- **No new claims.** Do not invent positioning, tone, voice, color, or type decisions. Only render what Brand OS
  defines.
- **Must validate against Brand OS inputs.** Every asset traces to a Brand OS artifact.
- **External tools are rendering only.** Tools like Claude Design produce pixels; this workspace does not embed
  their logic, strategy, or defaults.
- **No single-pass generation.** Every asset requires a batch of **3–6 distinct variants** before any direction
  can be locked.
- **Variants must differ in layout, visual approach, and hierarchy — not in strategy, messaging, or positioning.**
  A batch of 4 variants with the same layout and different colors is not a variant batch.
- **No new messaging or positioning may be introduced** at any milestone. Copy, voice, and positioning are frozen
  upstream in Brand OS.
- **direction-locked is a human gate.** The system never advances it automatically. Only an explicit human
  (Jen) call to the record MCP may set this milestone to `complete`.
- **creative-review-loop may repeat indefinitely.** Stage stays `reviewing` while it cycles. The loop closes
  only when Jen signals it.

## Inputs Required

- `client_id` (must have brand-os handoff complete)
- Brand OS outputs (required, all present — **enforced in code**):
  - `clients/{client_id}/brand/strategy-approved.*`
  - `clients/{client_id}/brand/color-system.*`
  - `clients/{client_id}/brand/typography.*`
  - `clients/{client_id}/brand/voice-personality.*`
  - `clients/{client_id}/brand/imagery-direction.*`
  - `clients/{client_id}/brand/logo-delivered.*`
  - `clients/{client_id}/brand/guidelines-v1.*`
  - `clients/{client_id}/brand/sign-off.*`
- Brand OS outputs (optional — reported if present, never block):
  - `clients/{client_id}/brand/asset-package.*`

**Code-enforced gate:** `record-design-production-milestone` refuses to mark `asset-plan-approved` as `complete`
unless every required Brand OS input file exists at the path above (extension wildcarded — `<name>.*` matches any
extension). `validate-design-production` surfaces missing inputs in its response. `validators/validate-state.js`
FAILS the state check if `asset-plan-approved` is recorded `complete` in the profile but any required input file
is absent (drift detection).

If any required Brand OS input is missing, the workspace refuses to move past `asset-plan-approved=in_progress`:
ask the orchestrator to route back to brand-os.

## Outputs Produced

- Visual assets (one-pagers, slide decks, mockups, social cards, etc.) →
  `hub/outputs/company/clients/{client_id}/design-production/`
- Client-side artifacts (proof JSON, export manifests) → `clients/{client_id}/design-production/`
- Stage + milestone state → `clients/{client_id}/client-profile.json` → `profile.design_production`
- Handoff artifact → `clients/{client_id}/07_delivery/design-production-handoff.json`

## Executor

Rendering is performed by external design systems (Claude Design, Figma exports, or similar). This workspace only
orchestrates and validates. MCP dispatch: `POST https://brandedflow.onrender.com/run`.

Do NOT embed rendering logic in this workspace. Always route pixel generation to the external tool, then validate
its output against Brand OS inputs.

## Stage Model

`new` → `assets_selected` → `generating` → `reviewing` → `direction_locked` → `validating` → `complete` →
`handoff_complete`

- `reviewing` is sticky across repeated review rounds. The stage stays `reviewing` until `direction-locked` is
  explicitly marked `complete`.
- `direction_locked` is never set by stage-engine heuristics — it only reflects a recorded `direction-locked`
  milestone that a human set to `complete`.

## Milestones (all required for handoff)

1. `asset-plan-approved` — plan of assets to produce, specs per asset, stakeholder-approved (human gate)
2. `variant-batch-generated` — external tool renders **3–6 distinct variants** per asset (layout / visual
   approach / hierarchy differ; strategy does not)
3. `creative-review-loop` — iterative generation + refinement; may repeat indefinitely
4. `direction-locked` — **human gate.** Jen selects the winning variant. Required before revisions.
5. `revisions-complete` — revision cycles closed, every asset matches the locked direction + Brand OS
6. `final-assets-exported` — final files exported in required formats, breadcrumb recorded

## Definition of Done

- All six `cdf.design.*` milestones `complete` with `artifact_path` pointing to proof.
- No open blockers.
- Variant batch had 3–6 distinct directions before any direction was locked.
- Direction was locked by an explicit human call, not inferred.
- Every asset traces to a Brand OS input (no drift — asset content matches strategy, color, type, voice, imagery
  direction exactly).
- Handoff artifact written with `handoff_scope` describing what is being delivered.

## Writeback

See `writeback/`. Improvements to the pattern write to `foundation/directives/client-delivery/`.
