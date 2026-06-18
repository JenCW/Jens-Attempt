# Skill: monthly-pl

## Purpose
Generates a monthly profit and loss summary from the Airtable Finance and Revenue tables.

## When to use
- At the start of each new month for the prior month close
- When Jennifer requests a financial snapshot
- As input to revenue-forecast or cost-audit skills

## Inputs
- Airtable Finance/Revenue table — all revenue entries for the target month
- Airtable Expenses table (or equivalent) — all expense entries for the target month
- Target month (YYYY-MM format, default: prior calendar month)
- Category definitions from `context/finance-categories.md` (if available)

## Steps
1. Pull all Airtable revenue records where date falls within target month
2. Group revenue by category: retainer / project / one-time / other
3. Sum total revenue for month
4. Pull all Airtable expense records for same period
5. Group expenses by category: tools/subscriptions / contractors / marketing / admin / other
6. Sum total expenses for month
7. Calculate gross profit: revenue - expenses
8. Compare to prior month if prior report exists in `outputs/`
9. Flag: any revenue category down > 20% MoM
10. Flag: any expense category up > 15% MoM
11. Save report

## Output format
Markdown report saved to `outputs/pl-YYYY-MM.md`:
- **Revenue** — line items by category with totals
- **Expenses** — line items by category with totals
- **Gross profit** — total and margin %
- **MoM comparison** — delta vs prior month (if available)
- **Flags** — anomalies to investigate
- **Notes** — any known one-time items or context

## Rules
- All figures must come from Airtable — never estimate or interpolate
- Do not include personal expenses — business records only
- If an Airtable field is missing or miscategorized, flag it rather than silently dropping it
- Tax calculations are out of scope — gross profit only, not net
