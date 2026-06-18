# branded+flow Client Portal API

Backend for the branded+flow client portal. Provides client authentication, project data, deliverables, and content generation.

## Architecture

```text
┌─────────────────────┐
│ Client Portal Web   │ → Netlify
│ (React + Vite)      │
└──────────┬──────────┘
           │ HTTPS + JWT
           ▼
┌─────────────────────┐
│ Client Portal API   │ → Render (this service)
│ (Express)           │
└──────────┬──────────┘
           │ Internal + API Key
           ▼
┌─────────────────────┐
│ MCP Server          │ → Render
│ (brandedflow.com)   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Airtable            │
│ (Client data)       │
└─────────────────────┘
```

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set:
- `NETLIFY_JWT_SECRET` - Netlify Identity JWT secret
- `MCP_API_KEYS` - Your MCP server API key

## Development

```bash
npm run dev
```

Runs on port 4002 by default.

## Endpoints

### Health
- `GET /health` — Health check

### Client Data (requires auth)
- `GET /client` — Get current client profile
- `GET /client/projects` — Get client projects
- `GET /client/deliverables` — Get client deliverables
- `GET /client/communications` — Get client communications history

### Content Generation (requires auth)
- `POST /generate` — Generate content via LLM (`{ prompt, topic, ...params }`)

### File Upload (requires auth)
- `POST /upload` — Upload file to Cloudinary (`{ file_data, file_name?, folder? }`)

## Authentication

All endpoints (except `/health`) require:
- **Header:** `Authorization: Bearer <netlify-identity-jwt>`
- **JWT must contain:** User's email address
- **Backend uses smart mapping:**
  - Company emails: Auto-mapped via domain (`email-domain-map.js`)
  - Personal emails: Looked up in Portal Users table

See `EMAIL_MAPPING.md` and `QUICK_START.md` for setup.

## Environment Variables

- `PORT` — Port (default 4002)
- `CLIENT_PORTAL_API_PORT` — Alternate port variable
- `MCP_SERVER_URL` — MCP server URL (default https://brandedflow.onrender.com)
- `MCP_API_KEYS` — MCP API key(s), comma-separated
- `NETLIFY_JWT_SECRET` — Netlify Identity JWT secret (required for auth)
- `CLOUDINARY_CLOUD_NAME` — Cloudinary cloud name (required for `/upload`)
- `CLOUDINARY_UPLOAD_PRESET` — Unsigned upload preset (required for `/upload`)

## Brand

This service follows branded+flow brand guidelines:
- **Company name:** branded+flow
- **Tagline:** Brand. Automate. Nurture.
- **Positioning:** Brand + website + automation as one system for custom home builders

See `foundation/brand/BRAND_GUIDELINES.md` for full guidelines.

## Deploy to Render

1. Create new Web Service on Render
2. Connect to this repo
3. Set root directory: `systems/client-portal-api`
4. Set build command: `npm install`
5. Set start command: `npm start`
6. Add environment variables (see above)
7. Deploy

## Related Services

- **MCP Server:** `https://brandedflow.onrender.com`
- **Hub API:** `https://brandedflow-hub-api.onrender.com`
- **Client Portal Frontend:** Netlify (portal.brandedflow.com)

## Documentation

- `QUICK_START.md` - Start here! Easy setup guide
- `EMAIL_MAPPING.md` - How smart email mapping works
- `DEPLOYMENT_CHECKLIST.md` - Full deployment steps
- `DEPLOY.md` - Render deployment guide
- `PORTAL_USERS_SCHEMA.md` - Table structure (if needed)
