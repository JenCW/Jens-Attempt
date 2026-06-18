# Skill: website-scaffold

## Purpose
Sets up a new client website project from the approved template, wired with the client's brand variables and folder structure ready for build.

## When to use
- When a new client project enters the website build phase
- When a client folder exists but the website directory hasn't been initialized yet
- When re-scaffolding a client site from scratch after a scope change

## Inputs
- Client slug (e.g., `miller-custom-homes`) — used for folder naming and env vars
- Client brand variables: primary color, secondary color, font choices, logo file path
- Template path: `client-delivery/factory/templates/` (confirm which template version to use — `website-nextjs/` for feature-heavy, `website-static/` for brochure)
- Netlify site name (if already created; else note as pending)
- Client's Airtable base ID (for form/lead routing)

## Steps
1. Confirm client folder exists at `clients/[client-slug]/`; create if not
2. Copy template from `client-delivery/factory/templates/[template-name]/` into `clients/[client-slug]/`
3. Replace template placeholder variables with client brand values:
   - `BRAND_PRIMARY`, `BRAND_SECONDARY`, `BRAND_FONT` in CSS/Tailwind config
   - `CLIENT_NAME`, `CLIENT_SLUG` in `package.json`, `next.config.js`, and layout components
4. Set up `.env.local` with:
   - `NEXT_PUBLIC_CLIENT_NAME`
   - `NEXT_PUBLIC_AIRTABLE_BASE_ID`
   - `NEXT_PUBLIC_MCP_URL=https://brandedflow.onrender.com`
5. Run `npm install --legacy-peer-deps` and confirm no fatal errors
6. Run `npm run build` — confirm build passes before handing off
7. Update Airtable client record: website status → "Scaffolded"
8. Save scaffold log to `clients/[client-slug]/03_website/scaffold-log.md`

## Output format
Console output of each step with pass/fail status.
Scaffold log at `clients/[client-slug]/03_website/scaffold-log.md` with: date, template used, variables set, build result.

## Rules
- Always use `--legacy-peer-deps` for npm install
- Never use `import.meta.env` — Next.js projects use `process.env` only
- Do not push to Netlify during scaffold — that happens in deploy-checklist
- Build must pass locally before scaffold is considered complete
