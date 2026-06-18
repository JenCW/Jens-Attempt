# business-os/marketing

Last updated: 2026-05-07

## What this room is

The Marketing OS. Daily content drafting, scheduling, and publishing for branded+Flow's own brand visibility. Voice rules in operating-contract §12.

## Daily job

1. Pull recent topics and the active playbook (`playbooks.js`).
2. Draft a post (Anthropic) in brand voice.
3. Save the draft to `outputs/`.
4. Wait for Jen's yes. Then schedule through the social scheduler (Late or Blotato — Phase 2.4 decision).
5. Write run results to `writeback/` and Airtable.

## Files in this room

| File | Job |
|---|---|
| `run.js` | Main daily entry point |
| `directive.md` | What this dept must achieve |
| `skill.md` | How to write in branded+Flow voice |
| `playbooks.js` | Post types + cadence |
| `responsibilities.md` | What this OS owns vs. what Jen owns |
| `verify-weekly-flow.mjs` | Weekly content cadence check |
| `outputs/` | Generated drafts (per-day folders) |
| `source-material/` | Reference content (case studies, voice samples) |
| `validators/` | On-brand check before publish |
| `writeback/` | Daily status.json + counts |
| `skills/` | Reusable patterns |

## Where data flows

- **In:** Airtable content topics, source-material, prior posts.
- **Through:** Anthropic writes the drafts. The validator checks voice.
- **Out:** Approved post → social scheduler → published. Drafts → `outputs/`. Status → `writeback/`.

## Boundary

- No post goes live without Jen's yes.
- The validator catches the voice-blocklist words from operating-contract §12 (elevate, unlock, seamless, bespoke, transform, leverage, ecosystem, cutting-edge, tailored solutions, empower).
- The weekly flow check makes sure cadence isn't slipping.

## Read first

1. `directive.md`
2. `skill.md` for branded+Flow voice
3. Latest `outputs/`
