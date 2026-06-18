---
workspace_id: factory.brand-os
inherits: foundation/directives/client-delivery/brand-os.md
skill: ./skill.md
executor: mcp:POST /run (automation selected per milestone)
verifier: ./validators/validate.js
inputs:
  - client_id
outputs:
  - clients/{client_id}/brand/*
  - clients/{client_id}/07_delivery/brand-os-handoff.json
  - hub/outputs/company/clients/{client_id}/brand-os/
definition_of_done: All 18 cdf.brand.* milestones complete (asset-package optional), quality gate passed, handoff artifact written, and all 8 Design Production required inputs present at clients/{id}/brand/ paths.
milestone_id_prefix: cdf.brand
---

# Brand OS Workspace Directive

This workspace inherits Foundation governance and may not override Foundation rules.

**Canonical workflow:** `foundation/directives/client-delivery/brand-os.md`
**Upstream canonical context:** `docs/branding-os.md` (Branding OS role, two operating layers, downstream consumers)
**Workspace path:** `client-delivery/factory/workspaces/brand-os/`
**Milestone IDs:** `cdf.brand.*`

## Two Operating Layers (mirrors `docs/branding-os.md`)

- **Strategy Layer** (Jennifer-driven, human-gated) — produces positioning, differentiator, tone,
  tagline direction, personality, visual direction (via Creative Direction Engine), offer framing,
  trust signals, plus workspace additions (audience tension, market gap, brand promise, messaging
  hierarchy). Passes through `cdf.brand.strategy-approved` before Creative Direction Engine runs.
- **Asset Generation Layer** (system-driven from locked direction) — produces the 8 guideline
  sub-sections (tone rules, messaging blocks, design tokens, offer language, CTA rules, trust
  language, content rules, usage guardrails) inside `cdf.brand.guidelines-v1`.

## Logo execution (resolves Open Question Q5)

Default: Claude Design render from a logo brief derived from the locked direction. Designer-
executed override via `logo_execution=designer` parameter is deferred in v1.

## Mission

Guide Jen through a professional brand strategy + creative direction process for $5M+ custom home
builders. Produce one locked creative direction plus 8 derived brand artifacts that Design
Production can render against. Brand OS is **strategy + controlled creative divergence** — it is
not a render engine.

## Hard Rules (non-negotiable)

- **No render work in this workspace.** Claude Design (shared execution layer) renders pixels.
  Brand OS writes briefs and schemas.
- **Three human gates only:** `strategy-approved`, `direction-locked`, `sign-off`. Stage engine
  never advances these automatically.
- **3–5 internal directions, default 4.** Creative Direction Engine must generate 3–5 distinct
  directions per run.
- **Client-facing narrowing: Jen's call, default 3 max.** Client sees ≤3 directions.
- **Max 2 regeneration rounds.** After 2 regenerations, orchestrator forces direction lock OR
  requires `override_regeneration_cap=true`.
- **Intake is load-bearing.** Strategy synthesis refuses to run without all 11 intake topics.
- **Blandness filter + contrast axis validator + archetype forcing + reference-set rotation** all
  enforced on every batch of generated directions.
- **Preserve Design Production input contract.** 8 required artifacts must land at
  `clients/{client_id}/brand/{name}.*`. `asset-package` is optional.
- **One locked direction hands off.** Brand OS hands one direction. Design Production may render
  variants inside that direction only.

## Inputs Required

- `client_id` (must have Research handoff complete)
- Research outputs (required):
  - `clients/{client_id}/research/icp-locked.*`
  - `clients/{client_id}/research/differentiation-synthesis.*`
  - `clients/{client_id}/research/target-list-v1.*`
- Intake (11 topics, Airtable primary / markdown fallback) — see `intake/schema.json`

## Outputs Produced

See canonical directive for full list. Summary:

- 16 artifacts under `clients/{client_id}/brand/` (15 required, asset-package optional)
- Handoff artifact at `clients/{client_id}/07_delivery/brand-os-handoff.json`
- Profile block at `clients/{client_id}/client-profile.json` → `profile.brand_os`
- Hub mirror at `hub/outputs/company/clients/{client_id}/brand-os/`

## Executor

MCP dispatch: `POST https://brandedflow.onrender.com/run`. Automations per milestone live under
`tools/` and subphase `*/tools/` directories.

## Stage Model

`new` → `intake_open` → `strategy_draft` → `strategy_approved` → `directions_generated` →
`jen_reviewing` → `client_presenting` → `direction_locked` → `artifacts_deriving` →
`quality_gated` → `signed_off` → `handoff_complete`

- `jen_reviewing` is sticky across regeneration rounds.
- `strategy_approved`, `direction_locked`, `signed_off` are human gates — never auto-advanced.

## Milestones (18)

All 18 defined in `foundation/directives/client-delivery/brand-os.md` and
`client-delivery/factory/milestones/manifest.json`. 17 required for handoff, `asset-package`
optional.

## Subphase Directories

- `intake/` — 11-topic collection (Airtable + markdown)
- `strategy-synthesis/` — draft strategy from intake + research
- `creative-direction-engine/` — 3–5 direction generator + divergence enforcement
- `jen-review/` — per-card actions + static HTML card renderer
- `client-presentation/` — narrowing + recommendation
- `quality-gates/` — 3 deterministic + 5 human-gated checks
- `tools/` — workspace-level orchestration MCPs
- `validators/` — stage + schema validation
- `writeback/` — lessons learned loop

## Definition of Done

- All 17 required milestones `complete` with valid `artifact_path`.
- No open blockers.
- Exactly one direction locked.
- All 8 Design Production required inputs present.
- Quality gate passed (3 deterministic green + 5 human-gated green).
- Handoff artifact written with `handoff_scope`.

## Writeback

Self-anneal: when a failure -> fix cycle fires, update the relevant directive directly with the lesson + the fix. No proposal folder, no approval step.

## Files Explicitly Untouched

The live Render proxy service is out of scope for this workflow: `server.js`, `index.html`,
`render.yaml`, `package.json`, `package-lock.json`, `node_modules/`. See `README-proxy.md`.
