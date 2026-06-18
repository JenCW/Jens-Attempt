# Design Production workspace

Transforms approved Brand OS outputs into polished, client-ready visual assets using external design systems
(e.g. Claude Design). **Orchestration + validation only** — no strategy, no research interpretation, no new claims.

- **Phase ID:** `design-production`
- **Milestone prefix:** `cdf.design.*`
- **Inputs:** Brand OS outputs only (strategy-approved, color-system, typography, voice-personality, imagery-direction,
  logo-delivered, guidelines-v1, asset-package, sign-off).
- **Outputs:** Rendered visual assets → `hub/outputs/company/clients/{client_id}/design-production/`
- **Handoff:** delivery (or portal).
- **Directive:** [`directive.md`](directive.md)
- **Skill:** [`skill.md`](skill.md)

## Stages

`new` → `assets_selected` → `generating` → `reviewing` → `direction_locked` → `validating` → `complete` →
`handoff_complete`

`reviewing` is sticky — the creative review loop may repeat indefinitely before direction is locked.
`direction_locked` only appears once a human (Jen) explicitly marks the `direction-locked` milestone complete.

## Milestones

1. `asset-plan-approved` — asset list + specs confirmed from Brand OS inputs (stakeholder-approved)
2. `variant-batch-generated` — 3–6 distinct variants rendered per asset (layout / visual approach / hierarchy
   differ; strategy does not)
3. `creative-review-loop` — iterative generation + refinement; may repeat
4. `direction-locked` — **human gate.** Jen picks the winning variant. Required before revisions.
5. `revisions-complete` — revision cycles closed; output matches locked direction + Brand OS
6. `final-assets-exported` — final files exported in required formats; breadcrumb recorded

All six are required for handoff.

## Tools

`validate-design-production` · `record-design-production-milestone` · `advance-design-production-stage` ·
`handoff-design-production-to-delivery`

## Validate

```bash
node client-delivery/factory/workspaces/design-production/validators/validate.js
node client-delivery/factory/workspaces/design-production/validators/validate-state.js [client_id]
npm run verify:design-production-smoke
```
