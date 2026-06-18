# branded+Flow

The done-for-you, 24/7 AI front office for residential remodelers.

This repo is the source of truth for branded+Flow's brand, automation, and client delivery system. It runs on the Software 3.0 model: directives in plain English govern, skills repeat, deterministic code handles money / customer data / deploys, agents do the rest.

Founder: Jennifer Cortez-Walters. Solo operator. SoCal. ICP: residential remodelers — small, owner-led firms (incl. kitchen & bath, design-build).

---

## Where things live

| Path | What's there |
|---|---|
| `CLAUDE.md` | Operating contract for any AI working in this repo. Read this first. |
| `.claude/rules/` | Empty — behavior rules now live in `CLAUDE.md` (the single rulebook). |
| `.claude/commands/` | Slash commands: `/prime` (open session), `/wrap` (close session). Deeper orientation and exit ritual live there; hooks stay short reminders. |
| `_platform/foundation/directives/` | The 11 directives that govern every area of work. Outcome → Inputs → Outputs → Boundary → Verification. |
| `_platform/foundation/identity/` | Static facts about the company and Jen. |
| `_platform/foundation/schemas/` | Data contracts (Airtable, run-log, hub-status, quality bars). |
| `_platform/bf-signal/` | Memory service source. Deployed at `bf-context-stream.onrender.com`. |
| `_platform/mcp-server/` | MCP runtime source. Deployed at `brandedflow.onrender.com`. |
| `_platform/mcps/` | The 30 MCP automations (Airtable writes, Retell calls, lead intake, email/SMS, etc.). |
| `_platform/n8n/` | n8n workflow JSONs. |
| `_platform/scripts/` | Working operational scripts (RAG ingest, smoke tests, Render env diffs). |
| `client-delivery/factory/templates/` | Starter templates (intake, website-nextjs, website-static). Used when spinning up a new client install. |
| `business-os/` | How Jen runs branded+Flow. Sales, marketing, finance. Each dept is a full agent stack with its own directive + run.js + writeback. Jen approves all outbound sends. |
| `client-delivery/_template/` | Per-client scaffold. Cloned into `client-delivery/<client-slug>/` when a client signs. |
| `hub/` | Jen's operator surface — Netlify-deployed Vite/React app. |
| `marketing-site/` | branded+Flow's company website (source). Deployed at `brandedandflow.com`. |
| `portals/` | Client-facing deployed services: hub-api, client-portal-api/app, fieldflow-api/app, marketing-agent-api, sales-agent-api, proposals-app. |
| `docs/current-state.md` | What's hot right now. Read this after `CLAUDE.md`. |

---

## Stack

| Layer | Where |
|---|---|
| Memory + bootstrap | BF-Signal — `bf-context-stream.onrender.com` |
| Shared automations | MCP server — `brandedflow.onrender.com/run` |
| Workflows | n8n — `n8n-automation-r6iy.onrender.com` |
| CRM + content | Airtable (master base + per-client bases) |
| Database | Neon PostgreSQL (behind BF-Signal) |
| Hub + portals + marketing | Netlify (multiple sites) |
| Voice | Retell AI + ElevenLabs |
| Phone + SMS | Twilio |
| Scheduling | Cal.com |
| Written outreach (cold email — never cold calls) | Instantly |
| Email | Resend, SendGrid, Outlook |
| Payments | Stripe |

All env vars live in Render env group `BrandedFlow_Environment_Group`.

---

## Two zones

The same toolkit, different rules. The zone is about *who the work is for* and *who suffers if it goes wrong*, not about how much freedom you have. Both zones have written processes. Both require Jen's approval on anything that goes out.

**`business-os/`** — work for Jen's own company. Five departments, each with its own directive + agent + writeback. Written automation processes already exist for sales and marketing — follow them, don't improvise. Drafts get reviewed. Jen approves every outbound send before it leaves.

**`client-delivery/`** and `portals/` — the product Jen sells, plus any side-work she takes on. Anything that ships to a real client passes automated checks and an LLM check before going live. Anything irreversible — sending a real email, publishing a site, charging a card, writing to their data — waits for Jen's explicit yes.

---

## Products

One product, sold now: **the 5-pillar AI front office** — one bundle on a
managed retainer, full product from day one. No pilots, no standalone pillars
(decided 2026-06-06). The pillars: AI Phone Receptionist · Daily Comms Triage ·
Sales (speed-to-lead + nurture + CRM) · Digital Presence & Legitimacy (presence
only, NOT lead-gen) · The Hub. Optional add-on: landing pages + website
updates. Pricing TBD. Later (not now): land-and-expand — more agents + Hub
depth grow on top. Full definition: CLAUDE.md § What branded+Flow is.

(Foundation/Elevate tiers and Field Flow / Legacy Loop are RETIRED — see
CLAUDE.md. Canonical: `_platform/foundation/brand/BRAND_GUIDELINES.md` § 10.)

---

## Honest status

Zero paying branded+Flow clients to date. AQ Remodeling and Enzo Mortgages were standalone website jobs for friends. The first paying install will also be the first end-to-end shakedown of the full system.

---

## Working in this repo

Run `/prime` at the start of every session. Run `/wrap` at the end. The contract is in `CLAUDE.md`. Don't make this repo impressive. Make it usable.
