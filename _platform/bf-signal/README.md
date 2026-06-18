# bf-context-stream

Branded+Flow Context Stream — canonical memory and system prompt service.

Deployed at: `https://bf-context-stream.onrender.com`

---

## Setup

```bash
npm install
cp .env.example .env   # fill in values
npm run migrate        # create DB schema
npm start              # start server (port 3100)
```

## Environment Variables

| Var | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | Neon PostgreSQL connection string |
| `BF_API_KEYS_JSON` | ✅ | JSON map of API key → role |
| `NODE_ENV` | ✅ | `production` |
| `PORT` | optional | Default: 3100 |

### BF_API_KEYS_JSON format

```json
{
  "key-admin-abc123": "admin",
  "key-propose-def456": "propose",
  "key-executor-ghi789": "executor",
  "key-read-jkl012": "read_only"
}
```

### Roles

| Role | Permissions |
| --- | --- |
| `admin` | All endpoints including approve |
| `executor` | Log executions + start sessions |
| `propose` | Propose new directive versions |
| `read_only` | Read directives + bootstrap |

---

## Endpoints

| Method | Path | Role | Description |
| --- | --- | --- | --- |
| GET | `/health` | public | Service + DB health check |
| GET | `/bootstrap` | read_only+ | Returns injected system prompt |
| POST | `/session/wrap` | public | Persist `/wrap` handoff (`completed`, `next_session`, `lessons`; optional `contract`) |
| GET | `/sessions/open` | public | All in-flight threads (`status='open'`) |
| GET | `/sessions/recent` | public | Closed wraps in time window (default 24h). Alias: `/session/recent` |
| GET | `/sessions/:id` | public | Single session wrap by id |
| GET | `/session/last-wrap` | public | Latest wrap regardless of status (deprecated — use `/sessions/open`) |
| GET | `/directives/active` | read_only+ | Returns active directives |
| POST | `/directives/:id/versions` | propose+ | Propose a new draft version |
| POST | `/directives/:id/approve` | admin | Approve and activate a version |
| POST | `/executions` | executor+ | Log execution outcome |
| POST | `/session/start` | executor+ | Log session start |

---

## Using /bootstrap from n8n

The key endpoint for AI agents is `GET /bootstrap`. It returns a ready-to-inject system prompt.

### Step-by-step

#### 1. Add an HTTP Request node

| Field | Value |
| --- | --- |
| Method | GET |
| URL | `https://bf-context-stream.onrender.com/bootstrap` |
| Header name | `x-bf-api-key` |
| Header value | Your read_only or admin API key |

#### 2. Connect to an LLM node

In your LLM node (OpenAI, Claude, etc.):

```json
System prompt: {{ $json.system_prompt }}
```

That's it. The system prompt already contains:

- Full B&F bootstrap context
- OGEVU directive
- All active directives from the DB
- Canonical-only / anti-hallucination enforcement block

### n8n workflow example

```json
[Trigger] → [HTTP GET /bootstrap] → [LLM Node (system = {{$json.system_prompt}})] → [...]
```

**Important:** Keep the system prompt node length in mind. The bootstrap prompt is designed to be injected
directly — do not truncate it.

---

## Failure behavior

If the DB is unreachable:

- `/health` returns `{ ok: false, reason: "..." }`
- `/bootstrap` returns `{ mode: "recovery", system_prompt: "RECOVERY MODE ACTIVE..." }`

Recovery mode system prompt tells agents to stop all directive/memory writes and focus on restoring the service.

---

## Tests

```bash
SERVICE_URL=https://bf-context-stream.onrender.com \
BF_ADMIN_KEY=your-admin-key \
BF_READ_KEY=your-read-key \
BF_PROPOSE_KEY=your-propose-key \
node test/verify.js
```

---

## Local auth loading (for agents calling from this repo)

Public GETs need no auth — `curl` direct. Writes require `x-bf-api-key` header.

**Where keys live:**

- `_platform/mcp-server/.env` — `BF_API_KEYS_JSON` (JSON: keys = tokens like `claude`/`jennifer`/`cursor`, values = roles `admin`/`executor`/`propose`), plus `RENDER_API`, `DATABASE_URL` (Neon), other service keys.
- Render prod env: `BrandedFlow_Environment_Group` (Render dashboard — never ask Jen).
- Never write `.env` directly. Read-only.

**Bash gotchas loading `BF_API_KEYS_JSON` from `.env`:**

- `. <(grep ...)` process substitution does NOT work inside non-interactive bash scripts — use `eval "export $(grep ^KEY=...)"` instead.
- After loading, `BF_API_KEYS_JSON` value contains literal `\n` escapes; decode with `printf '%b'` before passing to `jq`. Without decode: `jq` fails with `Invalid numeric literal at column 4`.

**Render API (control plane):**

`RENDER_API` env → `Authorization: Bearer $RENDER_API` on `https://api.render.com/v1/services/{id}`. Patch rootDir, watch deploys, restart services.

**Neon direct SQL:**

`DATABASE_URL` env + `pg` package. For one-off migrations or reads when no endpoint exists.
