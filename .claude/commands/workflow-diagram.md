---
description: Generate a client-worthy + debug-ready mermaid workflow diagram for a directory (defaults to current dir). Outputs WORKFLOW.md.
---

# /workflow-diagram

Read every meaningful file in the target directory and produce a workflow diagram in mermaid format that is good enough to show a client AND good enough to debug with when something stops working.

## Target

- If `$ARGUMENTS` is empty → diagram the current working directory.
- If `$ARGUMENTS` is a path → diagram that path.
- If `$ARGUMENTS` contains other text → treat it as extra context / focus for the diagram (e.g. "focus on the publish flow", "this just broke").

## Before drawing

1. **List every file** in the target directory. Open the main server/entry file and read it end to end. Read every helper file it imports. Read every config file (render.yaml, package.json, .env.example, netlify.toml, vercel.json — whatever applies). Read the data files only enough to understand their shape, not their contents.

2. **Identify, with file:line citations:**
   - Every entry point (HTTP route, cron, webhook, CLI command, scheduled job)
   - Every external service called (with which credential or env var it needs)
   - Every file or database written to and read from
   - Every decision gate (if/else, feature flag, env-var toggle, pause switch)
   - Every place that can fail silently (try/catch with no re-throw, dropped errors, missing await, fallback to default)

## Produce three mermaid diagrams

### Diagram 1 — End-to-end flow

`flowchart TD` showing: triggers → routes → helpers → data files → external services → write-backs.

- Group routes/helpers/data/external in clearly labeled subgraphs.
- Mark every decision gate as a diamond with the condition text.
- Use color classes (Tokyo Night palette):
  - blue = HTTP route / web trigger
  - purple = Node script / cron runner
  - green = helper / lib module
  - tan = data file (JSON / SQLite / etc.)
  - red = external service
  - pink-outlined = decision gate
  - dashed border = unwired / half-built / dead code

### Diagram 2 — Daily / main flow sequence

`sequenceDiagram` showing the most common end-to-end run step by step, including which file calls which.

- Number the steps with `autonumber`.
- Mark async/await points and any step that can hang or time out.

### Diagram 3 — Critical path

`flowchart LR` with the success path on top and failure branches underneath. Pick the flow that matters most for this directory (publish, lead capture, payment, dispatch, etc.).

- Annotate each step with what it writes and what it depends on.

## After the diagrams — required sections

### "Where this can break"

Bullet list:
- Every external service that requires credentials (with the env var name)
- Every silent-fail point noticed in the code (with file:line)
- Every decision gate that, if set wrong, would explain "the flow isn't running"
- Every file that, if missing or malformed, would crash the run

### Legend

Table mapping each color / shape to its meaning in plain English.

## Hard constraints

- **Plain English labels on every node** — no code-only names. Translate `synthesizeContentPack` → "draft posts from signals", `dual-write-lead-to-airtable` → "save lead to master + client base", etc.
- **Cite the source file path** under each subgraph label so a reader can jump to the code.
- **Draw unwired / half-built things dashed** and label "unwired". Don't pretend they work.
- **If the directory contains a feature flag or pause switch**, make that the most prominent decision in diagram 1.
- **Never invent routes, files, or services** that aren't actually in the code. If you can't find it, don't draw it.

## Output

Write the result to `WORKFLOW.md` in the target directory. Overwrite if it already exists. Don't commit it — Jen approves commits.

End the response with the file path and a one-sentence summary of the most-important finding (the gate most likely to be broken, the silent-fail point that scares you most, or "looks healthy" if nothing stands out).

## Optional add-ons

If `$ARGUMENTS` includes any of these phrases, layer them in:

- "with costs" → mark every step that hits a paid API with 💰 and the per-call cost
- "with rate limits" → mark every step that has a known rate limit
- "with env vars" → annotate each step with the env vars it reads
- "debug" / "broken" / "not working" → add a fourth diagram showing only what runs when the broken thing happens
