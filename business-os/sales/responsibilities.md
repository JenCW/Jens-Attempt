# Sales Agent — Responsibilities

> Canonical list of what the Sales agent owns. Every item here is both
> auto-scheduled AND manually triggerable from the Hub.

## Primary engine: Pipeline pulse (daily)

The core of Sales's job. Runs autonomously — Jen does not pick which leads to
work each morning.

**Every day, morning PT (n8n cron `daily-pipeline-pulse`):**

1. Scan Airtable Leads table for overdue follow-ups (Follow-up Status =
   Pending/Overdue AND Next Follow-up is past)
2. For each overdue lead, draft a short follow-up email in Jen's voice
3. Scan for new inbound leads with no prior outreach
4. For each new inbound lead, draft an initial outreach email
5. Run the Apify Google Maps scraper against the day's SoCal market (rotating
   Orange County → San Diego → LA → Riverside County → repeat)
6. Dedupe prospects against existing leads, add contactable ones to Airtable
7. For new Apify-sourced prospects, draft cold outreach emails
8. Push drafts to the approval queue
9. Fire SMS notification + Hub badge — "N outreach drafts ready"
10. Log every action to Airtable Activity Log
11. Pull pipeline snapshot (hot leads, pipeline count, active clients) and
    write `hub/outputs/company/sales/status.json` for the Hub dashboard
12. If no overdue, no inbound, and Apify returns no new contactable prospects
    → skip the day, log it, no send

**Prospect markets (v1):**

- Custom home builder — Orange County, CA
- Luxury home builder — San Diego, CA
- Custom home builder — Los Angeles, CA
- General contractor, luxury homes — Riverside County, CA

**Target profile:** custom home builders delivering $5M+ projects in
Southern California. Excludes production, spec, and volume/tract builders.

## Weekly responsibilities (recurring — Mondays, n8n cron)

1. Pipeline review — week-over-week status changes, conversion rates, stalled
   leads
2. Target list refresh — surface gaps in the current target list and queue
   new research (runner: `business-os/sales/target-list/`)
3. ICP re-score — re-run qualification against the active ICP on existing
   pipeline leads (runner: `business-os/sales/research/`)
4. Outreach performance audit — open rate, reply rate, meeting-booked rate;
   flag copy patterns that underperform
5. Brand-voice sweep on sent outreach — check against `foundation/brand/`

## Monthly responsibilities (first Monday, piggybacks on weekly)

6. Refresh the ICP definition using the past 30 days of replies and
   conversions
7. Pull a month-over-month pipeline performance report (leads in, qualified,
   meetings booked, signed)

## Event-triggered responsibilities (agent watches for these)

8. Reply received → classify + route (see Reply routing below)
9. Bounce received → mark lead Bounced, stop outreach on that address
10. Unsubscribe / opt-out → add to suppression list, stop all outreach
11. Lead marked Hot by Jen → draft tailored follow-up + Hub alert
12. Lead inactive 30+ days with no reply → queue nurture or disqualify

## Secondary inputs (Jen-initiated, jump the queue)

These flow through the same approval queue as agent-drafted outreach.

- **Add a prospect manually** — paste name, company, website, email
- **Priority follow-up** — flag a lead as Hot; agent drafts a tailored
  follow-up
- **Pause outreach to X** — one-command stop on a specific lead or segment

## Approval and sending

- Every draft lands in the approval queue (no autopilot outreach to live
  inboxes)
- Jen gets an SMS + Hub badge notification when drafts are ready — she does
  NOT have to remember to check
- On approval, the lead is added to the configured Instantly campaign and Instantly handles the actual send (warmup, throttling, sequence, reply detection)
- On rejection, the draft is archived with Jen's notes (fuel for future
  drafts)
- Hard block on send if the lead is on the suppression list, has bounced,
  has replied, is a duplicate, or is flagged Do Not Contact

## Reply routing

When a reply arrives, classify and route:

- **Positive / interested** → alert Jen + draft meeting-booking reply
- **Objection** → alert Jen + draft objection-handling reply (human review
  required)
- **Not interested** → mark Closed Lost, stop outreach
- **Wrong person** → ask for the right contact, keep the thread open
- **Referral** → capture the new contact, open a new lead thread
- **Unsubscribe** → add to suppression list
- **Bounce** → mark bounced, stop outreach
- **Out of office** → pause follow-ups until the return date
- **Hostile** → stop outreach, alert Jen, flag for suppression review

## Stop conditions (no outreach may be sent if any is true)

- Lead is on the suppression list
- Previous email to this lead bounced
- Lead has replied (any sentiment) and has not been re-opened by Jen
- Lead is a duplicate of an existing record
- ICP confidence is below threshold
- Personalization point is missing or low-confidence
- Lead is flagged Do Not Contact

## What Sales does NOT own

- Content creation or social posting (owned by Marketing)
- Legacy Loop client lifecycle emails — birthdays, maintenance, milestones
  (owned by a different agent, likely Operations)
- Client delivery work — onboarding, Brand Build, website, Contact Core
  install (owned by Client Delivery)
- Paid ads, retargeting, landing page campaigns — separate scope
- Invoicing, contracts, payments (owned by Finance / Administration)

## Calls (MCP tools and executors)

- `qualify-lead-with-claude` (MCP) — ICP scoring before outreach
- `generate-lead-brief` (MCP) — context pack for Jen on hot leads
- `dual-write-lead-to-airtable` (MCP) — safe lead write (master + client base)
- `send-email-notification` (MCP)
- `send-sms-notification` (MCP) — hot-lead and approval-ready alerts
- `trigger-retell-call` (MCP) — outbound voice when a lead opts in
- `log-client-call-outcome` (MCP) — post-call logging
- n8n workflows: `daily-pipeline-pulse`, `reply-classify-and-route`,
  `drip-campaign`
- Canonical runners: `business-os/sales/research/`,
  `business-os/sales/target-list/`
- Apify actor: `compass~crawler-google-places` (prospect discovery)

## Writes To

- Airtable → Leads table (status, follow-up cadence, score, notes)
- Airtable → Activity Log (every action the agent takes)
- Airtable → Suppression list (opt-outs, bounces, Do Not Contact)
- `hub/outputs/company/sales/status.json` (Hub dashboard)

## Rules

- All outreach follows `foundation/brand/` — direct, specific, low-pressure,
  one idea per email, one CTA, no manipulative urgency, no fake familiarity
- All sends gated on Jen's approval — no autopilot outreach to live inboxes
- Subagents inherit orchestrator role — they think, return results, never
  execute directly
- No subagent has more access than this agent
- Async-first — assume the recipient prefers email over phone

## Open questions

- Reply classifier host — n8n workflow or dedicated MCP tool? (Both patterns
  exist in the repo; not yet decided)
- Suppression list — new Airtable table or a field on Leads? (Not yet decided)
