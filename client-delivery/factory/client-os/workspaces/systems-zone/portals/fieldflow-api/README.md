# FieldFlow API

Backend for FieldFlow v1 — field comms for custom home builders.

## Stack

- Node + Express
- Postgres (Neon) via `pg`
- Anthropic Claude (AI routing with 5s timeout + fallback)
- Bunny.net (photo storage + CDN, EXIF stripped at upload)
- n8n (SMS + email fanout via webhook)
- Netlify Identity (JWT auth)
- Sentry (error logging)

## Local dev

```bash
cd portals/fieldflow-api
npm install --legacy-peer-deps
cp .env.example .env
# Fill in .env values (see "Environment variables" below)
node db/migrate.js
TEST_PHONE=+1XXXXXXXXXX TEST_EMAIL=you@example.com node db/seed.js
npm run dev
```

API listens on `:4004`.

## Environment variables

All live in Render env group `BrandedFlow_Environment_Group`. Local `.env` mirrors them.
See `.env.example` for the full list.

## Routes

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | /health | none | health check |
| GET | /api/projects | staff | list builder's projects |
| GET | /api/projects/:id | staff | get project |
| GET | /api/projects/:id/trades | staff | list project's trades |
| PATCH | /api/projects/:id/status | staff | update current_status_text |
| POST | /api/dispatches/draft | staff | new note + AI routing suggestion |
| POST | /api/dispatches/send | staff | approve + fire n8n (idempotent) |
| GET | /api/dispatches?project_id= | staff | list dispatches for project |
| POST | /api/photos | staff | upload a photo (data URI), EXIF stripped |
| GET | /api/photos?project_id= | staff | list photos |
| GET | /api/alerts | staff | current user's alerts |
| POST | /api/alerts/:id/read | staff | mark alert read |
| GET | /api/homeowner/projects/:projectId | homeowner | single-page homeowner view |
| GET | /public/t/:token | none (rate-limited) | resolve trade confirm link |
| POST | /public/t/:token | none (rate-limited) | submit confirm response |
| POST | /cron/check-no-confirm-2hr | cron key | fire 2hr alerts (called by n8n every 10m) |

## Security

- **Trade confirm tokens** — 32-char base64url (~192 bits), one-time-use, rate-limited per IP.
- **Homeowner access** — invite-only via `homeowner_invites` table; verified server-side every request.
- **AI fallback** — if Claude times out at 5s, pre-selects all project trades so super can still dispatch.
- **Idempotency** — `POST /api/dispatches/send` requires `idempotency_key`; duplicate calls return the existing dispatch.
- **EXIF stripped** — all photos processed through Sharp before upload; GPS never leaks.

## Deploy

```bash
# Render picks up render.yaml
# Service name: fieldflow-api
# Region: same as the rest
# Add env vars from BrandedFlow_Environment_Group
```

Frontend deploys separately from `../fieldflow-app` to Netlify.
