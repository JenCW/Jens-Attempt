# Skill: deploy-checklist

## Purpose
Runs a pre-deployment verification pass on a client website covering links, forms, environment variables, and Netlify configuration before going live.

## When to use
- Before every client site deployment to Netlify
- After significant changes to a live site (new page, form update, env var change)
- When Jennifer requests a pre-launch readiness check

## Inputs
- Client slug and site directory path: `clients/[client-slug]/03_website/`
- Netlify site ID or site name
- `.env.local` and Netlify environment variable list
- Form endpoint(s) — typically `https://brandedflow.onrender.com/lead`
- Expected pages (from site map or page list in client folder)

## Steps
1. **Build check**: run `npm run build` — must pass with 0 errors. Warnings are logged but do not block.
2. **Link check**: scan all internal links for broken hrefs. Flag any 404s or placeholder `#` links on published pages.
3. **Form check**: verify contact/lead form points to correct MCP endpoint. Test with dryRun payload if possible.
4. **Env var check**:
   - Confirm all `process.env.NEXT_PUBLIC_*` variables are set in Netlify dashboard
   - Confirm `NEXT_PUBLIC_MCP_URL` = `https://brandedflow.onrender.com`
   - Flag any `.env.local` variables not mirrored in Netlify
5. **Netlify config check**:
   - `netlify.toml` or Netlify dashboard: base directory = correct path, publish = `out`
   - Build command = `npm run build`
   - Node version >= 18
6. **Content check**: scan for any remaining placeholder text (`[CLIENT_NAME]`, `TODO`, `Lorem ipsum`)
7. **Mobile/responsive check**: note if visual QA has been done (manual step — flag if not)
8. Generate checklist report

## Output format
Markdown report saved to `clients/[client-slug]/03_website/deploy-checklist-YYYY-MM-DD.md`:
- Each check item: Pass / Fail / Warning with details
- **Deploy decision**: Ready / Not ready + blocking issues listed

## Rules
- A Fail on any item = Not ready — no exceptions
- Warnings do not block deploy but must be logged
- Do not trigger the Netlify deploy — that is Jennifer's action
- If `.env.local` contains secrets, note them as "set in Netlify — not logging values"
