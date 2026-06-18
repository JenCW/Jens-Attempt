# Business Info

> This file provides background on the organization you operate within. It gives Claude basic context about the company.

---

## How This Connects

- `foundation/identity/business-info.md` — company context (this file)
- `foundation/identity/personal-info.md` — founder role and responsibilities
- `foundation/operating-contract.md` — direction, priorities, the operating contract
- `docs/current-state.md` — live system state (loaded by /prime)

---

## Organization Overview

branded+Flow sells one thing right now: **the 5-pillar AI front office** — a done-for-you, 24/7 AI front office for residential remodelers that stands in for a front-office receptionist/assistant **plus** a marketing agency. Sold as one bundle on a managed retainer, full product from day one — **no pilots, no stripped-down entry offers** (decided 2026-06-06).

**The five pillars (always sold together — the receptionist is never a standalone offer):**

1. **Answer** — AI phone receptionist: answers every call, qualifies new prospects, books, takes detailed messages, posts to the Hub.
2. **Triage** — daily comms: email/voicemail/owned-lead texts into one prioritized daily list + calendar/reminders.
3. **Follow-up** — sales: instant speed-to-lead + multi-touch nurture + auto CRM updates.
4. **Visibility** — digital presence & legitimacy *(presence only, NOT lead-gen)*: monthly strategy + 1 post/week on top 4 platforms + GBP posts/review replies.
5. **The Hub** — one responsive, phone-accessible dashboard; the owner finally sees everything.

**The pitch = all five pains, equal weight:** missed calls · comms/admin chaos · leads going stale from weak follow-up · weak/dead digital presence · zero owner visibility. Never pitch the receptionist alone — a bare AI phone bot is a $99 commodity; the moat is the done-for-you bundle + Jen's 20+ years of industry credibility.

**Later, not the focus now:** deeper land-and-expand — more agents + Hub depth grow on top of the front office. See "The System" below.

Internally, branded+Flow runs on the OGEVU runtime, which at the infrastructure level is a three-layer stack (Directive · Orchestration · Execution): directives set the rules, Claude Code decides what runs, deterministic tools do the work. AIOS terminology stays internal — never used in client-facing copy.

For the full operating contract, see `_platform/foundation/bootstrap-body.md` (canonical) or `operating-contract.md` (auto-mirrored). Do not paraphrase it from memory.

---

## The System (later — not the focus now)

**The current product is the 5-pillar front office above. Everything in this section is the later land-and-expand vision — not sold now.** The front office is the foothold; deeper agents + Hub depth grow on top once it's installed.

**Future agents (later, not the current product):**

- **Marketing agent** — runs the marketing loop (radar → calendar → queue → publish)
- **Sales agent** — runs the sales loop. The CRM lives inside the sales-agent-api — not a separate product.
- **Finance agent** — Stripe + revenue tracking
- **Operations agent** — service health, infra monitoring
- **Administration agent** — inbox, phone, scheduling
- **AI chatbot** — site/embed chatbot
- **Chief-of-staff agent (the hub)** — one place to see what every agent is doing.
- **Website monitoring agent** — uptime, change detection, page health

**Later add-ons (Brand Build pieces):**

- Market research
- Website build
- SEO + analytics setup
- **Contact Core** — the contact and relationship layer (clients, subs, partners, referrals, every communication)

**Pricing:** TBD pending market research. No tiers named yet.

---

## Internal tooling — branded+Flow operations (not sold to clients)

**Lead Radar** is an **internal prospecting tool** branded+Flow uses to find good prospects for its own cold outreach. It scans signal sources (permits, land purchases, wealth indicators) and feeds qualified targets into Jen's Airtable master base for the sales agent to pick up. **Lead Radar is not a client-facing product or an add-on Jen sells** — it runs branded+Flow's sales pipeline. Lives under `business-os/sales/` and the related n8n flow.

---

## Key Context

branded+Flow is in the **early operational build phase**.

- **ICP:** residential remodelers — small, owner-led firms (broad — includes kitchen & bath and design-build). Custom builders = possible later/secondary vertical.
- **Go-to-market shape:** one product — the 5-pillar front office bundle. No pilot offers. Warm/interested leads + private one-to-one written outreach + approved public self-promotion (e.g., the AI@50 marketing videos). Jen closes warm prospects herself. **No cold calls — ever.**
- **Current focus:** harden the build until Jen trusts it; compliance (CIPA disclosure, A2P 10DLC, MSA) locked before any live call; then client zero (her own business) → first clients → case study.
- **Pricing:** placeholder pending market research.
