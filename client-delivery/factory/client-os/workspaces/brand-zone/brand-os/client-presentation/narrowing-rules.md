# Narrowing Rules

How Jen cuts a reviewed batch of 3–5 direction cards down to the ≤3 directions the client sees.

## Principle

The client is picking a direction, not voting on taste. Each presented direction must stand on its
own as a complete creative world — not as a variant of the others. If two remaining directions feel
too similar, one must go; we do not present two shades of the same idea.

## Step 1 — Drop kills

Every card Jen marked `kill` in `jen-review.json` is removed. No exceptions.

## Step 2 — Handle combine_with

If a card is marked `combine_with: <other-id>`, produce a merged candidate:

- Merged `concept_name` — Jen's notes, or inherit from the card with `hits`
- Merged `strategic_thesis` — both theses in dialogue, not stitched
- Merged `visual_territory` — the dominant one, noted
- All other fields — inherit from the card with `hits` (if one has `hits`), else from the
  first-listed

The merged candidate replaces both source cards in the ranked set.

## Step 3 — Rank

Ranking priority (top to bottom):

1. Merged candidates where at least one source had `hits`
2. Cards marked `hits`
3. Cards marked `push` (in case Jen wants to keep the conversation open)
4. Anything else

Stop ranking when the set has enough candidates for the cap.

## Step 4 — Cap

Default cap: **3 directions**. Jen may override via `max_directions` param on
`build-presentation.js` to 2 or 4. Hard max is 4 — no more.

## Step 5 — Require a point of view per direction

For each presented direction, `point_of_view` must be non-empty — a one-sentence summary of the
distinct bet this direction makes. If Jen can't articulate a distinct POV for a direction, it's
not ready for client presentation.

## Step 6 — Jen's recommendation

Exactly one direction must have `jen_recommendation: true`. The presentation tool refuses to write
with zero or multiple recommendations.

## What NOT to do

- Do not present 3 variations of the same idea in different colors.
- Do not present directions whose thesis contradicts the locked strategy.
- Do not present a direction Jen couldn't defend if the client challenged it.
- Do not include any card Jen killed "just in case."
