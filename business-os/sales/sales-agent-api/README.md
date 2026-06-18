# BF Sales Agent API

Backend for the Sales Agent dashboard. Mirrors the architecture of
`hub/marketing-agent/`.

## Scope

- Pipeline pulse (daily autonomous prospect → qualify → draft outreach → queue)
- Multi-channel drafting (email + LinkedIn from the same prospect)
- ICP management + AI-assisted ICP refinement
- Outreach approval queue
- Manual composer (draft outreach for a single prospect)
- Pipeline analytics
- Prospect signal radar (Apify Google Maps scraper)
- Prospect backlog with Firestore enrichment support before Airtable promotion
- Reply intake / classification
- Booking updates + stage-safe lead transitions
- Manual prospect intake (Jen pastes contact info → draft)
- SMS notifications via the shared BF MCP server

## Data storage

Local JSON files in `data/`:
- `channels.json` — connection status for email, LinkedIn, SMS, voice
- `icp.json` — ideal customer profile doc
- `icp-recommendations.json` — AI recommendations for ICP refinement
- `leads.json` — lead records + outreach drafts (the "queue")
- `prospects.json` — scraped + enriched prospects before promotion
- `agent-activity.json` — activity log (last 50 events)
- `prospect-signals.json` — latest Apify scan results
- `radar-log.json` — daily pipeline-pulse run history
- `sent-outreach.json` — archive of sent outreach

Airtable is the canonical long-term source of truth (master base
`appYXzdeB0MUlwqFN`). This API keeps a local cache for queue speed, stores
pre-lead enrichment in Firestore when Firebase credentials exist, and writes
promoted prospects into Airtable before they become live pipeline leads.

## Run locally

```bash
cd hub/sales-agent
npm install
cp .env.example .env    # fill in from Render env group
npm run dev             # port 4003
```

Useful env vars:
- `INSTANTLY_API_KEY`
- `INSTANTLY_CAMPAIGN_ID`
- `LINKEDIN_OUTREACH_ENABLED`
- `SALES_COLD_EMAIL_PLAYBOOK_PATH`
- `SALES_LINKEDIN_PLAYBOOK_PATH`
- `SALES_DEEP_ENRICH_LIMIT`
- `SALES_DEEP_ENRICH_CONCURRENCY`
- `SALES_SCAN_AI_ENRICH_LIMIT`
- `SALES_SCAN_AI_ENRICH_CONCURRENCY`
- `SALES_FIRST_TOUCH_SLA_MINUTES` (default `15`)
- `SALES_FOLLOW_UP_CADENCE_DAYS` (default `4`)
- `SALES_MAX_FOLLOW_UPS` (default `4`)
- `SALES_REQUIRE_SOCAL_MATCH`
- `SALES_LEAD_RADAR_PATHS` (comma-separated JSON files; absolute or repo-relative)
- `FIREBASE_SERVICE_ACCOUNT_JSON` or `FIREBASE_PROJECT_ID` + `FIREBASE_CLIENT_EMAIL` + `FIREBASE_PRIVATE_KEY`
- `SALES_FIRESTORE_COLLECTION`
- `AIRTABLE_MASTER_BASE_ID`
- `AIRTABLE_LEADS_TABLE_ID`

## Deploy

Render web service, `render.yaml` handles config. Deployment is Jen's move.

## Rules

- No autopilot outreach. Every outbound message is queued for Jen's approval.
- Approved cold outreach goes through **Instantly** (campaign + sequence,
  with warmup + reply detection). SMS + voice route through the shared BF MCP
  (`send-sms-notification`, `trigger-retell-call`).
- No live send without approval.
- Scraped prospects stay in the prospect backlog until explicitly promoted.
- Stop conditions (suppression list, prior bounce, prior reply, duplicate,
  low ICP confidence, Do Not Contact) are enforced before any send.
- Deterministic SLA/cadence audit: `npm run check:speed-to-lead`
- Runtime SLA summary endpoint: `GET /sla/audit`
