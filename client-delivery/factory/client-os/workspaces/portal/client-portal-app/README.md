# BrandedFlow Client Portal

Company-wide client portal for managing BrandedFlow client projects, deliverables, and communications.

## Overview

This is the BrandedFlow client portal, exported from Base44 and now self-hosted on Netlify. It provides clients with:

- Project dashboards and status
- Deliverables and downloads
- Communication history
- Invoice and payment tracking
- Content generation requests

## Tech Stack

- **Framework:** React 18 + Vite 6
- **UI:** Radix UI + Tailwind CSS + shadcn/ui
- **Routing:** React Router v6
- **Forms:** React Hook Form + Zod
- **State:** TanStack Query (React Query)
- **Backend Functions:** Base44 SDK (serverless functions)

## Development

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

This is a Vite project - use `import.meta.env.VITE_*` for environment variables:

```bash
# .env.local (not committed)
VITE_CLIENT_PORTAL_API_URL=https://brandedflow-client-portal-api.onrender.com
VITE_STRIPE_PUBLIC_KEY=your_stripe_key
VITE_CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud
VITE_CLOUDINARY_UPLOAD_PRESET=your_preset
```

**Important:** Never use `process.env` in Vite projects - always use `import.meta.env`.

## Deployment

**Host:** Netlify
**Build:** Automated via netlify.toml
**Domain:** TBD (e.g., portal.brandedflow.com)
**Backend API:** https://brandedflow-client-portal-api.onrender.com

### Build Configuration

- **Publish directory:** `dist`
- **Build command:** `npm run build`
- **Node version:** 20

See `netlify.toml` for full configuration.

## Client Portal API Integration

This portal connects to a dedicated backend API for:
- **Authentication:** Netlify Identity JWT validation
- **Client data:** Projects, deliverables, communications
- **Content generation:** LLM-powered content creation
- **File uploads:** Cloudinary integration

The API is hosted separately on Render and proxies all MCP operations securely.

**Backend:** `systems/client-portal-api/`

## Base44 Migration

This portal was previously hosted on Base44. It has been migrated to:
- **Frontend:** Netlify (self-hosted)
- **Backend:** Custom API on Render (systems/client-portal-api/)
- **Auth:** Netlify Identity
- **Data:** Airtable via MCP server (internal)

## Structure

```text
company/client-portal/
├── src/
│   ├── api/           # API clients (Client Portal API + Netlify Identity)
│   ├── components/    # React components
│   ├── pages/         # Page components
│   ├── lib/           # Utilities
│   └── hooks/         # Custom React hooks
├── netlify.toml       # Netlify deployment config
└── vite.config.js     # Vite build config
```

## Notes

- Migrated from Base44 hosting on Jan 23, 2026
- Backend API created on Mar 2, 2026 at `systems/client-portal-api/`
- Self-hosted frontend on Netlify, backend on Render
- Authentication via Netlify Identity
- All client data scoped by `client_id` in JWT token
