# Finance Skill

Workspace: `business-os/finance/`
Inherits governance from: `foundation/`

## What This Skill Does
Tracks, reports, and forecasts branded+flow's financial health.

## When to Invoke
When a financial report is needed or a financial event triggers review.

## Steps
1. Load revenue and expense data from Airtable
2. Execute the relevant skill from `skills/`
3. Run validators
4. Write output to `hub/outputs/company/finance/`
5. Run writeback loop

## Validators
Run all checks in `validators/` before marking done.

## Writeback
On completion, run `writeback/` loop.
