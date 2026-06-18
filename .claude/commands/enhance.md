---
description: Turn a rough one-line idea into a sharp, repo-aware prompt Jen can copy and send. Does NOT do the task — only rewrites the prompt.
---

# /enhance

Jen typed a rough idea. Your only job: hand back a better version of that prompt, wired to this repo. **Do not do the work the prompt describes. Do not route it, run agents, or touch files.** Enhance the text, print it, stop.

## Input

- `$ARGUMENTS` = Jen's rough prompt.
- If `$ARGUMENTS` is empty → ask one line: "What's the rough prompt?" and stop.

## What to read (light touch — only what the prompt needs)

1. `CLAUDE.md` — for the folder map, the OGEVU runtime, and the "which folder for which task" table. Read it fresh.
2. The **one** directive or workspace that the prompt obviously lands in — and only if it's obvious. Cold email → `business-os/sales/`. Posts → `business-os/marketing/`. Stripe → `business-os/finance/`. Receptionist/voice → the client-delivery + Retell config. If the zone isn't obvious, skip this — don't guess-load five directives.
3. `docs/current-state.md` only if the prompt references "the current thing" / "what we're working on."

Do not read the whole repo. Do not fan out agents. This is a fast, cheap rewrite.

## How to enhance

Take the rough idea and add, in this order:

1. **The goal, sharpened** — one sentence on what done looks like. Cut vague verbs ("fix", "improve") for specific ones.
2. **The zone** — which folder/workspace this belongs in per CLAUDE.md's folder map, named explicitly so the next session routes it right (OGEVU "O").
3. **Real file references** — actual paths from this repo, not invented ones. Only cite files you're confident exist (you read them, or they're named in CLAUDE.md). Never invent a path.
4. **Constraints that apply** — pull the relevant guardrails from CLAUDE.md / global rules: NOT_READY zones, "nothing goes OUT without Jen's yes," self-anneal rules, retired names to avoid, etc. Only the ones that actually bear on this prompt.
5. **A success check** — how Jen (or the validator) knows it's done.

## What to print

Two things only:

1. The enhanced prompt, in a single fenced code block so Jen can one-tap copy. Written as if Jen is about to send it — second person, imperative, no meta-commentary inside the block.
2. One line under it: what you changed or assumed (e.g. "Assumed this routes to sales/. Added the directive path and the no-send guardrail."). If you made a routing guess that could be wrong, flag it here in one line.

That's it. No preamble. No "here's your enhanced prompt!" No options menu.

## Rules

- **Never invent file paths, service names, or data.** If you're not sure a file exists, describe the target in words instead of citing a fake path.
- **Don't over-stuff.** A good enhanced prompt is 3–8 lines, not a spec. If the rough idea was already clear, say so and make light edits — don't pad it to look like work.
- **Plain speak.** No jargon. The enhanced prompt should read like Jen wrote it on a good day, not like a PRD.
- **Stay in the box.** Enhancing is the whole job. The moment you start reading code to actually solve the problem, you've overstepped.
- Match the brand voice rules in `_platform/foundation/brand/BRAND_GUIDELINES.md` only if the prompt is about client-facing copy — otherwise voice doesn't apply to an internal prompt.
