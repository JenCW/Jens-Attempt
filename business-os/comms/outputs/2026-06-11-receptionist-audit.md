# receptionist live audit — 2026-06-11T22:25:09.305Z

Zero mutations performed. Sources: live Twilio/Retell/n8n/Cal.com/MCP/Hub APIs.

| # | check | result | evidence |
|---|-------|--------|----------|
| 1 | env file: _platform/mcp-server/.env present | PASS | loaded |
| 2 | env: RETELL_API_KEY set | PASS | present (value hidden) |
| 3 | env: RETELL_WEBHOOK_SECRET set | PASS | present (value hidden) |
| 4 | env: TWILIO_ACCOUNT_SID set | PASS | present (value hidden) |
| 5 | env: TWILIO_AUTH_TOKEN set | PASS | present (value hidden) |
| 6 | env: CAL_COM_API_KEY set | PASS | present (value hidden) |
| 7 | env: N8N_API_KEY set | PASS | present (value hidden) |
| 8 | twilio: account reachable | PASS | 3 number(s) on account |
| 9 | twilio: +19495065900 on account | PASS | voice -> https://api.retellai.com/twilio/voice-webhook/agent_ef245f8b90709dba7ffcc3ed09 |
| 10 | retell: number registered | PASS | inbound=agent_ef245f8b90709dba7ffcc3ed09 v58 / outbound=agent_ef245f8b90709dba7ffcc3ed09 v29 |
| 11 | retell: inbound agent bound | PASS | agent_ef245f8b90709dba7ffcc3ed09 |
| 12 | retell: outbound agent bound | PASS | agent_ef245f8b90709dba7ffcc3ed09 |
| 13 | agent(inbound): identity | PASS | B+F AI PHONE RECEPTIONIST v59 published=false |
| 14 | agent(inbound): published | FAIL | live binding points at a DRAFT |
| 15 | agent(inbound): voice locked values | PASS | matches Jen-locked config |
| 16 | agent(inbound): webhook url set | PASS | https://brandedflow.onrender.com/webhooks/retell/end-of-call-report |
| 17 | agent(inbound): CIPA disclosure in greeting/prompt | FAIL | NO recording disclosure anywhere in begin_message or prompt |
| 18 | agent(inbound): booking tools wired | PASS | check_availability_cal + book_appointment_cal present |
| 19 | agent(outbound): identity | PASS | B+F AI PHONE RECEPTIONIST v59 published=false |
| 20 | agent(outbound): published | FAIL | live binding points at a DRAFT |
| 21 | agent(outbound): voice locked values | PASS | matches Jen-locked config |
| 22 | agent(outbound): webhook url set | PASS | https://brandedflow.onrender.com/webhooks/retell/end-of-call-report |
| 23 | agent(outbound): CIPA disclosure in greeting/prompt | FAIL | NO recording disclosure anywhere in begin_message or prompt |
| 24 | agent(outbound): booking tools wired | PASS | check_availability_cal + book_appointment_cal present |
| 25 | calls: recent | INFO | call_ba3e54ee7cd51d94e13d15bae19 2026-06-04T15:35:02.348Z status=ended analyzed=true |
| 26 | calls: recent | INFO | call_aaff3eb36899a063b7eb6cd56ad 2026-05-29T21:51:11.434Z status=ended analyzed=true |
| 27 | calls: recent | INFO | call_3e0c6e4f389739d280b72209fbe 2026-05-27T17:20:46.239Z status=ended analyzed=true |
| 28 | mcp server (webhook host) reachable | PASS | HTTP 200 |
| 29 | hub api reachable | PASS | HTTP 200 |
| 30 | n8n: retell routing workflow active | PASS | 📞 Retell: Production Function Calling + Knowledge Refresh / 🏗️ Retell: Client-Specific Job Updates (Lookup + Log) / 📊 Retell: End-of-Call Reports (Level 1/2/3 Routing) |
| 31 | cal.com: key valid (v2) | PASS | account: branded-flow |
| 32 | cal.com: event types | PASS | 30 min meeting (30min) / Discovery Call (15min) / Onboarding Kickoff (15min) / Monthly Client Marketing & Automation Status (30min) / Project Walkthrough (30min) |

## FAIL details
### agent(inbound): published
- expected: is_published true
- actual: false
- candidate fix-spec: POST /publish-agent then verify by GET (fix-spec)

### agent(inbound): CIPA disclosure in greeting/prompt
- expected: "this call may be recorded" in greeting
- actual: absent
- candidate fix-spec: CIPA greeting fix-spec (top priority)

### agent(outbound): published
- expected: is_published true
- actual: false
- candidate fix-spec: POST /publish-agent then verify by GET (fix-spec)

### agent(outbound): CIPA disclosure in greeting/prompt
- expected: "this call may be recorded" in greeting
- actual: absent
- candidate fix-spec: CIPA greeting fix-spec (top priority)

---

## outbound trigger trace (2026-06-11)

### what can dial out today

**ANSWER: NO — nothing can auto-dial a lead today.**

Evidence:

- `_platform/mcps/trigger-retell-call.js` — fully functional MCP tool. Posts to `https://api.retellai.com/v2/create-phone-call`. Passes `agent_id`, `from_number`, `to_number`, dynamic variables. Header comment says "unused in the current flow" — **confirmed correct**. No n8n workflow, no cron, no webhook handler calls it. It is registered in `_platform/broker/manifest.json` under `automations.trigger-retell-call` (vendor: retell) but has no active caller in the repo.
- `_platform/n8n/bf-admin-agent-comms.json` — only n8n file that matched the `create-phone-call`/`outbound` grep. Hit was in a Code node counting inbound vs outbound Twilio SMS messages — not a dialer. Workflow `active: false`.
- Three named Retell n8n workflows checked:
  - `retell-production-function-calling.json` — `active: false`. No outbound call nodes.
  - `retell-client-specific-job-updates.json` — `active: false`. No outbound call nodes.
  - `retell-end-of-call-reports-routing.json` — `active: false`. No outbound call nodes.
- `business-os/sales/responsibilities.md` line 130 lists `trigger-retell-call` as a Sales MCP tool, conditioned on "a lead opts in" — stated as intent, not a wired automation.
- No cron, webhook, or n8n node in the repo invokes `create-phone-call` against a live number.

### consent classification

Because nothing can dial today, there is no live trigger path to classify. The consent guard is therefore **not yet enforceable in code**.

This must be built into the speed-to-lead fix-spec before `trigger-retell-call` is wired to any automation. Required gate when it is built:

| Lead source | Classification | Dial allowed |
|---|---|---|
| Inbound form fill (website/landing page) | Consented — explicit submit | Yes, if disclosure acknowledged |
| Inbound Retell caller | Consented — they called first | Yes |
| Email/SMS replier who requests a call | Consented — opt-in reply | Yes |
| Apify Google Maps scrape | **Scraped — no consent** | **Never** |
| Apollo.io / Lead Radar enriched prospect | **Scraped — no consent** | **Never** |

The Apify scraper (`compass~crawler-google-places`) feeds directly into the Leads table (`business-os/sales/responsibilities.md` lines 5–6, 18–26). Scraped records and consented records land in the same `tblgBfPe1cOgwnQHr` Leads table with no consent flag field observed in the schema. When the dialer is wired, a `Consent Type` field (or equivalent gate in the n8n node) must block scrape-sourced records from reaching `trigger-retell-call`.

### last-call → Airtable trace

**ANSWER: NO — the 2026-06-04 call did not land in Airtable.**

Evidence:

- Airtable master base (`AIRTABLE_MASTER_BASE_ID`) tables enumerated: Leads, Ad Campaigns, Content Calendar, Activity Log, Owner Ideas, FieldFlow Trades, OpsRunLog, Discovery Questionnaires. **No dedicated Calls or Retell Calls table exists.**
- Activity Log (`tbl6XXOV3EStsgE8P`) — searched for records containing "call", "retell", and date `2026-06-04`. Zero call-related hits. The three records that match the June 4 date are all `Details: "Anthropic: 400"` — failed n8n pipeline-pulse runs, not call logs.
- Leads table (`tblgBfPe1cOgwnQHr`) — zero records with `Created Date` after 2026-06-01. No record corresponds to call `call_ba3e54ee7cd51d94e13d15bae19` (2026-06-04T15:35Z) by date, phone, or call ID.
- Activity Log full history: all entries are either `"Draft queued for approval: ..."` (Sales agent) or `"Anthropic: 400"` (failed cron). No Retell end-of-call webhook has ever written a record.
- `retell-end-of-call-reports-routing.json` is `active: false` — the n8n workflow that would receive the Retell webhook and write to Airtable is not running.
- Auth: `AIRTABLE_BROAD_PERSONAL_ACCESS_TOKEN` accepted (HTTP 200 on all queries). Key is valid; absence of records is a data gap, not an auth failure.

**Root cause:** the end-of-call webhook path is broken end-to-end. The Retell agent has the webhook URL set (`https://brandedflow.onrender.com/webhooks/retell/end-of-call-report`) but the n8n routing workflow is inactive, so no call data reaches Airtable. All three recent calls (2026-06-04, 2026-05-29, 2026-05-27) are dark — analyzed in Retell, invisible in Airtable.

## pipeline reconciliation (live n8n, 2026-06-11)

The repo JSON exports say the Retell workflows are inactive — STALE. Live n8n API: all three Retell workflows ACTIVE (End-of-Call Reports id 0BGmwGDxp7PFSfXk). But that workflow has **zero executions on record**, while Retell holds 3 completed+analyzed calls (May 27, May 29, Jun 4). Both Retell agents point their webhook at the MCP server (brandedflow.onrender.com/webhooks/retell/end-of-call-report). Verdict: the call→Hub/Airtable pipeline is BROKEN between the MCP webhook handler and n8n — calls complete and analyze inside Retell, nothing fires downstream. This upgrades the core-loop gap from "unverified" to confirmed-broken.

Side finding (out of comms scope, surfacing anyway): Airtable Activity Log shows the sales agent daily pipeline-pulse cron failing with Anthropic 400 errors Jun 8–11.
