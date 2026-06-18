# business-os/sales

Last updated: 2026-05-07

> First draft. Sharpened in `docs/build-todo.md` Phase 1.10 after 7 days of running.

## What this room is

The Sales OS. Daily cold outreach, follow-up, lead capture, and pipeline movement for branded+Flow's own pipeline. Target: SoCal custom home builders, $5M+ projects.

## Daily job

1. Pull a fresh list of target builders (Apify scrapes Google Maps SoCal).
2. Score and dedupe against Airtable Leads (`tblgBfPe1cOgwnQHr`).
3. Draft cold emails (Anthropic) using the prospecting rules.
4. Queue them in the Instantly campaign for sending.
5. Check stale leads in Airtable. Draft follow-ups.
6. Write run results to `writeback/` and Airtable.

## Files in this room

| File | Job |
|---|---|
| `run.js` | Main daily entry point |
| `directive.md` | What this dept must achieve |
| `skill.md` | How to do sales work in branded+Flow voice |
| `prospecting-rules.md` | ICP, disqualifiers, scoring |
| `cold-email-process.md` | The cold email playbook |
| `linkedin-outreach-process.md` | LinkedIn flow |
| `responsibilities.md` | What this OS owns vs. what Jen owns |
| `target-list/` | Source lists of builders |
| `source-material/` | Reference content for emails |
| `research/` | Per-prospect research output |
| `validators/` | Sanity checks before send |
| `writeback/` | Daily status.json + outputs |
| `skills/` | Reusable patterns |

## Where data flows

- **In:** Apify (SoCal scrape), Airtable Leads, prospecting rules.
- **Through:** Anthropic to draft the emails.
- **Out:** Instantly sends them. The daily run writes to `hub/outputs/company/sales/status.json`. Airtable only gets written when a prospect is promoted to a lead through the sales-agent-api.

## Boundary

- Never send a real cold email without queue review (Phase 1.9 adds the gate).
- Test sends go to Jen's address only.
- Stale lead follow-up timing respects do-not-contact in Airtable.

## Read first

1. `directive.md`
2. `prospecting-rules.md`
3. Latest `writeback/status.json`
