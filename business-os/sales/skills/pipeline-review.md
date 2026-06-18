# Skill: pipeline-review

## Purpose
Reviews and prioritizes the current sales pipeline by stage and signal strength to surface what needs action.

## When to use
- Weekly during business review
- When Jennifer requests a pipeline check before a planning session
- When a new lead comes in and the full pipeline context is needed
- When revenue forecast needs a ground truth input

## Inputs
- Airtable Leads table (all active leads, current stage, last activity date)
- Lead qualification scores (from lead-qualify skill output or Airtable Score field)
- Any recent email/calendar activity that signals movement (cross-reference with feed-ingestion output)

## Steps
1. Pull all Airtable leads with status not "Closed" or "Not a fit"
2. Group by stage: Awareness → Interested → Discovery → Proposal → Negotiation → Closed Won
3. For each lead, calculate signal strength:
   - Recent activity (< 7 days): +1
   - Qualification score 6+: +1
   - Referral source: +1
   - No activity > 30 days: -1
   - Score < 3: -1
4. Sort within each stage by signal strength (high to low)
5. Flag: leads with no activity > 14 days in Interested+ stages (stalled)
6. Flag: leads that moved stages since last review
7. Recommend next action per flagged lead (follow up / re-qualify / archive)
8. Generate pipeline summary

## Output format
Markdown report saved to `outputs/pipeline-review-YYYY-MM-DD.md`:
- **Pipeline by stage** — count and total estimated value per stage
- **Hot this week** — leads with highest signal strength
- **Stalled** — leads needing a nudge or a decision
- **Recommended actions** — bullet list, one action per flagged lead
- **Pipeline health score** — simple: Healthy / Needs attention / Thin

## Rules
- All data must come from Airtable — never report from memory
- Do not archive a lead without a note explaining why
- If estimated deal value is missing in Airtable, note it as "value unknown" — do not estimate
- Review is a recommendation — Jennifer approves any pipeline status changes
