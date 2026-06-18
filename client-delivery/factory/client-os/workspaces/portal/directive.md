# Directive: Client Portal — The Client-Facing Interface

**Status:** active
**Owner:** Jennifer Cortez-Walters
**Workspace:** `client-delivery/factory/client-os/workspaces/portal/`
**Inherits from:** `_platform/foundation/operating-contract.md`
**Scope:** The web app a paying client uses to see their brand assets, CRM contacts, Field Flow daily activity, Legacy Loop scheduled communications, and — for Elevate clients — change orders and weekly homeowner photo updates. The portal is the **first component spun up for every install** — it's the surface where everything else lands.

---

## Outcome

Every paying client has a working portal that shows their brand, their contacts, their Field Flow activity, and their Legacy Loop schedule. It feels like part of their business, not a tool they were handed. For Elevate clients, change orders and weekly homeowner photo updates are visible in the portal, and the client can share a limited homeowner-facing view via link or email token. Nothing in the portal fires on its own — it surfaces what the systems are doing and routes action back to the right person.

---

## Inputs

The portal reads from:

- **Per-client Airtable base** — the client's CRM contacts, project data, Legacy Loop schedule, and Brand Build assets live here. Each client has their own base. The portal never touches another client's base.
- **Field Flow workflow state** — n8n workflows and Twilio activity for that client's jobs: superintendent notes, sub confirmations, change order status.
- **Legacy Loop calendar** — scheduled emails and touchpoints for that client's past and current homeowners.
- **Photo storage** — Elevate only. Weekly job-site photo uploads, organized by project.
- **Brand assets** — logos, color values, fonts, and approved copy from the Brand Build component. These populate the portal's branded shell for that client.
- **Auth** — client account (one company per login). Homeowner gets a read-limited view via shared link or email-token auth. No homeowner account creation, no password management for the homeowner.
- **Intake answers** — the client's onboarding questionnaire lives inside the portal. Answers feed the Brand Build and Contact Core setup process.

---

## Outputs

The portal produces:

- **Rendered views for the client** — brand assets, CRM contact list, Field Flow daily activity log, Legacy Loop upcoming schedule.
- **Rendered views for the homeowner (Elevate only)** — change order status, weekly photo updates, approved project communications. This is a read-only slice. The homeowner cannot write to any system directly.
- **Intake answers** — collected during onboarding, stored to the client's Airtable base, used downstream to configure Brand Build and Contact Core.
- **Change order routing (Elevate only)** — when a homeowner reviews a change order in the portal, their response routes to the client and to Airtable. The portal triggers the route; it does not write to live systems on its own.
- **Photo views (Elevate only)** — photos are displayed, not edited. Upload happens outside the portal.

The portal surfaces and routes. It does not autonomously mutate CRM data, send emails, trigger SMS, or modify Legacy Loop schedules. Those actions belong to the systems the portal connects to.

---

## Boundary conditions

Everything a real client sees is irreversible-class. Follow the strict zone rules from `_platform/foundation/operating-contract.md` §4.

- **First portal handoff to a paying client** — requires Jen's explicit yes before the client gets access.
- **New feature deploy on a live tenant** — Netlify auto-deploys on push to main. That means a commit to main on a live tenant is an irreversible action. Jen yes required before any commit that affects a live client's portal.
- **Any change touching the homeowner-visible slice** — extra strict. This is a third-party surface. Privacy, accuracy, and tone errors here affect the client's relationship with their own customer. Jen yes required.
- **Onboarding intake goes live** — once a client starts intake, their answers are live data. Any change to intake structure requires a plan for handling in-flight responses.
- **Cross-tenant access** — no path exists in the app from one client's data to another's. Enforced at the Airtable base level (each client's base is separate) and at the auth layer.

---

## Executor

Client portal API and app live in this workspace at `client-portal-api/` and `client-portal-app/`. Both are part of the factory template — cloned per client install.

---

## Verification

A portal build passes when:

- Automated tests confirm per-client Airtable rows render correctly in the right tenant's view.
- No cross-tenant data appears. Client A's contacts, jobs, and photos are invisible to Client B.
- Auth boundaries hold: client login sees client view; homeowner token sees homeowner slice only; unauthenticated requests return nothing.
- LLM check on all copy visible to the homeowner — tone, privacy, accuracy.
- Intake form submits correctly and the answers land in the right client's Airtable base.
- Jen has reviewed and approved the first handoff to a live client before access is granted.
- All `cdf.portal.*` checks in `validators/` pass.

---

## Definition of Done

All `cdf.portal.*` checks in `validators/` pass.

---

## Writeback

See `writeback/`. Improvements that change the directive itself land here in this file.

---

## Related skills

None yet.

---

## Learnings

*(Append edge cases and resolutions here as they occur.)*
