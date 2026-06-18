# Hub plan — draft for review (2026-05-11)

> Step 3 of the redo. Current state + proposed plan. Goes to the agent team next for debate, then synthesis.

---

## What Jen actually wants (corrected understanding)

This is the central command center for branded+flow — Jen's company and (eventually) her team. Multi-screen, not single-screen. Every screen has a job. Brand: dark editorial, teal accent — matches `brandedandflow.com`. Nothing gets scrapped; the skeleton is fine. The job is **make it functional and make it make sense**.

### What the hub does, in plain order

1. **Morning workflow starts with communications.** When Jen opens hub, the first thing she should see (or one click away): inbox, calls left, SMS, voicemails.
2. **Daily brief that actually means something.** Aggregates yesterday's session wraps (BF-Signal), git activity (uncommitted/unpushed, commits behind/ahead), overnight agent runs (success/error/total), and *the most important thing today*.
3. **Outstanding work** — every session of work in flight, status, goal. Plus prior days' completed work with git status.
4. **Sales — full pipeline + outreach + analytics.** From prospected → enriched → scored → drafted → approved → sent → replied → booked → FU1/2/3/4 → prop sent → prop signed. Outreach analytics + outreach card. Real data from `sales-agent-api`.
5. **Marketing — strategy + media + calendar + KPIs.** Daily marketing trend update + content topics (daily/pull/monthly). Media to create: videos, shorts, blogs (status: pending → drafted → approved → scheduled → posted). Social posts. Case studies. Content calendar. KPIs: where leads came from, click rate, abandon rate, push notifications, etc.
6. **Business Intelligence.** Future market status. Future growth plans (offerings, standard, elevate). Projected annual revenue. Projected rates, elevate plan, profit margins per new subscriber.
7. **Financials.** Daily ledger balance, daily ledger available, new credits to cover incoming repeat new subscribers, subscriptions due date, reports to be captured.
8. **Clients — every client, full status.** Name, current build status (A onboarding → B brand build → C website → KPIs/SEO), CRM status, Field Flow status, Legacy Loop status, current issues, tasks pending + responsible party. Quick links: client portal, client website, client KPIs, client metrics.
9. **Competitive analysis** — for company and per client.
10. **Agents + systems** — status of all agents (sales, marketing, ops, comms, etc.), automations, system health.
11. **Proposals + Stripe + comms hub** — first-class screens, not sub-widgets.

---

## Current state — what exists today

### What works
- Hub renders. 24 pages. Sidebar nav. Build clean. Dev runs at `localhost:5174`.
- Sales pages ported from `hub/sales-agent/` — Dashboard, ICP, Pipeline, Approval Queue, Composer, Analytics, Connect. Pages reach `sales-agent-api` directly. Logic intact.
- Marketing pages ported from `hub/marketing-agent/` — Dashboard, Strategy, Calendar, Approval Queue, Composer, Analytics, Connect. Reach `marketing-agent-api`. Logic intact.
- Hub-api comms route bug fixed locally (one-line). Not deployed yet.
- Token shim + scoped CSS layer (`bf-agent-skin.css`) lets ported pages render in hub.

### What's broken
- **Wrong palette.** Hub is light theme (#f3f6f8 bg). Brand is dark editorial (#141414 bg, teal accent). Every screen looks off-brand.
- **Daily Brief unreadable.** "Warning: one item needs attention." → what item? "Overnight runs 0 of 40 failed." → which runs? No hierarchy, no context, no copy.
- **Sales-agent header tiny.** Subpage breadcrumb invisible. Jen didn't know she was on a sub page.
- **Pages have no description.** "ICP / Connect / Compose / Analytics" — no copy says what each is for. Header alone is fine; the copy that explains it is missing.
- **Approval Queue says 0, sales-agent chat shows 50.** Either wrong endpoint or wrong status filter. Real bug.
- **Proposals page: "Failed to load documents."** Real bug — probably env var or service URL.
- **Marketing Strategy: hardcoded mock charts.** Lie, not data.
- **Finance: 4 of 5 pages are placeholders.** Need real hub-api routes.
- **Calendar empty.** Either no data or wrong fetch.
- **No client section at all.** Massive miss. Jen's biggest pain point.
- **No quick links to client portals / client websites / client KPIs.**
- **No competitive analysis screens** (company side or client side).
- **No comms-first workflow.** Inbox / calls / SMS / voicemails surface deep in the comms group, not at the top.
- **Outstanding Work card is jargon.** "uncommitted / unpushed / overnight runs" with no explanation.
- **Charts in Marketing Strategy are wrong place.** Engagement rate doesn't belong in a strategy view.
- **Stripe data visible on landing page** (Jen waved this off but flagging).

### What's hidden from me — open questions
- Are there client hub apps anywhere (current or archived) we can fold in?
- What "client portal" URL pattern does Jen use? `portals/client-portal-app/`?
- BF-Signal session-wrap data — is the API ready to be queried for "yesterday's wraps"?
- Field Flow + Legacy Loop status — are those agent runs available to query?
- The "Architectural signals / Current ROI Topics" line on the Marketing page — what data source?

---

## Target state — the hub Jen described

Read from her handwritten pages + the verbal correction. Maps directly to nav structure.

### Sidebar structure (left rail)

```
EXECUTIVE
  Daily Brief          ← morning landing, after one peek at comms
  Communications       ← inbox, calls, SMS, voicemails, drafts
  Outstanding Work     ← sessions in flight + recent completions

CLIENTS
  All Clients          ← table view, every client, current state
  <Client Name>        ← per-client deep view (build status, KPIs, issues, links)
  ...

SALES AGENT
  Pipeline             ← prospected → enriched → ... → signed
  Outreach             ← drafted → approved → sent → replied → FU1..4
  Outreach Analytics   ← what's working
  Approval Queue       ← drafts awaiting Jen
  ICP                  ← who we go after
  Composer             ← write/edit drafts
  Connect              ← integrations (Apollo, LinkedIn, etc.)
  Status               ← agent health, last run, errors

MARKETING AGENT
  Brand / Strategy     ← daily trend update, ROI topics, daily/pull/monthly themes
  Media to Create      ← videos, shorts, blogs, social, case studies
  Content Calendar     ← scheduled/approved/posted
  Approval Queue       ← drafts awaiting Jen
  Composer
  KPIs                 ← where leads came from, click rate, abandon, push
  Connect
  Status

PROPOSALS
  All Proposals
  Composer

FINANCE
  Daily Ledger         ← balance, available, subscriptions due
  Revenue Forecast     ← projected annual, projected rates, margins
  Subscribers          ← new, due dates, churn
  Reports
  Stripe Direct        ← link out + live state

BUSINESS INTELLIGENCE
  Market Status
  Growth Plans
  Competitive — Company
  Competitive — Clients

SYSTEMS
  Agents               ← status of every agent
  Automations          ← n8n + scheduled
  Health               ← Render + Netlify + APIs
```

Numbers may move. Structure follows what Jen wrote down.

### Per-screen content rules

Every screen:
- Header = name of section. No filler sentence required, but **copy below the header that says what this screen does in plain English** is required wherever the page is non-obvious.
- Real data or empty-state with reason ("Not connected — needs `VITE_X_API_URL`" or "No data yet — agent runs nightly at 3am").
- Cards have plain-English labels. No raw JSON keys. No "overnight runs 0 of 40 failed" without context.
- Brand: dark editorial, teal accent, Poppins, generous whitespace. Match marketing site aesthetic.
- Quick actions where relevant ("Run pulse", "Generate week", "Approve all").

### Workflow — how Jen actually uses it

1. **Open hub.** Land on Daily Brief (or Comms; user pref).
2. **Glance at Comms count.** "3 urgent emails, 1 voicemail, 2 SMS." Click → triage.
3. **Glance at Outstanding Work.** What's in flight, what completed overnight.
4. **Open a client.** See their build progress, their KPIs, their portal, their site. One click into anywhere.
5. **Check sales.** Drafts awaiting approval. Pipeline movement.
6. **Check marketing.** What posts went out. What needs to ship today.
7. **Check finance.** Daily ledger, anything due.
8. **Check competitive.** Market signals, competitor moves.

---

## Gap — what to build vs what to fix vs what to wire

### A. Fix bugs (small, high-pain)
1. Approval Queue showing 0 when 50 exist — wrong endpoint or status filter.
2. Proposals "Failed to load documents" — wrong service URL or missing admin key.
3. Calendar empty — wrong fetch or no data flowing.
4. Comms 500s in dev — pointing at `localhost:4001` instead of deployed hub-api. `.env.local` already addresses this.

### B. Re-skin to brand (high-impact, medium effort)
1. Flip `hub/app/src/index.css` `:root` from light to brand dark tokens. Map all hub-* classes to brand palette.
2. Update `bf-agent-skin.css` token shim to match the dark brand (currently maps to light hub).
3. Replace gold/teal-mix accent with brand teal (`--accent: #21B9B2`, `--accent-bright: #2BE9D9`).
4. Verify every page reads correctly on dark background.

### C. Build missing sections (big effort, big payoff)
1. **Clients section.**
   - All Clients table page: name, build phase, current issue, last activity.
   - Per-client deep view: build status (A/B/C/KPIs/CRM/Field Flow/Legacy Loop), current issues, tasks pending + owner. Quick links: portal, website, KPI dashboard.
   - Data: pull from `clients/<slug>/` folder structure + Airtable + per-client APIs.
2. **Communications screens.**
   - Inbox (real Outlook data + triage categories).
   - Calls (Retell call log).
   - SMS (Twilio + Airtable communications table — needs PAT scope fix).
   - Drafts (drafts saved by admin agent, awaiting Jen).
3. **Business Intelligence + Competitive Analysis.**
   - Company: market status, growth plans, projected revenue, margins.
   - Competitive: feed unclear — need source decision.
4. **Daily Brief redo** with plain-English context per item, drilling-in links.
5. **Outstanding Work redo** — "session wraps" replaces "uncommitted/unpushed counts" with readable session list.

### D. Wire real data to existing pages (medium effort)
1. **Marketing Strategy** — replace mock charts with real data from `marketing-agent-api` or remove charts entirely until data exists.
2. **Finance** — add hub-api routes for `/finance/invoices`, `/finance/arap`, `/finance/churn`, `/finance/subscribers`, `/finance/reports`. Wire pages to them.
3. **Sales Analytics** — verify endpoint + match Jen's KPIs list (where lead came from, click rate, abandon rate, push notif).
4. **Sales Status** — new screen showing each agent's last run, errors, success rate.
5. **Marketing Status** — same pattern.

### E. Polish + copy
1. Every page: one paragraph below the header that says what it does (writing, not jargon).
2. Empty states: explain *why* it's empty + what triggers data.
3. Plain-English labels everywhere. No raw API keys (`awaitingApproval`) without humanization.
4. Per-page actions clearly labeled.

### F. Quality + maintenance
1. **Standalone apps stay running** until parity confirmed. `hub/sales-agent`, `hub/marketing-agent`, `portals/proposals-app` keep their Netlify deploys. Hub uses their APIs in parallel.
2. **No deletions** until Jen verifies hub has full parity + she's comfortable.
3. Commit + deploy at the end of each phase.

---

## Phasing — proposal

Five focused chunks. Each chunk = one session ideally. Each ends with a working deploy + Jen reviews.

**Phase 1 — Brand + fix obvious bugs (foundation).**
- Flip hub to dark brand palette
- Fix Approval Queue, Proposals, Calendar bugs
- Deploy hub-api comms fix to Render
- Result: hub looks right + 3 working pages stop lying about data

**Phase 2 — Comms-first morning workflow.**
- Promote Comms to top of sidebar
- Build out Inbox / Calls / SMS / Drafts with real triage data
- Fix SMS Airtable 403 (PAT scope or table name)
- Daily Brief redesigned with plain-English context

**Phase 3 — Clients section (the big new build).**
- All Clients table
- Per-client deep view template
- Pull data from `clients/<slug>/` + Airtable
- Quick links to portal, site, KPIs

**Phase 4 — Real data for Sales + Marketing.**
- Marketing Strategy: real charts or remove
- Sales Analytics: real KPIs matching Jen's handwritten list
- Status pages for both agents
- Sales pipeline columns match Jen's handwritten flow (prospected → ... → FU4 → prop signed)

**Phase 5 — Finance + Business Intelligence + Competitive.**
- Hub-api routes for finance details
- BI screens (Market Status, Growth Plans, Projected Revenue, Margins)
- Competitive Analysis (need source decision before building)
- Final polish + copy pass

After phase 5: parity discussion. Deletion of standalone apps only if Jen explicitly says go.

---

## What's NOT in this plan

- Deleting `hub/sales-agent/`, `hub/marketing-agent/`, `portals/proposals-app/`. Standalones stay running.
- Mocking any data. If data doesn't exist, screen says so.
- Adding charts where Jen didn't ask for charts.
- Touching the existing 24 pages' core logic (queue actions, composer, etc.) — only re-theming and copy.

---

## Open questions to resolve before phasing starts

1. **Where does client data live today?** `clients/<slug>/` folders? Airtable master base? Both?
2. **Where does competitive analysis data come from?** Manual entry, scraped, or agent-generated?
3. **Hub landing page on open:** Daily Brief or Communications? (Jen said comms is what she checks first — could land directly there.)
4. **Field Flow + Legacy Loop data:** are these agents shipping data yet, or pre-data?
5. **BF-Signal session wraps:** does the API expose "yesterday's wraps" today, or need new endpoint?
6. **Standalone apps:** keep them on the same Render+Netlify deploys, or pull them under a feature flag while hub matures?
7. **Pace:** five phases over ~five sessions, or smaller increments?
