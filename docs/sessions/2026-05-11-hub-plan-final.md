# Hub plan — final synthesis (after agent debate)

> Step 5. Three-agent debate over 3 rounds locked on this 6-phase plan. Confidence 8/10 across all three.
> Source: `active/chatroom/chatroom_report.md` + `active/chatroom/chat.json`.

---

## What the team agreed on (no debate)

1. **Decide before you build.** Phase 0 = short contracts + decisions doc. 1–2 days, no UI.
2. **Brand re-skin goes LAST.** v1 failed because we re-skinned a broken hub. Fix the workflow first, then make it pretty.
3. **Comms is mostly already wired** — it's a re-skin + 1 new BF-Signal route + bug fixes. NOT a rebuild. Saves a session.
4. **`clients/` is empty.** Build Clients UI as scaffold + seed shape from `client-delivery/enzo-mortgages/`. Real population happens when first install lands.
5. **"Every page must have" checklist** — loading skeleton / empty state with reason / error with retry / plain-English copy / responsive declared / keyboard nav. No page ships without it.
6. **Landing = Daily Brief with Comms badge.** Decided. Not an open question anymore.
7. **Mobile split: phone-first for triage (Daily Brief, Comms, approve/reject), tablet-up for editors / pipeline / dashboards.** You live on your phone for triage; you build at your desk.
8. **Composer stays, demoted from top-nav.** Embedded inside Sales + Marketing pages — write a draft from where you're reading the lead/campaign.
9. **Connect demoted to Settings.** Not a top-nav destination.
10. **BI dashboards + Competitive Analysis = deferred, not phased.** Need data source decision first.
11. **6 phases (P0 + P1–P5)**. Not 4. Not "5.5." Auth + observability + mobile + brand = real work, real phase.
12. **Standalones stay running** until you confirm parity per agent. Parity = checklist passes + you verify on your side.

---

## The plan — 6 phases

### Phase 0 — Decisions + contracts (1–2 days, no UI)

Write four short docs. No code yet.

- `_platform/foundation/schemas/client.schema.json` — what is a client record? Status enum (A onboarding / B brand build / C website / KPIs/SEO / CRM / Field Flow / Legacy Loop). Source of truth (folder vs Airtable vs API).
- `_platform/foundation/schemas/daily-brief.schema.json` — what aggregates? BF-Signal session wraps + git activity + n8n overnight runs + "most important thing today" rule.
- `docs/api-contracts.md` — every endpoint returns `{data, error, sourceStatus}`. Lock the shape for `Session`, `QueueItem`, `Conversation`, `Message`, `Prospect`, `Deal`, `Client`, `DailyBrief`.
- `docs/ui-states.md` — single component pattern for loading / empty / error. Every page uses these.

Bug fixes that ride in this phase (carryover, not phase work):
- Approval Queue endpoint mismatch (~30 min — hub probably calls wrong base URL).
- Add BF-Signal `GET /sessions/since?date=` route.
- Map your handwritten KPI list to existing `/analytics` + `/kpis` field names. If a field doesn't exist, decide add-or-drop NOW (before building UI).

Decide (don't defer):
- Auth approach. Recommend "env-var bearer stub now, real auth in P5."
- Observability bar. Recommend "every API route logs to one Render log stream."

### Phase 1 — Comms re-wire + bug sweep

The first thing you open hub for.

- Inbox (real Outlook, triage categories from existing `/intelligence/communication`).
- Calls (Retell call log).
- SMS (fix the Airtable 403 PAT scope first).
- Voicemails.
- Drafts (admin-agent drafts awaiting you).
- Phone-readable layout.
- Fix Proposals "Failed to load documents" (env var or service URL).
- Fix Calendar empty fetch.
- Deploy hub-api comms fix to Render (the `tool` → `automation` payload bug already fixed locally).
- Every page passes the checklist.

### Phase 2 — Daily Brief landing

Replaces "Daily ___ Dashboard."

- Cards: Waiting on Me / Overnight Errors / Today's Client Action / Recent Wraps / Comms Unread Badge.
- Backed by a new `/daily-brief` aggregator combining `/intelligence/communication`, the new `/sessions/since`, and `/morning-brief`.
- Plain-English copy on every card. No raw labels. "3 emails need a reply" not "AWAITINGAPPROVAL".
- Phone-readable.

### Phase 3 — Sales + Marketing (real data)

- **Sales Pipeline** with your handwritten flow: prospected → enriched → scored → drafted → approved → sent → replied → booked → FU1/2/3/4 → prop sent → prop signed.
- **Outreach Analytics** with KPIs mapped in P0 (where leads came from, click rate, abandon rate, push notifs).
- **Marketing Brand/Strategy** — daily trend update + topic queue (daily/pull/monthly).
- **Media to Create** — videos / shorts / blogs / social / case studies. Status: pending → drafted → approved → scheduled → posted.
- **Content Calendar** — scheduled / approved / posted.
- **Marketing KPIs** — same mapping pass.
- **Composer embedded** in both Sales and Marketing pages (not top-nav).
- **Status pages** for each agent — last run, errors, success rate.
- Tablet-up acceptable.

### Phase 4 — Clients scaffold + Finance

- **All Clients table** backed by `/intelligence/clients`. Honest empty state ("no installs yet").
- **Per-client deep view** template: Name, Current Build Status (A/B/C/KPIs/CRM/Field Flow/Legacy Loop), Current Issues, Tasks Pending + Responsible Party. Quick links: portal, website, KPI dashboard.
- Seed shape from `client-delivery/enzo-mortgages/`.
- **Finance**: Daily Ledger (balance + available), Revenue Forecast (projected annual, rates, margins), Subscribers (new, due dates), Reports.
- New hub-api routes for finance: `/finance/ledger`, `/finance/forecast`, `/finance/subscribers`, `/finance/reports`.

### Phase 5 — Brand re-skin + hardening

- Apply `_platform/foundation/brand/tokens.css` (dark editorial, teal `#21B9B2` / `#2BE9D9`, Poppins) across every shipped surface in ONE pass.
- Replace light theme in `hub/app/src/index.css` `:root`. Update `bf-agent-skin.css` token shim to dark brand.
- Real auth (replaces env-var stub).
- Sentry or equivalent error tracking.
- Mobile pass: phone audit on Daily Brief + Comms + triage actions. Tablet-up pass on everything else.
- Accessibility: keyboard nav, focus states, color contrast.

### Deferred (named, not scheduled)

- **BI dashboards** (Future Market Status, Growth Plans, Projected Revenue, Margins) — needs data source decision before scheduling.
- **Competitive Analysis** (company + per-client) — same.

---

## Where to go from here

Pick one of these to start the next session:
- **Option 1:** Do Phase 0 yourself with Claude — 1–2 days of writing schema docs and making decisions. No code touches anywhere.
- **Option 2:** Skip Phase 0 doc-writing, talk through the decisions verbally next session, and let Claude write the schemas inline at the top of each phase's first day.
- **Option 3:** Adjust the plan first before starting — anything in the consensus list you disagree with, anything in the phase plan you'd reorder.

---

## Risks the team flagged (not fully resolved)

1. Phase 0 contracts may surface bigger disagreements than expected. If `/intelligence/clients` returns nothing useful, P4 scaffold becomes "build the route too" — costs maybe a day.
2. Auth answer reshapes P5. Env-var stub now keeps P5 small; if you want real auth, P5 roughly doubles.
3. KPI mapping (P0 → P3) — if your handwritten list doesn't map to existing fields, either new endpoints get written or the metric drops. Surfacing it before UI was the key insight, but it still might require backend work.
4. `enzo-mortgages` as Clients schema seed may not generalize to future clients.
5. Phone-first Daily Brief means responsive from day 1, not P5. Commit to that constraint in P0.
6. No live-data plumbing decided. Approval Queue: refresh-to-update or WebSocket? You'll notice the difference.

---

## What gets thrown away from v1

Nothing. The skeleton stays. Standalone apps stay. The 24 ported pages stay (they need re-skin + real data + checklist pass, not deletion). The `bf-agent-skin.css` scoping pattern stays.

What changes: phasing, sequencing, and the contracts that prevent v2 from being v1 with prettier paint.
