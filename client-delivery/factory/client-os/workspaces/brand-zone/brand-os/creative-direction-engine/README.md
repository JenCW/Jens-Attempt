# Creative Direction Engine

Generates 3–5 distinct, high-contrast creative directions from an approved strategy. This is the
piece that defends against bland, category-default output.

## Caps

- **Generates 3–5 directions per run. Default 4.** Anything outside that range is refused.
- **Max 2 regeneration rounds.** After 2 rounds, the orchestrator forces direction lock OR requires
  `override_regeneration_cap=true`.

## Divergence enforcement (four mechanisms)

1. **Archetype forcing** — each direction anchors on a distinct archetype from `archetypes/catalog.json`.
   No two directions in a batch share an archetype.
2. **Reference-set rotation** — each direction pulls from a distinct reference set from
   `reference-sets/catalog.json`. No two directions in a batch share a reference set.
3. **Blandness filter** — `blandness-filter/banned-words.json` lists the custom-home-builder defaults
   that kill distinctiveness ("luxury," "timeless," "craftsmanship," "dream home," etc.). A direction
   card that uses >3 banned tokens total fails verification.
4. **Contrast axis validator** — `contrast-validator.js` checks that the batch passes the
   archetype + reference-set uniqueness rules. Deeper per-axis scoring (tone/visual/narrative/palette/
   typography) is layered on top as the catalog matures.

## Direction card schema (per direction)

Each card contains:

- `id` — stable direction id (e.g. `dir-001`)
- `concept_name` — short, distinctive
- `archetype` — from `archetypes/catalog.json`
- `reference_set` — from `reference-sets/catalog.json`
- `strategic_thesis` — one-paragraph argument for why this direction fits the strategy
- `emotional_tone` — 3–5 tone descriptors + do/don't
- `visual_territory` — palette cues, material language, texture, imagery style
- `website_direction` — IA mood, hero treatment, page rhythm, interaction feel
- `logo_direction` — construction logic, mark style, wordmark treatment
- `typography_direction` — display + body pairing principles
- `color_material_cues` — named palette + material list
- `sample_tagline_or_narrative` — example lines (not final copy)
- `why_it_fits_this_builder` — trace to intake + strategy
- `why_it_stands_out_in_market` — contrast to category defaults
- `who_this_wins` — client type this direction attracts
- `who_this_loses` — honest trade-off about who this direction won't land with

## External tool boundary

`tools/generate-directions.js` is the orchestrator-callable tool. It validates preconditions,
assembles the brief, and returns the schema + divergence constraints. Pixel-level rendering (e.g.
sample color swatches or logo sketches per direction) is performed by Claude Design — the shared
execution layer — via a creative brief. No strategy authority leaves this workspace.

## Outputs

- `clients/{client_id}/brand/direction-cards.json` — the full 3–5 card batch with provenance

## Regeneration behavior

If Jen's review (see `../jen-review/`) requests regeneration, the runner bumps
`profile.brand_os.regeneration_rounds`. At round 3, the runner refuses unless the orchestrator passes
`override_regeneration_cap=true`.
