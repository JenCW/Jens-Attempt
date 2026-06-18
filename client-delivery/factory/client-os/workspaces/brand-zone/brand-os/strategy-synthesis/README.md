# Strategy Synthesis

Turns the 11-topic intake + Research outputs into a draft strategy that Jen reviews and approves.

## What it produces

Nine strategy fields (all required before `cdf.brand.strategy-synthesized` can be marked complete).
The canonical `docs/branding-os.md § Strategy Layer` names 8 outputs; of those, tone + personality
live downstream in `voice-personality.*` and visual direction is produced by the Creative Direction
Engine. What remains in strategy: **5 canonical fields** (positioning, differentiator, tagline
direction, trust signals, offer framing) plus **4 workspace additions** (audience tension, market
gap, brand promise, messaging hierarchy):

1. **positioning** — the market position claim (what they are, for whom, against what)
2. **differentiator** — the thing only this builder can credibly say
3. **tagline direction** — intent-level direction for the tagline (not final copy)
4. **trust signals** — what makes this builder credible to the right client
5. **offer framing** — how the core offer is named, shaped, and priced
6. **audience tension** — the emotional tension the ideal client carries into the project
7. **market gap** — what the category is missing that this builder fills
8. **brand promise** — the durable commitment from brand to client
9. **messaging hierarchy** — primary message, supporting pillars (3), proof per pillar

## Inputs required (gate refuses without these)

- `clients/{client_id}/brand/intake.json` with all 11 topics populated
- `clients/{client_id}/research/icp-locked.*`
- `clients/{client_id}/research/differentiation-synthesis.*`
- `clients/{client_id}/research/target-list-v1.*`

## How the tool works

`tools/synthesize-strategy.js` validates preconditions, loads intake + research, and writes a
`strategy-draft.json` with the 7 fields as structured slots. The creative synthesis itself is
performed by the orchestrator (Claude) from the assembled inputs — the tool establishes the
schema and traces every draft field back to source inputs so approval can check the trace.

## Outputs

- `clients/{client_id}/brand/strategy-draft.json` — 7-field draft with provenance

## Downstream

After Jen approves the draft (human gate), `strategy-approved.*` is written and
`positioning-snapshot.*` is derived.
