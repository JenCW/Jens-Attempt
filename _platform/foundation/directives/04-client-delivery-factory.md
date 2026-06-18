# Directive: Client Delivery Factory — The Product Jen Sells

**Status:** active
**Owner:** Jennifer Cortez-Walters
**Created:** 2026-05-04
**Scope:** End-to-end install and ongoing retainer delivery for every client — from signed contract to running system. Pricing TBD pending market research.

---

## Outcome

Each paying client receives a clean install built around individual agents plus a bundled Hub. The Hub (chief-of-staff operator dashboard) ships with every install. Agents are installed and configured per client. Brand Build pieces are installed on demand. The first install becomes a repeatable factory pattern so the second and third are faster, not invented from scratch. Retainer work runs month-to-month without Jen having to babysit each run.

---

## Inputs

Agents working a client install need:

- Signed agreement (pricing TBD pending market research)
- Client workspace at `clients/<client-slug>/` — scaffolded from `clients/_template/`
- Dedicated Airtable base for the client (cloned from master template)
- Completed intake answers — positioning, differentiator, target client, service area, key subs, current pain points
- Brand assets — logo files, photography, any existing collateral
- Identity facts from intake — company name, license, principal name, years operating, signature project types
- Approved brand schema before any downstream work begins (Brand Build is upstream of everything else)

---

## Outputs

An install is **per-agent installs plus a bundled Hub plus on-demand Brand Build pieces**, not a fixed bundled deliverable. **Jen kicks off every component.** No agent autonomously starts the next component, the next phase, or any other transition — every "go" comes from Jen. Jen starts components in whatever order makes sense for the specific client. Some components naturally inform others (intake answers feed Brand Build copy, brand assets feed the website build), but the order is Jen's call, not a hardcoded gate.

**Onboarding happens first** because you can't start anything else without a signed SOW + intake answers. The intake questionnaire is launched from the hub at `hub.brandedandflow.com`. When Jen sends it (or a lead submits the public-facing version), submission spawns the automation: `client_id` generation, Airtable base setup, and the rest of the agreed-upon onboarding wiring.

**Client portal is the first install component spun up after onboarding** — it's the surface where everything else gets organized. Spin up the portal early so the client has a home to look at and Jen has a place to drop assets as they land.

### Bundled with every install

#### Hub *(bundled, ships with every install)*

- Chief-of-staff operator dashboard for the client
- One pane that surfaces every agent's status, outputs, and pending items
- No per-client customization — same Hub shell for everyone

#### Client portal *(bundled, spun up first)*

- Portal access provisioned for the client
- Branded shell ready for assets to populate as each component lands
- Intake form live inside the portal — client fills it in here
- Walkthrough doc prepared
- Jen confirms portal is live before handing credentials to client

#### Intake *(bundled, runs before everything)*

- Intake form delivered via the client portal
- Collects positioning, differentiator, target client, service area, key subs, current pain points
- Identity facts: company name, license, principal name, years operating, signature project types
- Brand assets uploaded: logo files, photography, any existing collateral
- Submission triggers `client_id`, Airtable base setup, and downstream component scaffolding

### Per-agent installs (any order, Jen's call)

Each agent below is installed and configured per client. Each one is its own decision — Jen says go on each.

#### Marketing agent

- Install + configure per client
- Hooked into the client's brand voice, ICP, and content calendar

#### Sales agent

- Install + configure per client
- CRM lives inside this agent (the sales agent owns the pipeline)
- Interacts with Contact Core for the underlying contact data

#### Finance agent

- Install + configure per client
- Hooked into the client's billing, revenue, and reporting needs

#### Operations agent

- Install + configure per client
- Monitors the client's automations, integrations, and service health

#### Administration agent

- Install + configure per client
- Inbox routing, scheduling, and admin workflows

#### AI receptionist agent

- Install + configure per client (Retell)
- Knowledge base seeded from intake answers
- Call routing and after-hours handling configured

#### AI chatbot

- Install + configure per client
- Hosted on the client's website
- Trained on brand voice and intake answers

#### Website monitoring agent

- Install + configure per client
- Uptime, performance, broken links, form submissions reaching CRM, deploy health

### On-demand install components

#### Brand Build pieces *(install on demand)*

Add-on style — install only when the client signs up for them. Pricing TBD pending market research.

- **Market research** — ICP and differentiator research notes
- **Website build** — staging site from brand-approved assets, copy in brand voice, Jen review + client preview before publish, live site only after explicit yes from Jen
- **SEO and analytics** — keyword positions, organic traffic, indexed pages, technical SEO health, analytics setup

#### Contact Core

- Underlying contact data store the sales agent reads and writes against
- Airtable base configured: contacts, referrals, clients, subs, partners, communications tables
- Intake-to-CRM automation running
- Client data seeded from intake answers

### Deprecated install components

The folders stay in the repo for legacy client installs. Do not include in new installs.

- **Field Flow** — RETIRED 2026-05-25. Folder kept for legacy client installs only.
- **Legacy Loop** — RETIRED 2026-05-25. Folder kept for legacy installs only.
- **Lead Radar** — internal prospecting tool for branded+Flow's own sales pipeline. Never installed as a client component.

### Ongoing retainer (post-install)

- **Per-agent run health** — each installed agent's scheduled runs land cleanly; flag failures
- **Brand Build refreshes** — when the client adds an on-demand piece, install it the same way
- **KPI monitoring** — track each install's key performance indicators (referral volume, response times, install milestones, retention signals) against the goals set during intake; flag drift early
- **SEO monitoring** — keyword positions, organic traffic, indexed pages, technical SEO health for the client's website; alert on drops or new ranking opportunities
- **Website monitoring** — uptime, performance, broken links, form submissions reaching CRM, deploy health (handled by the website monitoring agent)
- **Hub monitoring** — client's Airtable, automations, and portal health

---

## Boundary conditions

Two zones. Different rules.

**Safe — done without approval (reversible, internal):** Drafting brand documents. Scaffolding the client workspace. Building schemas. Writing copy. Configuring Airtable fields and views. Configuring an agent in staging before it touches the client's real data. Staging a website before it's published.

**Requires Jen's explicit yes (irreversible, client-facing):**

- Sending any real email to a client or their subs or homeowners
- Publishing the client's website
- Charging the client's card (install or retainer)
- Writing to a live client Airtable base for the first time
- Provisioning client portal access and handing credentials
- Any action that reaches the client's real world

No exceptions. "It's probably fine" is not approval. Jen's explicit yes is a specific word for the specific action — not a blanket go-ahead from earlier in the session.

---

## Verification

Before anything ships to the client's world, two things must pass:

1. **Automated check** — the relevant test or validation script for that output runs clean (no errors, no broken fields, no missing required values).
2. **LLM read at the boundary** — an agent reads the outbound asset or action and confirms it matches the client's approved brand, voice, and intake answers before flagging it for Jen.

After both pass, Jen reviews and gives the explicit yes. Then it ships.

If either check fails, the item does not go to Jen. Fix it, recheck, then surface it.

---

## Related skills

None yet.

---

## Learnings

*(Append edge cases and resolutions here as they occur.)*
