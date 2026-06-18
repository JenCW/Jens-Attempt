---
name: "source-command-wrap"
description: "Close a session — surface lessons, append approved ones to the log, post wrap to BF-Signal, update current-state, echo end-of-task"
---

# source-command-wrap

Use this skill when the user asks to run the migrated source command `wrap`.

## Command Template

# /wrap

Run at the end of every working session. Short on purpose.

## Exit checklist (before lessons + POST)

Same spirit as the Stop-hook reminder: thin hooks, **you** do the ritual here.

- **Claims** — Do not say complete, fixed, or passing without evidence. Name what ran (tests, curl, typecheck, lint, etc.) or who confirmed.
- **Touched code** — One short simplify/refactor pass on files you changed, only where it removes real noise (not unrelated cleanup).
- **Format/lint** — Run the nearest real check the repo has (`package.json` scripts or your usual formatter/linter). Say what ran, or say honestly that nothing applied.
- **BF-Signal JSON** — Step 4 maps this session into: `topic`, `branch`, `status` (`open` \| `closed`), `completed` (verified bullets belong here), `next_session`, `lessons` (titles from Step 2).

If this turn was inspect-only, say that explicitly; still be honest about any factual claims.

## Decide: open or closed

Before anything else, decide whether this session's thread is **closed** or **still open**:

- **closed** — work wrapped up. Next action would be a new thread.
- **open** — work still in flight. Coming back to this thread later. The next-session line is the pick-up point.

Multiple open threads can exist (one per branch / topic). Each shows up on `/sessions/open`.

## Step 1 — Identify candidate notes

Scan this session's conversation. Surface anything worth capturing in one of four buckets:

- **Decision** — a choice made, with the why ("we picked X over Y because Z")
- **Feature** — something built, what it does + why it exists ("built X to do Y because Z")
- **Rationale** — why a system / approach works the way it does ("the foundation folder lives at `_platform/` because…")
- **Lesson** — observation from a real failure or surprise ("don't do X again; here's what broke")

Triggers worth catching — non-exhaustive:
- A choice was made and the reasoning is non-obvious (decision / rationale)
- Something new was built or a structure changed (feature)
- Jen corrected the same misunderstanding twice (lesson)
- A draft was edited 3+ times in the same direction (lesson)
- A live system surprised you (lesson)
- A non-obvious bash/jq/git/Render/Airtable/n8n quirk had to be figured out (lesson)

If nothing surfaces, say **"no candidate notes"** and skip to Step 3.

For each candidate, draft it in plain language so Jen can read fast:
- **Type** — `decision` / `feature` / `rationale` / `lesson`
- **Title** — 3–8 words
- **Body** — 1–3 sentences. Concrete, not generic.
- **Scope** — `specific` (tied to a tool/client/infra) or `general` (a pattern that recurs)
- **Domain** — `infra`, `sales`, `marketing`, `client-delivery`, `ops`, `brand`, `hub`, etc.
- **Tools / tags** — short lists, `[]` if none.

## Step 2 — Append each note

For each candidate, just append it. No approval gate. If you correctly identified it as a decision / feature / rationale / lesson, it is one — appending is the right action.

For each candidate:

1. Build the JSON via `jq -nc --arg ...` (safe escaping for `{`, `}`, `|`, quotes). Include the `type` field.
2. Call `.Codex/hooks/append-lesson.sh '<json>'`.
3. Show Jen the result — `Appended: <title>` per entry, or the rejection reason if validate-lesson.sh rejected. On rejection, fix the field and retry once.

If you appended something Jen later disagrees with, she removes the line from `lessons-log.jsonl` herself. No upfront permission required.

Track the count of successful appends — Step 6 reports it.

## Step 3 — Capture wrap payload

Five fields. From git + conversation. Plain bullets, no fluff.

### Topic and branch
Short slug (`hub-questionnaire-status-list`, `proposals-stripe-webhook`) and `git branch --show-current`.

### What changed
`git log --oneline <session-start>..HEAD` plus `git status --short`. Summarize:
- added / modified / removed
- which deployed services are affected
- staged / uncommitted / unpushed status

### What passed
Per meaningful change, name the proof — test output, curl status, Jen said yes. If nothing was verified, say so. **No claim of done without proof.**

### Next-session line
One concrete pick-up step.

### What Jen has to do
Numbered list of clicks / decisions / approvals. If nothing — say "nothing pending."

## Step 4 — POST wrap to BF-Signal

```
POST https://bf-context-stream.onrender.com/session/wrap
Header: x-bf-api-key: <key from _platform/mcp-server/.env>
Body:
{
  "topic": "<slug>",
  "branch": "<branch>",
  "status": "open" | "closed",
  "completed": ["<bullet>", "<bullet>"],
  "next_session": "<one-line>",
  "lessons": ["<titles of lessons appended in Step 2>"]
}
```

If `status: "closed"` and the same `branch` has an existing `open` row, that row auto-supersedes.

**Verify the POST returned 200.** Surface the response body verbatim if not. Don't claim the wrap landed when it didn't.

## Step 5 — Update `docs/current-state.md` (if repo access)

Replace three sections:
- **Priority** — what's still most important
- **Last session** — short paragraph of what happened
- **Next action** — concrete first step for next session

**Verify state from source before you write it — never narrate it from memory.** Every claim about push / deploy / commit status must be read from the actual source at write-time, because the doc is written last and the state may have changed since mid-session:
- "pushed" / "not pushed" → run `git log --oneline origin/<branch>` and confirm the SHA is (or isn't) there. Don't write "not yet pushed" from memory.
- "committed" → `git log --oneline -1` shows the SHA.
- "deployed" / "live" → the deploy URL responded, or Netlify/Render shows the deploy. Otherwise write "deploy unconfirmed."
- Do this step **last**, after any push/deploy this session, so the doc captures the end state — not a mid-session snapshot.

Keep under 100 lines. Prune older sessions if it grows.

If repo access is missing (rare — running in a sandboxed remote agent), skip and report it in Step 6.

## Step 6 — END-OF-TASK echo

Print exactly:

```
✅ END-OF-TASK: Wrap posted [yes/no/error]. current-state updated [yes/no/skipped]. Notes appended: [N].
```

Fill honestly. Counting matters — Jen reads this to know what actually got captured.

## Never do

- **Don't auto-commit.** Log + current-state changes need Jen's explicit yes.
- **Don't ask permission per note.** Jen trusts your judgment. Append when you've correctly identified the type.
- **Don't paraphrase a directive into a "lesson."** Lessons are observations from real failures, not restatements of `AGENTS.md`.
- **Don't say a step succeeded when verification didn't happen.** If the POST 500'd, say so.
- **Don't end with a "great session!" line.** End with the END-OF-TASK echo and nothing else.
