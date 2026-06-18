# Skill: revenue-forecast

## Purpose
Projects forward revenue based on current pipeline stage probabilities and historical close rates.

## When to use
- Monthly, after P&L close, to project next 60-90 days
- Before making a significant spend decision (hire, tool, event)
- When Jennifer needs to know if a revenue goal is on track

## Inputs
- Airtable Leads table — pipeline by stage with estimated deal values
- Airtable Finance/Revenue table — historical revenue for last 6 months (close rate baseline)
- Forecast horizon (default: 90 days)
- Stage probability assumptions from `context/stage-probabilities.md` (if available; else use defaults)

## Steps
1. Pull active pipeline from Airtable — all leads not Closed or Not a fit
2. Assign probability by stage (defaults if no custom file exists):
   - Interested: 10%
   - Discovery: 25%
   - Proposal: 50%
   - Negotiation: 75%
   - Closed Won: 100%
3. Calculate weighted pipeline value: deal value x stage probability
4. Pull last 6 months of actual revenue from Airtable
5. Calculate average monthly revenue (trailing 6-month average)
6. Layer in weighted pipeline on top of trailing average to project next 90 days
7. Identify forecast scenarios: conservative (50% of weighted pipeline closes), base (75%), optimistic (100%)
8. Flag: if any single deal represents > 40% of forecast (concentration risk)

## Output format
Markdown report saved to `outputs/revenue-forecast-YYYY-MM.md`:
- **Trailing 6-month average** — monthly baseline
- **Weighted pipeline** — total and top 5 deals by weighted value
- **90-day forecast** — conservative / base / optimistic scenarios
- **Concentration risk** — any single deal > 40% of base forecast
- **To hit [goal]** — what needs to close (if Jennifer has set a revenue target)

## Rules
- Forecast is a model, not a promise — label all outputs as projections
- Do not fabricate deal values — use $0 or "unknown" if Airtable value field is empty
- Stage probabilities are assumptions — note them explicitly in the report
- Do not include Closed Won deals already in Airtable Revenue — those are actuals, not forecast
