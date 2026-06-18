# Quality Gates

7 checks that run at milestone `cdf.brand.quality-gate-passed`. 3 are deterministic (code runs
them). 4 are human-gated (Jen answers yes/no).

## The 7 checks

### Deterministic (run by `checks.js`)

1. **True** — every claim in the strategy + locked direction traces back to an intake field or a
   Research artifact. `checks.js` walks the strategy-approved JSON and direction-locked JSON,
   verifying each field has a non-empty `trace` entry that names its source.
2. **Complete** — all 6 derived artifacts exist at `clients/{id}/brand/`: voice-personality,
   color-system, typography, imagery-direction, logo-delivered, guidelines-v1. File extensions
   wildcarded. Missing = fail.
3. **Extensible** — the locked direction maps to 4 downstream surfaces with named section keys in
   `direction-locked.json`: `extensibility.website_ia_mood`, `extensibility.logo_construction_logic`,
   `extensibility.guideline_sections[]`, `extensibility.template_surfaces[] (email + social)`.
   Missing any key = fail.

### Human-gated (Jen answers)

4. **Ownable** — does the builder's team feel ownership, not generic paste?
5. **Different** — is this materially different from competitor builders' brands?
6. **High-end enough** — reads as $5M+ custom home builder, not mid-market?
7. **Builder-respect** — would a $5M+ builder respect this as premium work?

(The original 8th check, "Standout," is collapsed into "Different" — they test the same thing
from two angles; keeping both produces double-yes/no fatigue.)

## Gate behavior

The gate passes when:

- All 3 deterministic checks PASS, AND
- All 4 human-gated checks answered `yes`.

Any deterministic FAIL → gate refused, return list of failures.
Any human-gated `no` → gate refused, surface Jen's reasoning as a blocker.

## Outputs

- `clients/{client_id}/brand/quality-gate.json` — full check results + human answers + timestamps.

## Tools

`checks.js` is a library — it exposes `runDeterministicChecks(clientId)` and
`validateHumanGatedAnswers(answers)`. It's called from the `record-brand-os-milestone` tool when
the orchestrator records `cdf.brand.quality-gate-passed`.
