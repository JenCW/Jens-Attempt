# business-os/finance

Last updated: 2026-05-07

## What this room is

The Finance room. Daily Stripe pull, invoice checks, revenue tracking, AR/AP signals for branded+Flow.

## Daily job

1. Pull Stripe balance plus recent charges and invoices.
2. Check the numbers against the Airtable Clients table.
3. Flag overdue invoices, failed charges, churn signals.
4. Write the daily P&L snapshot to `writeback/`.

## Files in this room

| File | Job |
|---|---|
| `run.js` | Main daily entry point |
| `directive.md` | What this dept must achieve |
| `skill.md` | How to handle financial reporting + customer-money operations safely |
| `validators/` | Data sanity (no negative MRR, no double-bills) |
| `writeback/` | Daily P&L snapshot, AR aging, churn flags |
| `skills/` | Reusable patterns |

## Where data flows

- **In:** Stripe API (charges, invoices, customers, subscriptions), Airtable Clients.
- **Through:** Logic that matches Stripe to Airtable. Logic that ages AR.
- **Out:** `writeback/status.json`, Airtable updates (paid/overdue flags), alerts to Jen for failed charges.

## Stripe products to set up (Phase 3.4)

- Foundation install: $12,500 one-time
- Foundation monthly: $2,500/mo (3-month minimum)
- Elevate install: $14,500 one-time
- Elevate monthly: $4,500/mo (3-month minimum)
- AI receptionist add-on: separate price (TBD)

## Boundary

- Never charge a card without Jen's clear yes. You can't undo it.
- Never write to a client's invoice or customer record without a yes.
- Webhooks to Airtable can only be undone if you catch them fast. Test the webhook handler before going live.

## Read first

1. `directive.md`
2. Latest `writeback/status.json`
