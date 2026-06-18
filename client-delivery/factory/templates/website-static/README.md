# Client Website Template — Static HTML (Brochure)

**What this is:** Starter scaffold for a **simple static HTML website** for a client. Use this when the client only needs a brochure site — a few informational pages, contact form, no calculators, no gated content. Minimal dependencies, strong SEO out of the box, deploys as plain HTML.

**Companion intake handler:** `../intake/netlify-function.js` — copy this into the client's `netlify/functions/lead-intake.js`. Form submissions on the client's static site POST to this Netlify Function and flow into their Airtable base via the MCP.

**Companion alternative:** If the client needs anything dynamic (forms beyond a simple contact form, calculators, multiple landing pages, gated content), use `../website-nextjs/` instead.

**In use by:** `clients/aq-remodeling/` (legacy standalone job — brochure site with about/services/contact pages).

## How to use

1. Copy this folder into the client's install: `clients/<client-slug>/`.
2. Edit `index.html` content + styling to match the client's brand.
3. Copy `../intake/netlify-function.js` into `clients/<client-slug>/netlify/functions/lead-intake.js`.
4. Deploy to Netlify.

## Lead capture

Wire the contact form to `/api/lead/intake` (which routes to the Netlify Function above). Include:

- `client_id`, `lead_type`, `projectType`, `budget`, `timeline`
- UTM fields (from query string)
- Honeypot `_hp` (reject if filled)

All form submissions are written to the client's Airtable base first via the MCP server.

