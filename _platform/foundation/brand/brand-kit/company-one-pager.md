# branded+Flow — Company One-Pager

*The single source of truth for what we are, what we sell, and the system in the repo that runs each thing.*
*Last updated: June 18, 2026*

> This is the **facts** doc (company, packages, pricing, the real systems). For taglines, hero, and landing-page **copy**, see `brandedFlow-one-pager.md`.

---

## Who we are, in a nutshell

**"Done-For-You" AI Systems for Builders.**
Not another app to learn. We build them. We run them. You forget them.

We give owner-led businesses a team of AI coworkers that do the work falling through the cracks — and we run the whole thing for them. The owner doesn't manage it and doesn't learn it. The work just gets done.

## What we do

We build and run done-for-you AI systems — answering calls, catching and reviving leads, sending and tracking quotes, keeping a presence online, and showing it all on one dashboard. It's a **menu**: the client picks the hole they actually have, and we handle that one. Add more when they're ready.

## Who we do it for

- **Start (warm market, now):** owner-led trades & contractors — remodelers, kitchen & bath, design-build, HVAC, plumbing, electrical. The overwhelmed owner losing calls and leads while out on the job. *This is where people already ask us for help.*
- **Next (vertical #2, once we have one trades win):** solo & small professional practices — law firms and dental offices. Wide-open, high-pain, but no warm relationships yet.

---

## The Menu — packages, what each does, pricing, and the system that runs it

### Foundation — comes with every package

| Package | What it does | Repo system that runs it | Status |
|---|---|---|---|
| **Chief of Staff** | The command center. Approvals, follow-ups, and a live view of every system. The client's one screen. | `hub/app/` (dashboard, Netlify) + `hub/hub-api/` (Render: `brandedflow-hub-api.onrender.com`) | **Live** |
| **Comms** | The messaging backbone — how every system talks to customers (texts, replies, updates), kept moving. | `business-os/comms/` + Retell/Twilio MCPs in `_platform/mcps/` | **In go-live audit** — receptionist stack (Retell + Twilio + n8n) built with CIPA disclosure; gated on Jen's live test call + final number-binding check |

### The Engines — pick what you need; each runs on the Chief of Staff + Comms

| Engine | What it does | Repo system that runs it | Status |
|---|---|---|---|
| **Lead Engine** | Generates new leads, captures them, routes them to the owner — **plus cold regeneration**: revives old, dead leads into jobs. | `business-os/sales/sales-agent-api/` (Render: `sales-agent-api-usdl.onrender.com`) + Instantly outreach + Airtable CRM | **Partial / Live API** |
| **Front Office** | Speed-to-lead (answers in seconds), qualifies the buyer on the call, books, takes messages, keeps the CRM current, follows up till booked. | `business-os/comms/` (voice/SMS triage) + Retell AI receptionist ("Marissa") + Twilio (`_platform/mcps/`) | **In go-live audit** — built; gated on Jen's live test call + CIPA/number-binding verification |
| **Website Engine** | Builds the client's professional website so they look legit when someone checks them out; kept updated. | `marketing-site/` (our own, live) as the pattern + `client-delivery/factory/client-os/workspaces/web-zone/website/` (per-client template) | **Partial** (template exists; per-client build) |
| **Marketing Engine** | Keeps posting/marketing so the client stays top of mind and never gets forgotten between jobs. | `business-os/marketing/marketing-agent-api/` (Render: `marketing-agent-api.onrender.com`) + `hub/marketing-agent/` UI | **Live / Partial** |
| **Quote Engine** | Qualifies on the call, drafts the proposal template around the job; **owner fills the dollars + approves** (owner owns pricing); then we send, **track every quote**, and follow up. | `business-os/sales/proposals-app/` (full-stack: admin + client doc page, Stripe, Neon DB; Netlify UI + Render API) | **Live** ✅ |

### The bundle

| Package | What it does | Status |
|---|---|---|
| **The Full Build** | Every Engine, running together on the Chief of Staff. Best value, highest retention. | Composed of the above |

---

## Pricing (launch / founder pricing — lock the number before any deal closes)

| Offer | Setup (one-time) | Monthly |
|---|---|---|
| One Engine (any single one) | $1,500 | $750/mo |
| **Lead Engine** (highest demand) | $2,000 | $1,500/mo |
| **The Full Build** (bundle) | $5,000 | $2,500/mo |

**Founder's launch deal — first 3 clients only:** cut or waive setup, lock a 6-month retainer, in exchange for a testimonial + 2 referrals. We're buying proof.
**Rule:** every package carries a monthly. Recurring revenue is worth ~5–7× one-time project money and it's what keeps the lights on between deals.

---

## Honest build status (what's ready to sell vs. what needs work to deliver)

- ✅ **Ready now:** Quote Engine (proposals-app is live), Chief of Staff (Hub live), Marketing Engine (agent + UI live), Lead Engine API (live; outreach + CRM wiring partial).
- 🟡 **At the 1-yard line:** Front Office / Comms receptionist ("Marissa") is **built and in go-live audit** — Retell + Twilio + n8n routing with the CIPA "this call may be recorded" disclosure in place. The audit's only open item is **Jen's live test call** + a final number-binding check. Run the audit (`business-os/comms/scripts/audit-receptionist-live.js`) + one test call and it's sellable. *(Earlier "not ready" was a misread of an internal workspace flag — corrected.)*
- 🧩 **Per-client assembly:** Website Engine (template exists; built per client).

*Lead with the Quote Engine (live + it's what builders live by). The receptionist is ready to add as soon as you make the go-live test call.*
