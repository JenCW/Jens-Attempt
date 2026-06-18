# business-os

Last updated: 2026-05-07

## What this room is

How Jen runs branded+Flow itself. Not the product. Her own company ops.

Three departments, each with its own subfolder, `directive.md`, `run.js`, and (now) `CONTEXT.md`:

| Dept | Job | Daily output |
|---|---|---|
| `sales/` | Cold outreach, lead capture, pipeline movement | Emails sent, replies, leads added to Airtable |
| `marketing/` | Posts, content drafts, brand visibility | Drafts generated, posts published |
| `finance/` | Stripe, invoicing, revenue tracking | Daily balance, AR/AP, churn signals |

`run-all.js` at this folder root runs every dept once.

## Where data flows

- Airtable master base `appYXzdeB0MUlwqFN` is the official CRM.
- Stripe is the official revenue source.
- Outlook is the official inbox.
- BF-Signal is the official memory.
- Anthropic is the LLM.
- Each dept's `writeback/` writes daily run results back to Airtable + status.json.
- Each dept's `validators/` runs sanity checks before any irreversible action.

## How runs are scheduled

`run-all.js` runs locally for now. Phase 1+ moves each dept to its own cron (Render or local — picked per dept).

## Behavior in this room

- Run-free zone. Mistakes usually fixable.
- No LLM-validator overhead.
- Jen can see the outputs — she catches what she needs by reading them.
- Still gated: sending real emails, real SMS, charging cards, deploying — those wait for explicit yes.
- Env: `process.env` only. All vars live in Render env group `BrandedFlow_Environment_Group`.

## Read first when working here

1. The dept's own `CONTEXT.md`
2. The dept's `directive.md`
3. `docs/build-todo.md` Phase corresponding to the dept (Phase 1 = sales, etc.)
