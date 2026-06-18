# Skill: daily-brief

## Purpose

Pulls data from all active feeds and surfaces the day's priorities filtered through branded+Flow's four criteria.

## When to use

- At the start of every working day
- When Jennifer runs `/prime` or requests a morning briefing
- After a multi-day absence to catch up on what accumulated

## Inputs

- Gmail inbox (unread + flagged since last brief)
- Google Calendar (today's events + next 48 hours)
- RSS feeds (if configured in feed-sources context file)
- Agent reports from Business OS `outputs/` (marketing, sales, finance, administration)
- Airtable pipeline (open leads, active clients)

## Steps

1. Pull Gmail unread count and surface any flagged or high-sender-priority messages
2. Pull today's calendar events with titles and times; note any prep needed
3. Pull latest output files from each Business OS domain's `outputs/` folder (if present)
4. Pull open Airtable leads and active client statuses
5. Pull any RSS or signal feed items (skip if no feed sources configured)
6. For each item surfaced, apply the four criteria filter:
   - Does this make money? (revenue, pipeline, client retention)
   - Does this build awareness? (content, visibility, reach)
   - Does this look professional? (deliverable quality, client experience)
   - Does this earn respect? (reputation, relationships, trust signals)
7. Rank items: Tier 1 (yes to 2+ criteria) → Tier 2 (yes to 1) → Tier 3 (monitor only)
8. Output structured brief

## Output format

Markdown brief printed to console and saved to `hub/outputs/daily-brief-YYYY-MM-DD.md` (or repo-root
`outputs/` if hub folder not used yet):

- **Today at a glance** — calendar summary
- **Inbox flags** — urgent emails requiring action
- **Pipeline pulse** — active leads + client statuses
- **Agent signals** — anything surfaced from Business OS reports
- **Priority stack** — ranked Tier 1 / Tier 2 / Tier 3 items
- **Today's focus** — single top priority sentence

## Rules

- Never surface more than 5 Tier 1 items — force prioritization
- Do not include social media noise unless it scores on a criterion
- If no agent reports exist yet, note "no signal" for that workspace rather than erroring
- Four criteria filter is non-negotiable — every item must pass through it
