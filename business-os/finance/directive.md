# Finance Directive

This workspace inherits Foundation governance and may not override Foundation rules.

Inherits from: `foundation/directives/operating-contract.md`
Workspace: `business-os/finance/`
Scope: branded+flow internal financial operations

## Mission
Track, report, and forecast branded+flow's financial health.

## Inputs Required
- Revenue data from Airtable
- Expense records

## Outputs Produced
- Financial reports → `outputs/` (local) or `hub/outputs/company/finance/`

## Executor
MCP: `POST https://brandedflow.onrender.com/run`

## Definition of Done
See `validators/`.

## Writeback
See `writeback/`.
