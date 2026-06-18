# Client Website Template — Next.js (Feature-Heavy)

**What this is:** Starter scaffold for a **full Next.js website** Jen builds for a client. Use this template when the client's site needs to be more than a brochure — multiple landing pages, lead-capture forms, calculators, gated content, interactive UX, custom components, API routes.

**Companion intake handler:** `../intake/route.ts` (already wired into `app/api/lead/intake/`). Form submissions on the client's site POST here and flow into their Airtable base via the MCP.

**Companion alternative:** If the client only needs a fast brochure site, use `../website-static/` instead.

**In use by:** `clients/enzo-mortgages/` (Next.js — mortgage broker site with calculators + multiple lead forms).

## How to use

1. Copy this folder into the client's install: `clients/<client-slug>/` (the website becomes the root of that client folder, or sits under a `web/` subfolder if you want to keep the install organized).
2. Set environment variables in Netlify (see `ENV_VARS.md`).
3. Update `CLIENT_ID` and apply the client's brand tokens / assets from their Brand Build outputs.
4. Deploy to Netlify from Git.

## Lead intake contract (Airtable-first)

This template exposes:

- `POST /api/lead/intake`

Expected JSON payload includes:

- `client_id` (optional; will default to `CLIENT_ID` env var)
- `lead_type`, `source`, `landing_page_url`, `utm_*`
- contact fields (`first_name`, `last_name`, `email`, `phone`)

All form submissions are written to the client's Airtable base first. n8n can then handle follow-ups, portal updates, and client-specific CRM shaping.

