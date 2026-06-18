# branded+Flow — locked tech stack

**As of:** 2026-06-06 · **Source of truth:** this repo (README § Stack + CLAUDE.md § Live services). Master-memory files defer to this.

---

## Built & owned (Jen's own components)

| Component | What it does | Where it runs |
|---|---|---|
| **BF-Signal** | Memory + lessons + session wraps | `bf-context-stream.onrender.com` |
| **MCP server** | The 30 shared automations (Airtable writes, Retell calls, lead intake, email/SMS) | `brandedflow.onrender.com` (never localhost) |
| **Hub** (Chief of Staff) | Jen's operator dashboard — Vite/React UI + API | UI on Netlify · API at `brandedflow-hub-api.onrender.com` |
| **Sales agent API** | Sales dept agent | `sales-agent-api-usdl.onrender.com` (old `sales-agent-api` URL is dead) |
| **Marketing agent API** | Marketing dept agent | `marketing-agent-api.onrender.com` |
| **Comms agent API** | Comms dept agent | **to be built** (comms workspace = NOT_READY) |
| Supporting APIs | Client portal, proposals | `brandedflow-client-portal-api`, `proposals-app-api` (retired: `fieldflow-api`, `sitesignal-api` — dead) |

## Hosting & infrastructure — LOCKED

| Layer | Tool |
|---|---|
| App/API hosting | **Render** (all owned services above) |
| Site hosting | **Netlify** (Hub UI, portals, marketing site, client sites) |
| Automation/workflows | **n8n** — `n8n-automation-r6iy.onrender.com` |
| Database | **Neon PostgreSQL** (behind BF-Signal) |
| Domains | **Namecheap** |
| Code | **GitHub** |
| Secrets | Render env group `BrandedFlow_Environment_Group` — never `.env` files, never ask Jen for keys |

## Third-party tools branded+Flow subscribes to — LOCKED

*(These are vendors Jen pays for and builds on. branded+Flow itself is NOT a SaaS — it's a done-for-you managed service delivered on a retainer.)*

| Function | Tool |
|---|---|
| Voice AI | **Retell AI + ElevenLabs** |
| Phone + SMS | **Twilio** |
| Scheduling | **Cal.com** |
| Email sending | **Resend, SendGrid, Outlook** |
| Written outreach campaigns | **Instantly** (every send gated on Jen's approval) |
| Payments | **Stripe** |
| CRM + content | **Airtable** (master base + per-client bases) |

## Internal prospecting only — never client-facing

**Apollo, SERP, Firebase** — feed targeting intelligence into Jen's pipeline. Scraped leads are intel only, never auto-contacted.

---

## NOT locked — open decision #9 (client data/CRM split)

Current lean, **not final** — decide before first close:

- **Neon Postgres** = high-throughput operational engine
- **Airtable** = client-facing CRM (cheap, already wired, handable at turnover)
- **Attio** = Jen's own CRM (better API limits, but Airtable wins for client handoff)

## Compliance hooks tied to this stack (lock before any live call)

- **Retell call flow** must carry the unskippable CIPA all-party consent disclosure (~$5k/call exposure without it)
- **Twilio** requires A2P 10DLC SMS registration
- Signed **MSA** before anything goes live

---

*Update this file when #9 closes or any service is added/retired. Repo wins on every conflict.*
