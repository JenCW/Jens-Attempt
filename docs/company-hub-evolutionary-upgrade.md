# Company Hub — evolutionary upgrade

Date: 2026-05-21
Branch: `feat/hub-shell-foundation`
Status: design doc — no code written yet, waiting on Jen go

## What this is

Jen asked for a 12-section sidebar-first command center. Audit showed `hub/app/` already has 35+ pages, full sidebar nav, and 30+ wired hub-api routes. So this is an **evolutionary upgrade**, not a rebuild:

- Relabel the existing sidebar into 12 sections.
- Port the `/tmp/hub-dash-c` prototype layout (option C — picked 2026-05-21) into a new Daily Dashboard composite that becomes section 1.
- Add the 2-3 sections that genuinely don't exist (Website, Offerings/Pricing, top-level Tasks page).
- Wrap the existing pages under the new section labels.
- Visual layer = the `.op-card` / `.op-pill` / JetBrains Mono tokens already in `tailwind.config.js` + `src/index.css` from this morning's spec.

No shadcn. No Tremor. No `/tmp` prototype apps. All code lands in `hub/app/`.

## Gap matrix — Jen's 12 sections vs what already exists

| # | Section | Status | Existing files |
|---|---|---|---|
| 1 | Daily Dashboard | partial | `MorningBrief.tsx` + `AgentCommandCenter.tsx` exist but layout this morning was rejected. New composite needed. |
| 2 | Communications | exists | 4 pages: `comms/Inbox.tsx`, `comms/Calls.tsx`, `comms/Sms.tsx`, `comms/Drafts.tsx`. Missing: one unified triage box on Daily Dashboard. |
| 3 | Tasks | partial | `TaskList.tsx` component + `/tasks` API. No top-level page. |
| 4 | Website | missing | Nothing dedicated. Website signals scattered in `BusinessIntelligence.tsx`. |
| 5 | Market / SERP / Competitive | partial | `BusinessIntelligence.tsx` + `/intelligence/market-landscape` API have signals. No competitor table, no SERP, no keyword grid. |
| 6 | Clients | partial | `ClientUpdates.tsx` + `/intelligence/clients` exist. No client detail drilldown page. |
| 7 | Sales | exists | 7 pages: Dashboard, ICP, Pipeline, Approval Queue, Composer, Analytics, Connect. |
| 8 | Marketing | exists | 7 pages: Dashboard, Strategy, Calendar, Approval Queue, Composer, Analytics, Connect. |
| 9 | Business Intelligence | exists | `BusinessIntelligence.tsx`. |
| 10 | Offerings / Pricing | missing | Nothing. |
| 11 | Financials | exists | 5 pages: Overview, Stripe, Invoices, AR/AP, Churn. |
| 12 | Agents / Runs / Work Sessions | partial | `AgentCommandCenter.tsx` + `Automations.tsx` + `AgentControl.tsx` + `/agents/status` + `/intelligence/updates`. Scattered. Needs unified grid + git activity feed. |

**Score:** 5 exist, 5 partial, 2 missing.

## Sidebar relabel map

Current `NAV_LINKS` in `hub/app/src/App.tsx:43` has 7 groups. Move to 12 sections (Daily Dashboard at top, group rest):

```
NEW SIDEBAR                          OLD ROUTE(S) THAT BACK IT
─────────────────────────────────────────────────────────────
1.  Daily Dashboard                  NEW route: #daily (composite, see below)
2.  Communications                   keeps #comms-inbox/calls/sms/drafts (4 pages)
3.  Tasks                            NEW route: #tasks (wraps TaskList.tsx)
4.  Website                          NEW route: #website (new page)
5.  Market / SERP / Competitive      NEW route: #market (new page, pulls /intelligence/market-landscape)
6.  Clients                          keeps #clients + NEW #clients/<slug> drilldown
7.  Sales                            keeps all 7 sales-* routes, regrouped
8.  Marketing                        keeps all 7 marketing-* routes, regrouped
9.  Business Intelligence            keeps #intelligence
10. Offerings / Pricing              NEW route: #offerings (new page)
11. Financials                       keeps all 5 finance-* routes, regrouped
12. Agents / Runs / Work Sessions    NEW route: #agents (unified grid wrapping AgentCommandCenter + Automations + AgentControl + git feed from /intelligence/workspace)
```

**Routes deprecated by relabel:** none. Old routes stay accessible by hash; sidebar just renames groups.

**Implementation:** edit `NAV_LINKS` array + `groupedNav` reducer at `App.tsx:543`. Component imports unchanged for sections 2/7/8/9/11. New imports for sections 1/3/4/5/10/12.

## Daily Dashboard composite (section 1)

Ports `/tmp/hub-dash-c/src/App.tsx` layout into `hub/app/src/pages/DailyDashboard.tsx` + 7 card subcomponents under `hub/app/src/components/daily-dashboard/`. Mocked data lives in `hub/app/src/data/dashboard-mock.ts` (copied from `/tmp/hub-dash-c/src/data.ts`). Real data wires card-by-card after layout lands.

**Card inventory + data source plan:**

| Card | C source | Real data source | Mock until |
|---|---|---|---|
| Topbar metric ribbon | `topMetrics` | `/morning-brief` + `/intelligence/sales` + `/intelligence/communication` | Phase 2 |
| Comm feed (unified timeline) | `commFeed` | new `/intelligence/comm-feed` route — merges Gmail + Retell + Twilio + Cal | Phase 3 |
| Action pipeline | `actionPipeline` | new schema; needs Airtable table | Phase 4 |
| Triaged emails | `triagedEmails` | `/intelligence/communication` (already returns top-5 triaged Outlook) | Phase 2 |
| Receptionist log | `receptionistLog` | new — Retell call-log endpoint | Phase 3 |
| Calendar week | `calendarWeek` | new — Google Calendar API wiring | Phase 4 |
| Follow-up engine | `followUps` | new — admin-agent surfaces; needs schema | Phase 4 |
| Flywheel (Brand/Contact/Field/Legacy) | `flywheel` | aggregate stage counts from Airtable | Phase 3 |
| Legacy Loop nurture pipeline | `legacyLoopWeek` | new — `/legacy-loop/touches` endpoint | Phase 4 |

**Stack constraint:** hub/app is React 18 + lucide-react + tailwind. No shadcn, no Tremor, no radix beyond checkbox + scroll-area. All C cards reimplemented with `.op-card` + lucide icons + native HTML elements.

## Phase plan

| Phase | What ships | Risk | Touches |
|---|---|---|---|
| **1** | This doc + sidebar relabel + Daily Dashboard composite with mock data | low | `App.tsx`, new `pages/DailyDashboard.tsx`, new `components/daily-dashboard/*`, new `data/dashboard-mock.ts` |
| **2** | Wire topbar metrics + triaged emails to real APIs | low | new card data hooks; no API changes |
| **3** | Build `/intelligence/comm-feed`, receptionist log, flywheel aggregator | medium | hub-api routes + Airtable queries |
| **4** | Calendar, follow-ups, action pipeline, legacy loop touches | medium-high | new schemas + new APIs |
| **5** | Missing sections — Website, Offerings/Pricing, Tasks top-level, Clients drilldown, Agents grid | medium | new pages + supporting routes |
| **6** | Aesthetic drop-in across all existing pages (apply `.op-card`/.op-pill/JetBrains Mono) | low | per-file CSS, no logic |

**This doc covers phase 1.** Phases 2-6 each get their own go from Jen, no auto-roll.

## What this doc deliberately does NOT do

- Doesn't write 6 separate spec docs (`product-spec`, `sidebar-architecture`, `data-model`, `api-integration-plan`, `daily-brief-spec`, `agent-run-monitoring`). One doc, one place, link-don't-fork.
- Doesn't replace any existing page. All 30+ existing pages stay where they are — sidebar just regroups them.
- Doesn't change any hub-api route in phase 1. Card data is mocked until phase 2.
- Doesn't add new deps to `hub/app/package.json` in phase 1.
- Doesn't auto-roll into phases 2-6. Each phase is gated on explicit Jen go.

## Replacement justifications

None in phase 1. Everything is additive.

Phase 6 visual drop-in *modifies* existing components in place but doesn't replace them — same logic, different className. If any phase later proposes a true replacement (e.g. rewriting `MorningBrief.tsx` to merge into `DailyDashboard.tsx`), it'll get a full justification table at that time.

## Decisions still needed from Jen

1. **Doc looks right?** If yes → I do phase 1 (sidebar relabel + DailyDashboard composite + mock data).
2. **Light or dark sidebar?** C prototype uses `bg-brand-deep` dark sidebar. Current hub uses dark sidebar already. Stay dark? (Default: yes — matches C.)
3. **Keep old sidebar groups visible during transition, or hard-cut?** Hard-cut means after the PR the sidebar looks like the 12 sections — old labels gone. Soft-cut would dual-label for a session. (Default: hard-cut — less confusing.)
4. **One PR for phase 1, or split (doc commit → relabel commit → composite commit)?** (Default: one PR — phase 1 is the visible spine.)
