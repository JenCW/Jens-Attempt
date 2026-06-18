# branded+Flow — build-it-solid TODO

**Created:** 2026-05-04
**Owner:** Jen
**Rule:** persistent. one at a time. no deviation. cross items off only when verified end-to-end.

## Goal

Take branded+Flow from "scaffold with broken pipes" to "system you can sell at $12,500 install + $2,500/mo without falling on your face."

**Sequence:**
1. Business OS — every dept running daily, real outputs, real data (sales → marketing → finance → hub)
2. Client Delivery Factory — every workspace verified
3. Dummy company (Jen plays the builder) → run through every workspace
4. Land in clients/ when whole pipeline works end-to-end

---

## PHASE -1 — Folder-as-workspace shape (lightweight, no app moves)

Per Clief Notes Foundation Module 3: each room gets `CONTEXT.md` (room instructions). Top-level `CLAUDE.md` becomes a router with task→folder table. **Skipping** heavy restructure (app moves, `_platform`→`_runtime` rename, etc.) until after business-os runs solid for 7 days. This is just the labels.

**Constraints (per Clief Notes 3.3 Common Mistakes):**
- CLAUDE.md ≤ 50 lines (Mistake 1)
- Routing table required (Mistake 2)
- Each CONTEXT.md = 80% about the work, 20% about behavior (Mistake 4)
- `Last updated: YYYY-MM-DD` line at top of every CONTEXT.md (Mistake 5)

**Tasks:**

- [ ] **-1.1** Rewrite `CLAUDE.md` as router (≤ 50 lines): identity + folder map + task routing table + naming conventions + link out to operating-contract for hard rules
- [ ] **-1.2** Move existing operating-philosophy CLAUDE.md content → `_platform/foundation/operating-contract.md` (kept for reference, not loaded by default)
- [ ] **-1.3** Write `business-os/CONTEXT.md` (room: "Jen's company ops")
- [ ] **-1.4** Write `business-os/sales/CONTEXT.md` (initial draft — refined in Phase 1.10 after 7 days of use)
- [ ] **-1.5** Write `business-os/marketing/CONTEXT.md`
- [ ] **-1.6** Write `business-os/finance/CONTEXT.md`
- [ ] **-1.7** Write `business-os/operations/CONTEXT.md`
- [ ] **-1.8** Write `business-os/administration/CONTEXT.md`
- [ ] **-1.9** Write `hub/CONTEXT.md`
- [ ] **-1.10** Write `client-delivery/CONTEXT.md` (will rename folder later in Phase 12 if/when restructuring)
- [ ] **-1.11** Write `client-delivery/factory/CONTEXT.md`
- [ ] **-1.12** Create `clients/` folder + `clients/CONTEXT.md` (empty placeholder until Phase 8 dummy creation)
- [ ] **-1.13** Verify: nothing deployed broke (no Render touched). Nothing renamed. Just files added.

**Exit criteria:** Open CLAUDE.md → see routing table. Type "run sales" → know exactly which folder to enter and what to read. All in <30 seconds.

---

## PHASE 0 — Run business-os where the env already lives (Render)

Per the operating contract and the global rule "NEVER ask Jen to add env vars manually," business-os should not run locally with a hand-copied `.env`. The keys already live in the Render environment group `BrandedFlow_Environment_Group`. The right place to run these scripts is on Render, with that env group attached. Each business-os run becomes a Render cron job (or is fired from the existing MCP server). Keys read straight from `process.env` the way the contract describes. No local `.env`, no copying, no manual setup.

- [ ] **0.1** Confirm a Render service can host the business-os runs (either the existing MCP server runs them on cron, or each dept gets its own Render cron service). Decide which.
- [ ] **0.2** For each of the 3 depts (sales, marketing, finance), wire `run.js` to be invoked by a Render cron job with `BrandedFlow_Environment_Group` attached.
- [ ] **0.3** First test run on Render — pick sales as the smoke test. Trigger the Render cron job manually. Confirm it reads its keys, loads from Airtable, and writes back to `hub/outputs/company/sales/status.json` (or wherever its writeback path points).
- [ ] **0.4** Verify the dashboard at `hub.brandedandflow.com` shows the new status.json from the Render-run job, not stale content.

**Note:** if Jen ever wants to dry-run something on her laptop for debugging, the right pattern is to fetch the env group via the Render API at script start (no file written to disk), not to write a `.env`. We will not put that in the standard build path — it's a debug-only escape hatch.

---

## PHASE 1 — Sales OS

Last run: 2026-04-27. Status: ERROR (missing keys) + 0 emails sent + 0 leads added.

- [ ] **1.1** Confirm env from Phase 0 unblocks sales (re-run `node business-os/sales/run.js`)
- [ ] **1.2** Verify Airtable connection — confirm Leads table reads (`tblgBfPe1cOgwnQHr`)
- [ ] **1.3** Verify Anthropic connection — confirm Claude responds with test prompt
- [ ] **1.4** Verify Instantly connection — confirm campaign list returns
- [ ] **1.5** Verify Apify connection — confirm SoCal Google Maps scraper runs (1 result)
- [ ] **1.6** Run sales end-to-end in DRY-RUN mode (no actual sends). Inspect outputs.
- [ ] **1.7** Send 1 cold email to YOUR own test address. Verify it lands.
- [ ] **1.8** Send 1 follow-up to a stale lead test record. Verify cadence logic.
- [ ] **1.9** Add validation gate: review queue before any cold email goes out (per skills-vs-harnesses doc — human approval gate on irreversible)
- [ ] **1.10** Write `business-os/sales/CONTEXT.md` (folder-as-workspace pattern). Per Foundation 3.3: 80% about the work, 20% about behavior.
- [ ] **1.11** Schedule sales daily run (Render cron or local cron — pick one)
- [ ] **1.12** Run sales for 7 days. Track: emails sent, replies, leads added, errors. Goal: 0 errors, ≥1 reply by day 7.

**Exit criteria:** Sales sends real email daily, lands in Airtable, no errors for 7 days running.

---

## PHASE 2 — Marketing OS

Last run: 2026-04-25. Status: ERROR (missing keys) + 0 posts generated.

- [ ] **2.1** Confirm env unblocks marketing
- [ ] **2.2** Verify Airtable + Anthropic connections
- [ ] **2.3** Generate first post draft. Save to `business-os/marketing/outputs/`. Confirm output is on-brand (matches voice rules in `_platform/foundation/operating-contract.md` "How to talk" section)
- [ ] **2.4** **Decide social scheduler** — Late vs Blotato (per your reference doc `social_scheduler_blotato_vs_late_cleaned_transcript.md`). Recommend Late for multi-account/scheduling. Decide.
- [ ] **2.5** Wire chosen scheduler. Test: 1 post scheduled + posted to 1 platform
- [ ] **2.6** Add validation gate: post draft requires your approval before publish
- [ ] **2.7** Write `business-os/marketing/CONTEXT.md`
- [ ] **2.8** Schedule marketing daily run
- [ ] **2.9** Run marketing for 7 days. Track: drafts generated, posts approved, posts published.

**Exit criteria:** Marketing publishes ≥3 approved posts in 7 days. All on-brand.

---

## PHASE 3 — Finance OS

Last run: 2026-04-25. Status: ERROR (Stripe not connected). $0 revenue tracked.

- [ ] **3.1** Add `STRIPE_SECRET_KEY` to `.env` (from Render env group)
- [ ] **3.2** Run finance/run.js — verify Stripe balance returns (even if $0)
- [ ] **3.3** Verify Airtable client table reconciles with Stripe customers (currently 0 vs 0 — needs at least the AQ Remodeling + Enzo Mortgages prior projects if those went through Stripe)
- [ ] **3.4** Configure Stripe products (Foundation $12,500 + Elevate $14,500 + monthly tiers)
- [ ] **3.5** Test create-customer flow with dummy address
- [ ] **3.6** Test create-invoice flow
- [ ] **3.7** Test webhook receiver — Stripe → Airtable
- [ ] **3.8** Write `business-os/finance/CONTEXT.md`
- [ ] **3.9** Schedule finance daily run
- [ ] **3.10** Run finance for 7 days. Track: balance, revenue, churn.

**Exit criteria:** Finance pulls real Stripe data daily. Test invoice creates + webhooks fire.

---

## PHASE 4 + 5 — REMOVED (2026-06-01)

The Operations OS and Administration OS departments were removed from `business-os/`. Service-health monitoring and inbox/phone/calendar are no longer run as internal departments. (Their code is recoverable from git history if ever needed.)

---

## PHASE 6 — Hub

Hub is the operator dashboard where all 5 dept statuses converge. Currently exists but stale — last status April 25.

- [ ] **6.1** Verify hub-api (Render service) responds to `/status` endpoint
- [ ] **6.2** Verify hub-app (Netlify) loads + shows all 5 dept status cards
- [ ] **6.3** Confirm "live" data — not just status.json files from 9 days ago
- [ ] **6.4** Add daily digest delivery — Telegram OR email summarizing yesterday's runs
- [ ] **6.5** Write `hub/CONTEXT.md`
- [ ] **6.6** Open hub.brandedandflow.com daily for 7 days. Confirm: see business state in 30 seconds, no clicking around.

**Exit criteria:** Open hub URL → see exactly what business did yesterday + what to do today, in under 30 seconds.

---

## PHASE 7 — Client Delivery Factory prep

Before bringing in dummy builder, verify factory machinery itself is intact.

- [ ] **7.1** Audit `client-delivery/factory/workspaces/` — confirm 12 workspaces still present (brand-os, crm, design-production, elevate-optional, email-marketing, fieldflow, nurture, onboarding, portal, reporting, research, website)
- [ ] **7.2** For each workspace: read its directive.md. Confirm it describes intent clearly.
- [ ] **7.3** Verify factory/`milestones/manifest.json` 47 phases all reference valid workspaces
- [ ] **7.4** Verify factory/`_templates/` has the starting kit a new client folder needs
- [ ] **7.5** Verify factory/`systems/` has the eval/refine/runner machinery
- [ ] **7.6** Write `client-delivery-factory/CONTEXT.md` (the wrapper)

**Exit criteria:** Factory inspection passes — no missing pieces, no broken refs.

---

## PHASE 8 — Dummy builder creation

You play the builder. Realistic SoCal custom home builder persona.

- [ ] **8.1** Jen picks: builder name + city + project size + distinguishing trait
- [ ] **8.2** Create `clients/{dummy-name}/` folder from `_template`
- [ ] **8.3** Write builder's CONTEXT.md (you fill it as if you were them)
- [ ] **8.4** Run onboarding workspace end-to-end against dummy. Document every prompt, gap, friction point.

**Exit criteria:** Onboarding produces a folder ready for the rest of the factory to act on.

---

## PHASE 9 — Dummy through every CDF workspace

Run dummy through each workspace. Find what breaks. Fix. Repeat.

- [ ] **9.1** Research workspace — produce ICP, competitive analysis, niche definition, differentiation for dummy
- [ ] **9.2** Brand-OS workspace — produce brand strategy, positioning, voice, color, typography, logo direction, guidelines (Brand OS app already deployed — actually use it)
- [ ] **9.3** Website workspace — build dummy's site (deploy to throwaway Netlify)
- [ ] **9.4** Design-production workspace — produce assets (logo files, social templates, etc)
- [ ] **9.5** CRM workspace — create dummy's Airtable base
- [ ] **9.6** Email-marketing workspace — first nurture sequence drafted
- [ ] **9.7** Fieldflow workspace — Field Flow app instance for dummy. Test voice note → sub flow.
- [ ] **9.8** Portal workspace — Client Portal instance for dummy. Confirm dummy can log in.
- [ ] **9.9** Nurture workspace — Legacy Loop sequence (birthdays/weather/maintenance/milestones)
- [ ] **9.10** Reporting workspace — KPI dashboard for dummy
- [ ] **9.11** Document gaps for each workspace. Fix critical-blocker gaps inline. Defer cosmetic gaps.

**Exit criteria:** Dummy has a fully-installed branded+Flow system. You can demo it like a real client.

---

## PHASE 10 — Pricing + viability validation

Now that dummy is fully installed, math the unit economics.

- [ ] **10.1** Total time tracked (across Phase 8-9): how many hours did the install take?
- [ ] **10.2** Total Anthropic API cost across the install: $X
- [ ] **10.3** Total Render + Netlify + Airtable + Stripe + Apify + Instantly + Twilio + Retell monthly cost per client: $Y
- [ ] **10.4** Math: $12,500 install / hours = $/hr. Is that reasonable for your time?
- [ ] **10.5** Math: $2,500/mo - ($Y per client) = your margin. Is it sustainable at 5 clients? 10 clients?
- [ ] **10.6** Document in `docs/unit-economics.md` — these numbers persist for every future pricing decision

**Exit criteria:** Numbers exist. Margin > 70% per client.

---

## PHASE 11 — First real install

Only after Phase 10 numbers green-light.

- [ ] **11.1** Identify first real client (beta or paid). Pre-screen against ICP.
- [ ] **11.2** Pre-install checklist — run through dummy install one more time as warmup
- [ ] **11.3** Install. Track every deviation from dummy install.
- [ ] **11.4** 30-day post-install shakedown. Daily check-ins.
- [ ] **11.5** Capture lessons. Update directives. Update CONTEXT.md per workspace.
- [ ] **11.6** Decision point: scale (open to more clients) OR fix gaps (run client #2 only after gaps closed)

**Exit criteria:** First client installed, system running for them daily, no critical issues for 30 days.

---

## Status tracking

Mark each item with date completed. Don't skip. Don't reorder.

When you hit a blocker that can't be fixed in <2 hours, STOP, document the blocker as a sub-task, and decide: fix now or defer. No "we'll come back to it" — either it's fixed or it's a new tracked task.

## Mid-stream rules

- One phase fully green before next phase starts
- Each `CONTEXT.md` is short (under 1 page) and describes WORK not behavior (per Foundation 3.3 Mistake 4)
- Add `Last updated: YYYY-MM-DD` to every CONTEXT.md you write
- No structural restructure of the repo until business-os + factory both work daily for 7 days. Restructure becomes a Phase 12 if still wanted.
