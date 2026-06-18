# BrandedFlow Hub

Daily command center for BrandedFlow: tasks, automations, calendar, email brief, phone recap, and more.

## Setup

```bash
npm install
cp .env.example .env.local  # optional, for VITE_HUB_API_URL
```

## Development

1. Start the Hub API (in another terminal):

   ```bash
   cd ../../portals/hub-api
   cp .env.example .env  # add MCP_API_KEYS
   npm run dev
   ```

2. Start the Hub frontend:

   ```bash
   npm run dev
   ```

3. Open `http://localhost:5174`

The frontend proxies `/api` to the Hub API (localhost:4001) when `VITE_HUB_API_URL` is not set.

## Build

```bash
npm run build
```

## Environment

- `VITE_HUB_API_URL` — Hub API base URL. Leave empty in dev to use proxy. Set in production (e.g. `https://brandedflow-hub-api.onrender.com`).
