# BF Sales Agent

Frontend dashboard for the Sales Agent. Mirrors the architecture of
`hub/marketing-agent/`.

## Pages

- **Dashboard** — pipeline KPIs, agent activity, queue summary
- **ICP** — ideal customer profile + AI-driven ICP recommendations
- **Pipeline** — all leads, grouped by stage
- **Approval Queue** — pending outreach drafts (approve / edit / reject)
- **Compose** — draft a single outreach email to a specific prospect
- **Analytics** — pipeline and outreach performance
- **Connect** — email, SMS, voice channel status

## Run locally

```bash
cd hub/sales-agent
npm install --legacy-peer-deps
npm run dev
```

Default API base: `http://localhost:4003` (dev) or
`https://sales-agent-api.onrender.com` (prod). Override with `VITE_API_URL`.

## Deploy

Netlify. `netlify.toml` handles build + publish. Deployment is Jen's move —
agents do not trigger or configure Netlify sites.
