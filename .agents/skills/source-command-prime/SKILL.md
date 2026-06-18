---
name: "source-command-prime"
description: "Open a session — load the operating contract and current state, surface open threads, ask Jen what we're working on"
---

# source-command-prime

Use this skill when the user asks to run the migrated source command `prime`.

## Command Template

# /prime

Run this at the start of every session. It is short on purpose.

## What to load (in this order)

1. `AGENTS.md` — already auto-injected by the harness every session. **Do NOT re-read it with the Read tool** — that duplicates ~4k tokens for nothing. Trust the injected copy.
2. `docs/current-state.md` — Jen's priority + the live-services reference table. **Read it fresh with the Read tool** (`/Users/jennifercortez-walters/brandedflow-v2/docs/current-state.md`).
3. **`https://bf-context-stream.onrender.com/sessions/open`** — every in-flight thread (open wraps) so Jen sees them all. Header: `x-bf-api-key: <a value from BF_API_KEYS_JSON in _platform/mcp-server/.env>`.
4. **`https://bf-context-stream.onrender.com/sessions/recent`** — closed wraps across all agents/branches from the last 24h (alias: `/session/recent`). Use `?since=48h` or `?status=all` when needed. Same header.

Optional, on demand only (do NOT load every prime):
- `_platform/foundation/identity/business-info.md` + `personal-info.md` — company/founder facts. Load only when the session's task actually needs them (positioning, copy, pitch work). The product + pillars + role are already in AGENTS.md.
- `https://bf-context-stream.onrender.com/bootstrap` — full orientation. Use when handing context to an external tool. Same header.

Do NOT auto-load every directive. Load the relevant directive when the task lands.

## Skills (light touch)

If a skill *might* apply — even a small chance — use the **Skill** tool and read that skill before you commit to an approach or write a lot of code.

When the work might match an installable pattern from the wider ecosystem (payments, hooks, deploy platforms, document tools, etc.), search with `npx skills find …` or browse [skills.sh](https://skills.sh/).

The operating router and live priorities are already in `AGENTS.md` and `docs/current-state.md` (loaded above). Do not paste long excerpts from them here.

## What to print to Jen

Three things, in plain English. No headers shouting. No ceremony.

1. **Open threads** — list every in-flight session thread from `/sessions/open` with topic + branch + next step. If there are none, say "no open threads."
2. **Recent activity** — bulleted list from `/sessions/recent`: each closed wrap with topic + branch + next-step recommendation. If none in the window, say "no recent closed wraps."
3. **Priority** — the single most important thing right now (from `docs/current-state.md`).
4. **The question** — "What are we working on this session?"

Do NOT print the "what's live" services table. Jen checks Render herself if she cares. Saves her eyes.

That's it. No 5-step operating plan recital. No directive index dump. No rules summary. The contract is `AGENTS.md` + the auto-loaded rules — Jen knows they exist, you don't have to recite them back.

## After Jen answers

When Jen names the session topic, write her answer to `.session-topic.txt` at the repo root (overwrite anything there). Then start the work — load the relevant directive when you reach for the first tool, not before.

If Jen picks up an existing open thread (matches a topic from `/sessions/open`), say so explicitly and don't re-ask the framing.

If Jen's answer is unclear or could be two different things, ask one short clarifier. One. Not five.

## Never do

- Don't claim "operating plan loaded." There's no plan to load.
- Don't ask Jen to "approve" a list of stages. The contract in AGENTS.md is already approved by virtue of being committed.
- Don't print directive paths Jen didn't ask about.
- Don't recite the rule files.
