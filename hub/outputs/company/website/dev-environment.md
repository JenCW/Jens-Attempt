# Dev Environment + Repo/Branch Strategy

**Client:** Coastal Ridge Custom Homes
**Date:** 2026-04-12

## Repo
GitHub: `brandedflow/coastal-ridge-web` (private)

## Branch strategy
- `main` → production (Netlify auto-deploy)
- `dev` → staging (Netlify preview URL)
- Feature branches: `feat/[name]` → PR to dev

## Stack
- Next.js 14 (App Router)
- Tailwind CSS
- TypeScript
- Netlify (deploy)

## Env vars (Netlify — production)
- AIRTABLE_API_KEY
- AIRTABLE_BASE_ID
- NEXT_PUBLIC_GA_ID

## Local setup
`npm install --legacy-peer-deps && npm run dev`
