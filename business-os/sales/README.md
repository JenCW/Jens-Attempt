# Sales — Business-OS Workspace

Workspace context, agent scope, and rules live in [`CLAUDE.md`](./CLAUDE.md).
Inherits from `foundation/GLOBAL-RULES.md` + `foundation/directives/operating-contract.md`.

## Runtime env (current)

- `INSTANTLY_API_KEY` (or `INSTANTLY_API_TOKEN`)
- `INSTANTLY_WORKSPACE_ID` (optional; used as `x-as-workspace` for sub-workspace routing)
- `INSTANTLY_CAMPAIGN_ID` (optional; auto-discovered/auto-created if missing)
- `AIRTABLE_API_KEY` (or `AIRTABLE_BROAD_PERSONAL_ACCESS_TOKEN`)
- `AIRTABLE_MASTER_BASE_ID`
- `ANTHROPIC_API_KEY`
- `APIFY_API_TOKEN` (optional; required for new cold-lead scraping)
- `SALES_COLD_EMAIL_PLAYBOOK_PATH` (optional; default: `business-os/sales/skills/cold-email-process.md`)
- `SALES_COLD_EMAIL_PLAYBOOK_MAX_CHARS` (optional; default: `6000`)
- `SALES_LINKEDIN_PLAYBOOK_PATH` (optional; default: `business-os/sales/linkedin-outreach-process.md`)
- `SALES_BRAND_VOICE_PATH` (optional; default: `_platform/foundation/brand/BRAND_GUIDELINES.md`)
- `SALES_SUPPRESSION_FIELD` (optional; default: `Do Not Contact` — Airtable field on Leads used to suppress outreach)
- `APIFY_LINKEDIN_ACTOR` (optional; if set, the daily run also invokes this Apify actor for LinkedIn prospecting alongside Google Maps)
- `SALES_AGENT_API_DATA_DIR` (optional; default: `hub/sales-agent/data`)
- `SALES_FIRST_TOUCH_SLA_MINUTES` (optional; default: `15`)
- `SALES_FOLLOW_UP_CADENCE_DAYS` (optional; default: `4`)
- `SALES_MAX_FOLLOW_UPS` (optional; default: `4`)
- `FIREBASE_SERVICE_ACCOUNT_JSON` or:
  - `FIREBASE_PROJECT_ID`
  - `FIREBASE_CLIENT_EMAIL`
  - `FIREBASE_PRIVATE_KEY`
- `SALES_FIRESTORE_COLLECTION` (optional; default: `salesProspects`)
- `AIRTABLE_LEADS_TABLE_ID` (optional; default: `tblgBfPe1cOgwnQHr`)

## Cold email playbook wiring

- Source transcript archive:
  - `business-os/sales/source-material/youtube-cold-email-transcript.md`
  - Outbound copywriting methodology reference:
    `docs/Reference Files from Video Transcripts/Outbound copywriting (1).md`
- Active playbook used by the sales runner:
  - `business-os/sales/skills/cold-email-process.md`
- Runtime behavior:
  - `run.js` loads the playbook text and injects it alongside the seven outbound principles (give first, micro-commitments, social proof, authority, rapport, scarcity, shared identity) and the brand voice rules into both the cold outreach and follow-up prompts.

## LinkedIn outreach playbook

- Active LinkedIn playbook:
  - `business-os/sales/linkedin-outreach-process.md`
- Sales Agent dashboard/API behavior:
  - `hub/sales-agent/` now loads the email and LinkedIn playbooks together so one prospect can generate both channel drafts inside the same sales queue.

## Dashboard sync

- `business-os/sales/run.js` now syncs automated outreach into `hub/sales-agent/data/`.
- That means the Business OS runner, the sales dashboard queue, and the pipeline preview can stay in one visible system instead of drifting apart.
- Scraped prospects now land in `prospects.json` first with scoring + draft context before any promotion into the live lead pipeline.

## Prospect enrichment + approvals

- `hub/sales-agent/` now supports a pre-lead prospect backlog:
  - scrape
  - enrich
  - score
  - store in Firestore when Firebase credentials exist
  - promote into Airtable only when explicitly approved
- `business-os/sales/run.js` now drafts and stores prospects instead of auto-sending scraped outreach.
- Send actions stay blocked unless a lead is in `approved-pending-send` and has no stop conditions.

## Prospecting rules

- Active prospect filtering rules:
  - `business-os/sales/prospecting-rules.md`
- Current scraping behavior:
  - searches multiple custom-builder variations per market
  - filters out low-fit remodel / trade / production-builder results
  - scores and ranks remaining prospects before outreach
  - keeps no-email but good-fit targets as LinkedIn-first prospects
