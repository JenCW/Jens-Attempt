# Marketing agent app

Vite + React UI for the marketing agent. Consumes **Marketing Agent API**:

- **API (canonical):** `hub/marketing-agent/` — default local port **4002** (see `vite.config.ts`).
- **Hub API** (separate): `portals/hub-api/` on **4001**.

```bash
npm install
npm run dev
```

Set `VITE_MARKETING_AGENT_API_URL` in production to your deployed API base URL.
