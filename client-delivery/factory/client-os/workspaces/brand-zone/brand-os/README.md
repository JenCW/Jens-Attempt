# Brand OS — Guided Strategy + Creative Direction Workflow

**Canonical directive:** `foundation/directives/client-delivery/brand-os.md`
**Skill:** `skill.md`
**Workspace directive:** `directive.md`

Brand OS guides Jen through a professional brand strategy + creative direction process for $5M+
custom home builders. It produces one locked creative direction plus 8 derived brand artifacts
that Design Production can render against.

**Brand OS is strategy + controlled creative divergence. It is not a render engine.**
Claude Design (shared execution layer) renders pixels. Brand OS writes briefs and schemas.

## Workflow at a glance

```
Research handoff
    │
    ▼
[1] intake              — 11 topics (Airtable primary, markdown fallback)
[2] strategy-synthesis  — draft strategy from intake + research
[3] strategy-approved   — HUMAN GATE (Jen)
[4] positioning-snapshot
[5] creative-direction-engine — 3–5 directions (default 4)
      ↖ archetype forcing
      ↖ reference-set rotation
      ↖ blandness filter
      ↖ contrast axis validator
      ↖ max 2 regen rounds
[6] jen-review          — hits / push / kill / combine / notes
[7] client-presentation — narrow to ≤3 with Jen's recommendation
[8] direction-locked    — HUMAN GATE (client picks)
[9-14] derive: voice, color, type, imagery, logo, guidelines
[15] quality-gate       — 3 deterministic + 5 human-gated
[16] sign-off           — HUMAN GATE (Jen)
[17] asset-package      — optional export
[18] handoff-to-design-production
    │
    ▼
Design Production (renders variants inside the locked direction)
```

## Directory map

| Path | Purpose |
|---|---|
| `intake/` | 11-topic intake — Airtable + markdown fallback |
| `strategy-synthesis/` | Draft strategy from intake + research |
| `creative-direction-engine/` | 3–5 direction generator + divergence enforcement |
| `jen-review/` | Per-card actions + static HTML card renderer |
| `client-presentation/` | Narrowing + Jen's recommendation |
| `quality-gates/` | 7 checks (3 deterministic + 5 human-gated) |
| `tools/` | Workspace-level orchestration MCPs |
| `validators/` | Stage + schema validation |
| `writeback/` | Lessons-learned loop |

Plus 10 existing output slots (kept for artifact writes):
`strategy-approved/`, `positioning-snapshot/`, `color-system/`, `typography/`, `voice-personality/`,
`imagery-direction/`, `logo-delivered/`, `guidelines-v1/`, `sign-off/`, `asset-package/`.

## Three human gates

1. **`strategy-approved`** — Jen approves the draft strategy before directions are generated.
2. **`direction-locked`** — client picks one of the presented directions. Atomic lock.
3. **`sign-off`** — Jen signs off before handoff to Design Production.

The stage engine never advances these three automatically.

## Caps and thresholds

- Internal directions: **3–5, default 4**
- Client presentation: **≤3 directions** (Jen's call)
- Regeneration rounds: **max 2**, then force lock or require explicit override
- Contrast axis threshold: enforced by `creative-direction-engine/contrast-validator.js`
- Blandness filter: enforced by `creative-direction-engine/blandness-filter/banned-words.json`

## Downstream contract (Design Production)

Design Production reads 8 required artifacts at `clients/{client_id}/brand/{name}.*` and refuses to
advance if any are missing. `asset-package` is optional. This contract is enforced in Design
Production code — Brand OS must not break it.

## Live proxy service (separate concern)

A live Render-deployed proxy UI lives in this directory but is unrelated to the guided workflow.
See `README-proxy.md`. Do not modify proxy files when working on the workflow: `server.js`,
`index.html`, `render.yaml`, `package.json`, `package-lock.json`, `node_modules/`.
