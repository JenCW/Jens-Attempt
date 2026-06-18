---
name: "source-command-log-lesson"
description: "Capture a session note (decision / feature / rationale / lesson) and append it to the log"
---

# source-command-log-lesson

Use this skill when the user asks to run the migrated source command `log-lesson`.

## Command Template

# /log-lesson

Capture a single durable note from the current session and append it to `_platform/foundation/lessons/lessons-log.jsonl` via the validate + append pipeline.

The log holds four kinds of entries — pick the one that fits:

- **decision** — a choice you made, with the why ("we picked X over Y because Z")
- **feature** — something built, what it does + why it exists ("built X to solve Y")
- **rationale** — why a system / approach works the way it does ("the foundation folder lives at _platform/ because…")
- **lesson** — observation from a real failure or surprise ("don't do X again because Y broke")

## What to gather

Required fields (ask Jen if unclear, otherwise infer from conversation):

- **type** — one of `decision` / `feature` / `rationale` / `lesson` (see above)
- **scope** — `specific` (tied to a tool / client / infra) or `general` (a pattern that recurs across contexts)
- **domain** — one short word: `infra`, `sales`, `marketing`, `client-delivery`, `ops`, `brand`, `hub`, etc.
- **title** — 3–8 word headline. Write so the note would surface on a relevant future prompt.
- **lesson** — the body — 1–3 sentences. Concrete, not generic. (Field is named "lesson" for legacy reasons; treat as "body".)
- **tools** — comma-list of tool slugs the note involves (e.g. `twilio,airtable`). Empty array `[]` if none.
- **tags** — comma-list of search tags (e.g. `webhook,timeout`). Empty array `[]` if none.

Auto-fill:
- **date** — today's date in `YYYY-MM-DD` (`date +%Y-%m-%d`)
- **client** — `null` unless Jen names a specific client

## Steps

1. **Pull from conversation first.** Don't ask Jen for info that's already visible in this session. If you have all the fields, just build and append — no need to show a draft for approval.
2. **Build a JSON object** matching the schema (include `type`). Use `jq -nc --arg …` for safe escaping — never hand-construct strings with `{`, `}`, or quotes.
3. **Call the appender** — `.Codex/hooks/append-lesson.sh '<json>'`. It runs `validate-lesson.sh` first; on REJECT it aborts and prints the reason.
4. **Show Jen the result** — either `Appended: <title>` or the rejection reason. If rejected, ask one clarifier, fix the field, retry once.

## Never do

- **Don't paraphrase a directive.** Notes are observations from real work or real failures, not restatements of rules already in `AGENTS.md`.
- **Don't write a note Jen didn't ask for.** `/log-lesson` only fires on her explicit invocation.
- **Don't commit the log change.** The append modifies a tracked file. Jen approves commits.
- **Don't append twice.** If the same note already exists in the log (case-insensitive title match), say so — don't duplicate.
