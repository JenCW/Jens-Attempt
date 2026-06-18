# Directive: Sales — Outbound, Inbound, Pipeline

**Status:** active
**Owner:** Jennifer Cortez-Walters
**Workspace:** `business-os/sales/`
**Inherits from:** `_platform/foundation/directives/00-ogevu.md`
**Last updated:** 2026-06-11 (rebuilt against the locked offer; replaced the May-era custom-home-builder framing)
**Scope:** Governs how branded+Flow finds and qualifies small, owner-led residential remodelers, moves them to a signed 5-pillar front-office install, and keeps the pipeline visible in Hub.

---

## The offer (locked 2026-06-06 — do not reopen without Jen)

- **Product:** the 5-pillar AI front office — done-for-you, 24/7, sold as ONE bundle on a managed retainer. Full product from day one. No pilots, no stripped-down entry offers, no time-boxed demos as the offer.
- **The five pillars (always sold together; the receptionist is never standalone):**
  1. **Answer** — AI phone receptionist: answers every call, qualifies new prospects, books, takes detailed messages, posts to the Hub.
  2. **Triage** — daily comms: email/voicemail/owned-lead texts into one prioritized daily list + calendar/reminders.
  3. **Follow-up** — instant speed-to-lead on owned leads + multi-touch nurture + auto CRM updates.
  4. **Visibility** — digital presence and legitimacy (presence only, NOT lead-gen): monthly strategy + 1 post/week on top 4 platforms + GBP posts/review replies.
  5. **The Hub** — one responsive, phone-accessible dashboard; the owner finally sees everything.
- **Pricing (internal anchor — see `docs/pricing.md`):** $1,500/mo + $2,000 one-time setup. Founding rate $1,200/mo locked for life, first 2–3 clients only, in exchange for case-study rights + testimonial. **Public posture: "priced on a call." Never put prices in cold emails, the website, or any public surface.** Jen quotes the number live.
- **THE PITCH:** all five pains, equal weight — missed calls · comms/admin chaos · leads going stale from weak follow-up · weak/dead digital presence · zero owner visibility. Never lead with the receptionist alone; a bare AI phone bot is a $99 commodity. The moat is the done-for-you bundle plus Jen's 20+ years in construction.
- **Does NOT:** generate leads, resolve project status, handle vendor/sub payments, quote money on calls, generate proposals, or cold-contact homeowners. Never claim otherwise.
- **Retired names — never use:** Field Flow, Legacy Loop, Foundation/Elevate tiers, SiteSignal/SiteSync, Sarah (the old demo receptionist), the "$2,500 demo/starter" offer, "the CRM" as a standalone product. The receptionist demo persona is Marissa.

---

## Outcome

Qualified small, owner-led residential remodelers flow into the pipeline at a steady pace. Each gets qualified fast — inside a week of first contact. Warm, interested prospects land in front of Jen with context; Jen closes them herself on a call. Closed deals trigger the 5-pillar install per `client-delivery/`. Pipeline state stays visible in Hub. Jen's prospecting hours drop as the system carries the repetitive load.

---

## ICP

- **Yes:** residential remodelers — small, owner-led firms. Kitchen & bath and design-build remodelers included. The buyer is the OWNER (usually older, built the business, still carrying calls/follow-up/admin personally).
- **No:** national or production builders (KB Home, Toll Brothers, etc.), franchises (G.J. Gardner, etc.), pure new-construction custom builders, spec/volume operators, flippers remodeling their own inventory, commercial-only contractors, single-trade shops (roofing/solar/windows only).
- **Later/secondary, not now:** custom builders, electricians.
- Full scoring rules: `business-os/sales/prospecting-rules.md`.

---

## Sales model (how Jen sells)

- Jen builds; AI handles capture and nurture; **Jen closes warm, interested prospects herself.**
- Outreach is private, one-to-one, written, at her pace — plus approved public self-promotion (e.g., AI@50 videos).
- **No cold calls — ever.** Scraped ICP lists are targeting intelligence only.
- **The CTA is a reply, not a phone call** (Jen, 2026-06-11): cold email asks for a reply to a 15-minute look. No demo phone number in cold outreach copy. The receptionist demo may be offered in REPLIES to interested prospects, only after Jen verifies the line is live and CIPA-compliant.
- Compliance before any live client call: CIPA all-party consent disclosure, A2P 10DLC SMS registration, signed MSA.

---

## Inputs

- **ICP definition** — above, plus `prospecting-rules.md`.
- **Target list** — sourced via Apify scrapes, permit data, LinkedIn. Stored in `sales-agent-api/data/prospects.json` and Airtable master base (`appYXzdeB0MUlwqFN`), leads table.
- **Outreach copy** — cold email sequences under `business-os/sales/outputs/` (current: `outputs/queue-rebuild-2026-06-11/`); playbook at `skills/cold-email-process.md`.
- **AI receptionist demo line** — Retell agent (Marissa) on a Twilio number; reply-stage asset only (never in cold copy); must be verified live + CIPA-compliant before it's shared with any prospect.
- **Web form** — contact/inquiry form on `brandedandflow.com` writing new leads in.
- **Cal.com link** — discovery call booking, wired to Jen's calendar.
- **Hub access** — pipeline view.

---

## Outputs

- Outbound emails drafted and queued — **every send batch needs Jen's explicit yes.**
- LinkedIn outreach drafted for ICP-matched contacts — same gate.
- Inbound calls answered by the AI receptionist, call summary logged, qualified callers booked to Cal.com.
- New leads written to Airtable with source, ICP match flag, first contact date.
- Qualification notes added after discovery call.
- Pipeline stage updated after each touchpoint (contacted, discovery scheduled, discovery done, closed, lost).
- Signed agreement + intake before any install starts; Jen quotes price on the call.
- Install kickoff per `client-delivery/` once signed and first payment clears.
- Internal writebacks → `hub/outputs/company/sales/`.

---

## Canonical Runners

- Research, ICP, niche, competitive: `business-os/sales/research/`
- Target list: `business-os/sales/target-list/`
- Source material (transcripts, scripts): `business-os/sales/source-material/` — **historical reference only; May-era offers in there (Sarah, $2,500 starter, Foundation/Elevate) are retired. Never copy offers from source-material.**
- Skills: `business-os/sales/skills/cold-email-process.md`, `outreach-email.md`, `lead-qualify.md`, `pipeline-review.md`
- Prospecting + outreach rules: `business-os/sales/prospecting-rules.md`, `linkedin-outreach-process.md`

These are the execution source. Do not duplicate them.

---

## Executor

Standalone Express app: `business-os/sales/sales-agent-api/` deployed on Render as `sales-agent-api-usdl.onrender.com` (old `sales-agent-api.onrender.com` is dead). Calls **Anthropic** (generation), **Airtable** (pipeline DB), **Apify** (scraping), **Apollo** (contact enrichment), **Firebase/Firestore**, and **Instantly** (cold email send) directly. Does NOT route through the MCP server.

---

## Boundary conditions

These actions are irreversible. Each requires Jen's explicit yes before it happens:

- **Sending outbound emails** — every batch through Jen approval until the sequence proves out; possible move to weekly batch approval after that.
- **Sharing the demo number with a prospect** (reply stage only) — not until Jen confirms the line is live and compliant.
- **Quoting price** — Jen only, on a call. Never in written outreach.
- **Changing live AI receptionist config** — voice, routing, greeting, booking link.
- **First write to Airtable for a new prospect.**
- **Anything that charges money or signs anything.**

---

## Verification

- Leads match ICP: small, owner-led residential remodeling firms, including ADU-specialist design-build (confirmed in by Jen 2026-06-11); no production/franchise/pure-new-construction entries.
- All outbound copy passes the hard rules in `skills/cold-email-process.md` (no prices, no banned words, at most one em-dash per email, no retired names, no lead-gen claims, no invented prospect facts).
- Response rates tracked per sequence — open rate, reply rate, booked calls.
- AI receptionist answers the demo line, captures caller info, books qualified callers correctly. Test call log reviewed periodically.
- Signed agreement on file before any install or payment step.
- Pipeline stages in Airtable match actual deal state — no ghost leads.

---

## Definition of Done

See `business-os/sales/validators/`.

---

## Writeback

See `business-os/sales/writeback/`. Improvements that change the directive itself land here in this file.

---

## Related skills

- `skills/cold-email-process.md` — the cold email playbook (rebuilt 2026-06-11).

---

## Learnings

- 2026-06-11: queue rebuilt against the locked offer. The May queue (17 drafts) was pitched at $5M+ SoCal custom home builders with the retired Sarah demo offer; 15 of 17 archived as wrong ICP or junk records. Scrape lists built under the old ICP skew heavily to custom builders — future scrapes must target remodelers (kitchen & bath, design-build) directly.
