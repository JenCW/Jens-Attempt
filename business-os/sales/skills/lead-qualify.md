# Skill: lead-qualify

## Purpose
Scores and qualifies an inbound lead using four criteria — fit, budget signal, urgency, and source quality — to determine next action.

## When to use
- When a new lead comes in via form, referral, email, or DM
- When reviewing an existing lead that has gone cold or shown new activity
- During pipeline review to re-score stale leads

## Inputs
- Lead record from Airtable Leads table (or raw intake data)
- Lead source (form submission, referral, cold outreach, social DM, etc.)
- Any conversation history (email thread, notes)
- ICP definition from `context/icp.md` (required)

## Steps
1. Load ICP definition — custom home builders, characteristics, red flags
2. Score on four criteria (0 / 1 / 2 per criterion):
   - **Fit**: Does this lead match the ICP? (business type, project type, stage)
   - **Budget signal**: Any indicators of budget availability? (project scale, existing spend, how they found us)
   - **Urgency**: Is there a timeline signal? (launching soon, had a bad experience, actively shopping)
   - **Source quality**: How did they arrive? (referral = 2, organic = 1, cold = 0)
3. Total score: 0-8
   - 6-8: Hot — immediate outreach, log in Airtable as "Hot"
   - 3-5: Warm — nurture sequence, log as "Warm"
   - 0-2: Cold or mismatch — log as "Not a fit" or "Long nurture"
4. Write 2-3 sentence qualification summary
5. Recommend next action: outreach email / discovery call / nurture / pass

## Output format
Logged to Airtable Lead record (Score field, Qualification Notes field, Status field).
Console summary:
```
Lead: [name]
Score: [X/8] — [Hot / Warm / Cold]
Next action: [recommendation]
```

## Rules
- Never qualify based on company size alone — fit to ICP is the primary signal
- A referral from a trusted source raises the floor — minimum score of 3 regardless of other signals
- Do not mark any lead "Not a fit" without a documented reason in Airtable notes
- Qualification is a recommendation — Jennifer has final say on pipeline priority
