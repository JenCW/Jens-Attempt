# Skill: cost-audit

## Purpose
Audits active subscription and tool costs against Airtable records to identify waste, redundancy, and optimization opportunities.

## When to use
- Quarterly (or when Jennifer requests a cost review)
- Before adding any new paid tool or subscription
- When monthly expenses spike unexpectedly

## Inputs
- Airtable Expenses table — all active recurring subscriptions
- Target period (default: current month actuals + last 3 months for trend)
- List of tools Jennifer believes are active (optional — to cross-check against Airtable)

## Steps
1. Pull all Airtable expense records tagged as "subscription" or "recurring"
2. Group by tool/vendor and sum monthly cost
3. For each subscription, check:
   - Is it actively used? (Flag if no corresponding workflow, project, or output references it)
   - Does it overlap with another tool in the stack? (Flag duplicates)
   - Is it on the right billing tier for current usage?
4. Sort by cost descending — highest spend items reviewed first
5. Calculate total monthly recurring cost (MRC) and annualized cost
6. Categorize each subscription: Essential / Useful / Redundant / Unknown
7. Generate recommendation for each Redundant or Unknown item: cancel / downgrade / investigate
8. Save audit report

## Output format
Markdown report saved to `outputs/cost-audit-YYYY-MM.md`:
- **Total MRC** — monthly recurring cost total
- **Annualized** — MRC x 12
- **By category** — tools grouped by function (automation / design / hosting / comms / other)
- **Flags** — Redundant and Unknown items with recommended action
- **Quick wins** — estimated savings if flagged items are acted on

## Rules
- Do not cancel anything — output is a recommendation only
- If a tool is not in Airtable but appears on a bank/card statement, flag it as "untracked"
- Every recommendation must include the monthly cost impact
- Essential tools are not audited for cancellation — only tier/pricing review
