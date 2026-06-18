# BrandedFlow Hub API

Backend for the BrandedFlow Hub. Provides task CRUD, automation aggregation (MCP + n8n), and connected system status (email, SMS, portal, Retell).

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set `MCP_API_KEYS` (your MCP server API key).

## Development

```bash
npm run dev
```

Runs on port 4001 by default.

## Endpoints

- `GET /health` — Health check
- `GET /tasks?date=YYYY-MM-DD` — List tasks for date (includes overdue)
- `POST /tasks` — Create task (`{ title, dueDate? }`)
- `PATCH /tasks/:id` — Update task (`{ completed }`)
- `POST /inbox/tasks` — LLM task inbox (`{ title }` or `{ tasks: [...] }`)
- `POST /inbox/task` — Alias of `/inbox/tasks`
- `GET /linkedin/drafts?limit=20` — List recent LinkedIn draft batches
- `POST /linkedin/drafts` — Save LinkedIn draft batch (`{ week_of, posts[], warning? }`) or MCP result payload
- `GET /automations` — List automations from MCP and n8n
- `POST /automations/run` — Run MCP automation (`{ automation, params?, dryRun?, kind? }`)
- `GET /systems` — Connected system status for email, SMS, client portal, n8n, Retell
- `GET /agents/status` — Business OS agent health + scheduler state
- `POST /agents/run` — Run one agent or all (`{ agentId: "sales" | "marketing" | "all" ... }`)
- `GET /intelligence/plans` — Sales plan reference (summary + full text)
- `GET /intelligence/updates` — Receptionist updates, Manus daily activity, marketing to-do agents, and latest research files

## Environment

- `HUB_API_PORT` — Port (default 4001)
- `MCP_SERVER_URL` — MCP server URL (default https://brandedflow.onrender.com)
- `MCP_API_KEYS` — MCP API key(s), comma-separated
- `N8N_URL` — n8n base URL (for workflow list)
- `N8N_API_KEY` — n8n API key
- `HUB_WRITE_KEYS` — Optional comma-separated write keys for inbox writes (`X-HUB-KEY` or Bearer token)
- `HUB_DATA_DIR` — Directory for tasks.json (default: ./data)
- `AGENT_AUTORUN_ENABLED` — `true` to auto-run selected agents on intervals
- `AGENT_AUTORUN_TARGETS` — Comma-separated ids (default: `sales,marketing`)
- `AGENT_AUTORUN_DEFAULT_MINUTES` — Default interval for targets (minimum 5)
- `AGENT_AUTORUN_SALES_MINUTES` — Optional per-agent override
- `AGENT_AUTORUN_MARKETING_MINUTES` — Optional per-agent override
- `AGENT_AUTORUN_RUN_ON_START` — `true` to run scheduled agents shortly after API boot
