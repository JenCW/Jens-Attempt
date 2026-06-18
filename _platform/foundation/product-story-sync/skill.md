# Skill — Product Story Sync

**Version:** 1.0.0
**Last updated:** 2026-06-17

The how. The rules, the locked truth, and the watched-file list live in the directive (`../directives/09-product-story-sync.md`). This is the procedure.

## Trigger
Run when any of these happen:
- Jen changes what the product is or who it's for.
- A canonical file is edited in a way that touches product/ICP language.
- A drift check (e.g. on `/wrap`) flags a watched file that no longer matches the locked truth.

## Steps
1. **Load the truth.** Read "The locked truth" block in the directive. That is the single source — not your memory, not an older file.
2. **Read every watched file whole.** All on the directive's list. Filename is not behavior — read the contents.
3. **Diff each against the truth.** For each file, list the exact lines that contradict the locked product/ICP story (stale framing, retired names, piecemeal language, wrong ICP, invented pricing).
4. **Edit minimally.** Change only the contradicting lines. Do not restructure, reformat, or "improve" anything else. Preserve load-bearing lines (pointers, paths, frontmatter, code blocks, the OGEVU framing).
5. **Re-scan for retired terms** across all watched files (see Known failure modes for the blocklist). Zero hits required.
6. **Hand to the validator.** Pass/fail per file against the directive's validation rules.
7. **On pass:** update `docs/current-state.md` Priority, append to `lessons.md` + `writeback.md`, surface the diff to Jen. Nothing commits or pushes without her explicit yes.

## Drift check (lightweight — for /wrap or a scheduled run)
For each watched file, grep for the retired-term blocklist and for the current product/ICP anchors ("5-pillar", "residential remodelers", the five pillar names). Any retired hit, or any watched file missing the product anchor, = drift → run the full sync above.

## Output format
A short report:
- Files checked (count) + which drifted.
- Per drifted file: the contradicting lines and the corrected lines (diff).
- Retired-term scan result (must be zero).
- What still needs Jen: commit/push approval; any genuinely new positioning that isn't a self-anneal.

## Known failure modes
- **A watched surface isn't on the list** → it drifts silently. This is the exact bug that created this workspace (the bootstrap was never listed). Fix: when you find a product-truth surface not on the directive's list, add it to the directive (self-anneal) before finishing.
- **Duplicating the directive** into the workspace → the copy drifts. Fix: the directive has ONE home (`directives/09-product-story-sync.md`); the workspace points to it.
- **Inventing pricing** to "complete" a file → never. Pricing stays TBD until Jen sets it.
- **Reformatting while syncing** → out of scope. Change only contradicting lines.
- **Retired-term blocklist:** the single source is the directive's "Retired — never as current" list (`../directives/09-product-story-sync.md`). Don't keep a second copy here — if a term is added, add it there. The `/wrap` drift grep mirrors that list in regex form; update the two in lockstep.
