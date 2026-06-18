# Brand OS — Live Proxy Service (unrelated to the guided workflow)

This file documents the separately deployed live operator UI. The guided strategy + creative
direction workflow lives in `README.md` and the subphase directories (`intake/`,
`strategy-synthesis/`, `creative-direction-engine/`, `jen-review/`, `client-presentation/`,
`quality-gates/`). The proxy service below is independent and should not be confused with the
workflow.

Single-page operator UI for branded+Flow with a **server-side MCP proxy**. The browser never sees
`MCP_API_KEY`.

## Run locally

```bash
cd brand-os
npm install
# Same key as POST https://brandedflow.onrender.com/run
export MCP_API_KEY="your-mcp-key"
# Optional: shared secret if the app URL is public (recommended)
# export BRAND_OS_PROXY_KEY="long-random-string"
npm start
```

Open `http://localhost:5200`.

Use **Connection** in the sidebar to save `BRAND_OS_PROXY_KEY` in this browser when the server
enforces it.

## Deploy (Render)

1. New **Web Service** from this repo, **Root Directory** `brand-os`.
2. Set env:
   - `MCP_API_KEY` — MCP server API key (Render secret).
   - `BRAND_OS_PROXY_KEY` — optional; **recommended** for a public URL. Paste the same value in
     **Connection** in the app.
3. Build: `npm install` · Start: `npm start`

Or use `render.yaml` from the repo root (Blueprint).

## API (same origin)

| Method | Path | Auth |
| ------ | ---- | ---- |
| GET | `/api/mcp/health` | None — upstream MCP `/health` |
| GET | `/api/mcp/config` | None — proxy / MCP key flags |
| GET | `/api/mcp/automations` | `X-Brand-OS-Proxy-Key` if env set |
| POST | `/api/mcp/run` | Same header — JSON body |

POST body: `automation` (string), `params` (object), optional `dryRun` (boolean).

Upstream is always `MCP_SERVER_URL` (default `https://brandedflow.onrender.com`).

## Files owned by the proxy (do not modify when working on the guided workflow)

- `server.js`
- `index.html`
- `render.yaml`
- `package.json`
- `package-lock.json`
- `node_modules/`
