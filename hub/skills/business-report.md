# Skill: business-report

## Purpose

Generates a weekly business summary covering P&L snapshot, pipeline status, and task completion across Business OS
domains.

## When to use

- Every Monday morning (or end of week Friday)
- When Jennifer requests a business status update
- Before any strategic planning or pricing review session

## Inputs

- Airtable Finance/Revenue table (current month actuals)
- Airtable Leads table (pipeline by stage)
- Airtable Clients table (active, paused, completed)
- Business OS `outputs/` folders (any reports generated that week)
- Previous week's report for comparison (if available)

## Steps

1. Pull revenue actuals from Airtable Finance table — sum by category (retainer, project, one-time)
2. Pull pipeline from Airtable Leads — group by stage, note any new leads this week
3. Pull active client list — note any status changes, project milestones, upcoming deliverables
4. Scan Business OS outputs for completed tasks or notable activity this week
5. Calculate week-over-week deltas where prior report exists
6. Flag any anomalies: overdue invoices, stalled leads, missed milestones
7. Compose report in structured format
8. Save to `hub/outputs/business-report-YYYY-WW.md`

## Output format

Markdown report saved to `hub/outputs/business-report-YYYY-WW.md`:

- **Revenue this month** — actuals by category, MoM comparison
- **Pipeline** — count and value by stage, new leads this week
- **Active clients** — status per client, upcoming deliverables
- **Task completion** — what got done across domains this week
- **Flags** — anything overdue, stalled, or needing attention
- **Week score** — 1-line subjective summary (strong / steady / needs attention)

## Rules

- All revenue figures must come from Airtable — never estimate from memory
- Do not include personal financial data
- If Airtable pull fails, note it explicitly rather than reporting $0
- Week number format: ISO week (YYYY-WW), e.g., 2026-W11
