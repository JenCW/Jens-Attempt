# Brand OS Skill

Workspace: `client-delivery/factory/workspaces/brand-os/`
Inherits governance from: `foundation/directives/client-delivery/brand-os.md`

## What This Skill Does

Guides Jen through a professional brand strategy + creative direction workflow for $5M+ custom home
builders. Converts research + intake into one locked creative direction plus 8 derived brand
artifacts. Never renders pixels — Claude Design (shared layer) does that.

## When to Invoke

When a client reaches `cdf.brand.*` milestones — typically after Research handoff is complete and
before Design Production intake.

## Flow (10 steps, 18 milestones)

1. **Intake** — collect 11 topics (Airtable primary, markdown fallback). Refuse downstream work if
   any topic is missing. Record `cdf.brand.intake` complete with artifact path.

2. **Strategy synthesis** — run `strategy-synthesis/tools/synthesize-strategy.js` against intake +
   Research outputs. Produces 9 strategy fields: positioning, differentiator, tagline direction,
   trust signals, offer framing, audience tension, market gap, brand promise, messaging hierarchy.
   Tone + personality live in the downstream `voice-personality` artifact (derived from locked
   direction). Visual direction lives in the Creative Direction Engine cards (not in strategy).
   Record `cdf.brand.strategy-synthesized`.

3. **Strategy approval (human gate)** — Jen reviews the draft. On approval, write
   `strategy-approved.*` and record `cdf.brand.strategy-approved=complete`. Then derive the
   positioning snapshot and record `cdf.brand.positioning-snapshot=complete`.

4. **Creative Direction Engine** — generate 3–5 direction cards (default N=4). Each card contains
   concept name, strategic thesis, emotional tone, visual territory, website direction, logo
   direction, typography direction, color/material cues, sample tagline/narrative, why-it-fits,
   why-it-stands-out. Divergence is enforced by archetype forcing, reference-set rotation, blandness
   filter, and contrast axis validator. On fail: regenerate (max 2 rounds). Record
   `cdf.brand.directions-generated`.

5. **Jen review** — Jen marks each card: `hits`, `push`, `kill`, `combine-with:<id>`, or `notes`.
   Review schema lives in `jen-review/schema.json`. Static HTML cards rendered by
   `jen-review/render-cards.js` for workspace review (Hub UI comes later). Record
   `cdf.brand.jen-review`. If Jen's review requests regeneration, loop back to step 4 (max 2).

6. **Client presentation** — narrow to ≤3 directions (default 3, Jen's call). Each carries a clear
   point of view and Jen's recommendation flag. Client is picking a direction, not voting on taste.
   Record `cdf.brand.client-presentation`.

7. **Direction lock (human gate)** — client picks one. `tools/lock-direction.js` atomically writes
   `direction-locked.json` with positioning, tone, visual direction, messaging hierarchy, website
   direction, logo direction, and design rules. Writes an Airtable approval record (per canonical
   `docs/branding-os.md § Required Outputs`) — field map pending live-schema lookup per
   AIRTABLE_SCHEMA_IS_LIVE-FIRST rule. Record `cdf.brand.direction-locked=complete`.

8. **Artifact derivation** — derive voice-personality, color-system, typography, imagery-direction,
   logo-delivered (logo rendered by Claude Design from brief), guidelines-v1 from the locked
   direction. Each derivation is a separate milestone; each artifact must trace to the locked
   direction. `guidelines-v1` compiles the 8 Asset Generation Layer sub-sections per
   `docs/branding-os.md`: tone rules, messaging blocks, design tokens, offer language, CTA rules,
   trust language, content rules, usage guardrails. Record milestones 9–14.

9. **Quality gate** — run `quality-gates/checks.js`. Three deterministic checks (true / complete /
   extensible) auto-run. Five human-gated checks (ownable / different / high-end / builder-respect
   / standout) surfaced for Jen to answer. Gate fails if any deterministic check fails or Jen
   answers `no` on any human-gated. Record `cdf.brand.quality-gate-passed`.

10. **Sign-off + handoff (human gate)** — Jen signs off. `handoff-brand-os-to-design-production.js`
    writes `brand-os-handoff.json` with the locked direction + paths to the 8 required Design
    Production inputs. Record `cdf.brand.sign-off=complete` and
    `cdf.brand.handoff-to-design-production=complete`.

## Tools (MCPs under `tools/` and subphase `*/tools/`)

Workspace-level:

- `validate-brand-os` — read-only gate check (stage + milestones + input contract)
- `record-brand-os-milestone` — write milestone status + artifact_path + blockers
- `advance-brand-os-stage` — recompute + persist stage
- `lock-direction` — atomic direction-lock writer
- `handoff-brand-os-to-design-production` — close phase + write handoff artifact

Subphase:

- `intake/tools/collect-intake` — pull from Airtable or read markdown fallback
- `strategy-synthesis/tools/synthesize-strategy` — draft strategy from intake + research
- `creative-direction-engine/tools/generate-directions` — call Claude Design, enforce divergence
- `jen-review/tools/record-review` — write per-card actions
- `client-presentation/tools/build-presentation` — narrow + attach Jen's recommendation

## External Tool Boundary

Claude Design (shared execution layer) is called twice in this workflow:

1. From `creative-direction-engine/tools/generate-directions` — renders sample visual tokens per
   direction (color palette snapshot, type pairing preview, logo sketch). Brief is derived from
   strategy + archetype + reference set. No strategy authority.
2. From within `cdf.brand.logo-delivered` derivation — renders the final logo from the logo brief.
   Brief is derived from the locked direction. No strategy authority.

Claude Design does not live in this workspace. It's a shared execution layer.

## Validators

All checks in `validators/` must pass before marking milestone done. Run
`npm run verify:brand-os-smoke` as the end-to-end runtime test.

## Writeback

On completion, run `writeback/` loop with lessons learned about intake drift, direction divergence
failures, archetype fatigue, reference-set exhaustion, and human-gate friction.
