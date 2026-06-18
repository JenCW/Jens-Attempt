# Agent Chatroom Report — Hub plan debate

**Problem**: Critique and refine the hub plan at `docs/sessions/2026-05-11-hub-plan-draft.md`. Jen rejected v1 of the hub fold-in. The plan in that file is the proposed redo.
**Agents**: 3 | **Rounds**: 3 | **Model**: sonnet | **Date**: 2026-05-11

## Participants

| Agent | Role | Final Confidence |
|-------|------|-----------------|
| Agent A | User advocate (Jen's voice) | 8/10 |
| Agent B | Engineer (data feasibility) | 8/10 |
| Agent C | Critic (gaps + standard infra) | 8/10 |

All three converged at the same confidence. No deadlock. Genuine refinement across rounds.

---

## Consensus (all 3 agents agreed by Round 3)

1. **Phase 0 = decisions + contracts BEFORE any UI work.** Not a long planning sprint — short docs, 1–2 days max.
2. **Brand re-skin moves LATE (Phase 4 or 5), not first.** v1 failed because it re-skinned a broken hub. Fix the workflow, then make it pretty.
3. **Approval Queue, Proposals, Calendar bugs = bundled into Phase 1, not their own phase.** ~30 min each.
4. **Comms is mostly already wired** at `hub-api/index.js:2395`. Phase 1 is re-skin + 1 new BF-Signal route (`/sessions/since?date=`) + bug fixes — NOT a rebuild.
5. **`clients/` is empty.** Build the All Clients UI + per-client template as scaffold against `/intelligence/clients`. Seed with `client-delivery/enzo-mortgages/` shape. Real population blocked on first live install.
6. **"Every page must have" checklist** — loading skeleton, empty-state with reason, error state with retry, plain-English copy, responsive behavior declared, keyboard nav, auth check. Enforced per phase.
7. **Auth + observability + mobile = real phase, not 5.5.** Number it honestly.
8. **Landing page = Daily Brief with Comms unread badge top-right.** No more "open question."
9. **Connect = demoted to Settings.** Not top-nav.
10. **Phase count = 6** (P0 + P1 through P5). Not 4, not 5.5.
11. **Standalones stay running** until parity confirmed per agent. Parity = checklist passed + Jen verifies on her side.
12. **Composer stays in product** (it's the only authoring surface for sales/marketing output) — but demoted from top-nav.
13. **Don't schedule BI/Competitive** as a phase yet — no data source decided. Park in "needs source" doc.

---

## Key disagreements (where the agents still split)

### 1. Where Composer lives (after demotion from top-nav)
- **Agent A:** embedded INSIDE Sales and Marketing pages — write a draft in the context of the lead/campaign you're already viewing.
- **Agent B:** submenu under Comms — single authoring surface.
- **Agent C:** Drafts tab inside Comms — same idea as B, different label.

→ **A's framing is strongest for Jen's actual workflow.** Composer is something she DOES inside a workflow, not a destination she GOES to.

### 2. Mobile target
- **Agent A:** phone-first for triage (Daily Brief, Comms, approve/reject); tablet-up for authoring/pipeline.
- **Agent B:** same as A — phone for triage, tablet-up for editors and queues.
- **Agent C:** Daily Brief + Comms phone-usable; pipeline/dashboards/settings tablet-up.

→ **Unanimous on the split. Phone = triage. Tablet-up = build.**

### 3. Phase 5 grouping
- **Agent A:** P5 = auth + observability + mobile polish alone; brand re-skin woven into P3/P4.
- **Agent B:** P4 = brand re-skin as standalone pass; P5 = auth + obs + mobile.
- **Agent C:** P5 = auth + obs + brand re-skin combined (one final pass).

→ **B's split is cleanest.** Brand re-skin is its own pass — applying tokens across all shipped surfaces at once. Auth/obs/mobile = hardening pass after.

---

## Recommended action (orchestrator synthesis)

Lock the 6-phase plan with B's structure, A's mobile + Composer location, C's checklist as the gating mechanism.

### Phase 0 — Decisions + contracts (1–2 days, no UI)
- Write `_platform/foundation/schemas/client.schema.json` — fields, source-of-truth, status enum (matching `/intelligence/clients` envelope).
- Write `_platform/foundation/schemas/daily-brief.schema.json` — what aggregates from BF-Signal + git + n8n.
- Write `docs/api-contracts.md` — `Session`, `QueueItem`, `Conversation`, `Message`, `Prospect`, `Deal`, `Client`, `DailyBrief`. Every endpoint returns `{data, error, sourceStatus}` envelope.
- Write `docs/ui-states.md` — loading skeleton, empty-state-with-reason, error-with-retry primitives. Single component pattern.
- Decide auth: probably "single-user env-var bearer" stub for now. Real auth in P5.
- Decide observability: minimum bar = every API route logs to one Render log stream.
- Fix Approval Queue endpoint mismatch (verify it calls `sales-agent-api/queue` not hub-api/tasks) — 30-min carryover.
- Add BF-Signal `GET /sessions/since?date=` route.

### Phase 1 — Comms re-wire + bug sweep
- Comms: Inbox (real Outlook data), Calls (Retell log), SMS (fix Airtable PAT scope first), Voicemails, Drafts.
- Phone-readable layout for Comms.
- Fix Proposals "Failed to load documents" (env var or service URL).
- Fix Calendar empty fetch.
- Deploy hub-api comms fix to Render (the `tool`→`automation` payload fix from earlier).
- Every page passes the checklist.

### Phase 2 — Daily Brief landing
- Replaces current "Daily ___ Dashboard."
- Cards: Waiting on Me, Overnight Errors, Today's Client Action, Recent Wraps, Comms Badge.
- Pulls from new `/daily-brief` aggregator (combines `/intelligence/communication`, `/sessions/since`, `/morning-brief`).
- Phone-readable.

### Phase 3 — Sales + Marketing surfaces (real data)
- Pipeline columns match Jen's handwritten flow: prospected → enriched → scored → drafted → approved → sent → replied → booked → FU1/2/3/4 → prop sent → prop signed.
- Outreach Analytics with real KPIs (mapped from existing `/analytics` + `/kpis` endpoints — done in P0 contract).
- Marketing: Brand/Strategy, Media to Create (videos/shorts/blogs/social/case studies + status pending→drafted→approved→scheduled→posted), Content Calendar, KPIs (where leads came from, click rate, abandon rate, push notifs).
- Composer embedded inside Sales and Marketing pages (not top-nav).
- Status pages: each agent shows last run + errors + success rate.
- Tablet-up acceptable for these.

### Phase 4 — Clients scaffold + Finance
- All Clients table backed by `/intelligence/clients`. Empty-state honest ("no installs yet").
- Per-client deep view: build status (A onboarding → B brand build → C website → KPIs/SEO), CRM status, Field Flow status, Legacy Loop status, current issues, tasks pending + owner. Quick links: portal, website, KPI dashboard.
- Seed shape from `client-delivery/enzo-mortgages/`.
- Finance: Daily Ledger, Revenue Forecast, Subscribers, Reports — backed by new hub-api routes.

### Phase 5 — Brand re-skin + hardening
- Apply `_platform/foundation/brand/tokens.css` (dark editorial, teal `#21B9B2`/`#2BE9D9`, Poppins) across all shipped surfaces in one pass.
- Replace current light theme in `hub/app/src/index.css` `:root`.
- Update `bf-agent-skin.css` token shim to match dark brand.
- Real auth.
- Sentry or equivalent error tracking.
- Mobile pass: phone audit on Daily Brief + Comms + triage actions. Tablet-up pass on everything else.
- Accessibility pass (keyboard, focus states, color contrast).

### Deferred (named, not phased)
- BI dashboards (Future Market Status, Growth Plans, Projected Revenue, Margins) — needs data source decision.
- Competitive Analysis (company + per-client) — needs source decision.
- Composer top-nav cut (now embedded inside Sales/Marketing pages instead).

---

## Unresolved risks

1. **Phase 0 contracts may surface bigger disagreements than expected.** If `/intelligence/clients` returns nothing useful, P4 scaffold becomes "build the route too" — adds maybe a day.
2. **Auth answer reshapes P5 scope.** If Jen wants real auth (not env-var bearer), P5 doubles in length.
3. **Marketing KPI mapping (P0 contract → P3 build).** If Jen's handwritten KPI list doesn't map to existing API fields, either new endpoints get written or the metric drops. Surfacing this before building UI was a key insight — but it still might require backend work.
4. **Clients data shape from `enzo-mortgages` may not generalize.** Using one client as a seed for a schema risks baking in assumptions only true for that client.
5. **Phone-first for Daily Brief means responsive design from day 1**, not a P5 add-on. Need to commit to that constraint in P0.
6. **No mention of WebSocket or polling for live data.** Will Approval Queue auto-update or require refresh? Jen will notice.

---

## Debate highlights

- **Round 1 → Round 2 mind-changes**: A conceded "lead with Clients" was wrong after B pointed out `clients/` is empty. C conceded "one fully populated client in P1" was tail-wagging-dog.
- **A vs B on Comms size**: A initially treated Comms as a "rebuild" (P1 major work). B caught that `hub-api/index.js:2395` already aggregates Outlook+Retell — it's a re-skin + 1 new BF-Signal route, not a rebuild. A conceded.
- **C's Phase 0 won the framing battle**: A initially called it "more planning Jen would reject." By Round 2 A conceded contracts must precede UI. By Round 3 all three agreed P0 = decisions + contracts in 1–2 days.
- **Composer fight resolved by use case**: started 3-way disagreement (cut / submenu / Drafts tab). Ended unanimous: demote from top-nav, embed where the work happens.
- **"5.5" vs Phase 5**: C correctly called out that decimal-numbering signals "optional." All three locked on 6 honest phases.

---

## Full transcript

See `active/chatroom/chat.json` for the structured Round 1/2/3 entries.
