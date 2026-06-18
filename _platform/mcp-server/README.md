# branded+Flow MCP Server

HTTP server for executing deterministic operations — the **Execute** step of the OGEVU runtime (the deterministic hands: directives set the rules, Claude orchestrates, this server executes).

**Folder layout:** Server code and enforcement at root. Extra docs in [docs/](docs/README.md), scripts in [scripts/](scripts/README.md).

## Purpose (Canonical)

See `docs/internal/MCP_SERVER_PURPOSE.md`.

This MCP Server is your **central, deterministic execution engine** so recurring automations run the same way every
time, whether initiated from **Cursor**, a website, or **n8n**.

## Quick Start

This server is meant to run as a persistent service. **BrandedFlow runs the MCP server on Render**:

- `https://brandedflow.onrender.com`

### 1. Install Dependencies

```bash
cd _platform/mcp-server
npm install
```

### 2. Configure Environment

Create a `.env` file in `_platform/mcp-server/`:

```bash
cd _platform/mcp-server
cat > .env << EOF
# MCP Security - API keys that allow access
MCP_API_KEYS=key1,key2,key3

# Server Port
PORT=4000

# Project Root (absolute path to brandedflow directory)
PROJECT_ROOT=/Users/jencortez-walters/brandedflow

# Production (Render) uses Neon (DATABASE_URL). SQLite/DB_PATH only if not using Postgres.
# DB_PATH=/var/lib/brandedflow/db.sqlite

# Optional: Use Postgres (Neon recommended) instead of SQLite (preferred for cloud)
# DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require

# Optional: External Service API Keys
# GITHUB_TOKEN=ghp_your_token_here
# NETLIFY_TOKEN=your_netlify_token_here
# AIRTABLE_API_KEY=your_airtable_key
# AIRTABLE_BASE_ID=appXXXXXXXXXX
# RESEND_API_KEY=re_your_resend_key
EOF
```

**Important:** Replace `/Users/jencortez-walters/brandedflow` with your actual project path.

**Render (PROJECT_ROOT=/app):** Expect the **full repo** at `/app` (`/app/clients/`, `/app/_platform/mcps/`).

Use the **root** `Dockerfile` (repo root): `COPY . .`, then workdir `_platform/mcp-server`. A partial deploy may lack
profiles/MCPs — set `ENZO_AIRTABLE_BASE_ID` and `ENZO_AIRTABLE_TABLE_NAME` if client-base writes must work without files.

### 3. Start Server

```bash
npm start
```

## Production (Build/Deploy)

If you want the MCP Server to be **persistent in the cloud**, deploy the Node server itself (compute). Neon is a database,
not a server host.

See `docs/internal/MCP_SERVER_CLOUD_DEPLOYMENT.md`.

### Option A: Docker (recommended)

Build from the repo root:

```bash
# From repo root (preferred — uses root Dockerfile → WORKDIR _platform/mcp-server)
docker build -t brandedflow-mcp .
docker run --rm -p 4000:4000 \
  -e MCP_API_KEYS="key1" \
  -e PROJECT_ROOT="/app" \
  brandedflow-mcp
```

**Production (Render):** Use **Neon** (`DATABASE_URL`). Render MCP does not use `db.sqlite`. `PROJECT_ROOT` must include
`_platform/mcps/` and `clients/`.

### Option B: VPS + pm2 (simple)

```bash
cd _platform/mcp-server
npm install
PORT=4000 PROJECT_ROOT=/path/to/brandedflow pm2 start index.js --name mcp-server
```

## Usage

### Health Check

```bash
curl https://brandedflow.onrender.com/health
```

### List Available Automations

```bash
curl -X GET https://brandedflow.onrender.com/automations \
  -H "X-API-Key: key1"
```

### Execute an Automation

```bash
curl -X POST https://brandedflow.onrender.com/run \
  -H "X-API-Key: key1" \
  -H "Content-Type: application/json" \
  -d '{
    "automation": "create-client-folder",
    "params": {
      "client_name": "dental-bunny"
    },
    "dryRun": false
  }'
```

### Test Without Making Changes

```bash
curl -X POST https://brandedflow.onrender.com/run \
  -H "X-API-Key: key1" \
  -H "Content-Type: application/json" \
  -d '{
    "automation": "create-client-folder",
    "params": {
      "client_name": "dental-bunny"
    },
    "dryRun": true
  }'
```

## Available Automations

### Internal Processes

- **create-client-folder** - Creates standard client folder structure
- **copy-website-template** - Copies AQ Remodeling template to new client
- **extract-client-info** - Extracts structured info from intake/brand files

**Canonical automation location:** `_platform/mcps/`. The server loads these at runtime.

### Adding New Automations

1. Create a new file in `_platform/mcps/`
2. Export an object with:
   - `description` - What the automation does
   - `params` - Parameter definitions
   - `execute(params, context)` - Execution function

Example:

```javascript
module.exports = {
  description: 'My automation description',
  
  params: {
    param_name: {
      type: 'string',
      required: true,
      description: 'Parameter description'
    }
  },

  async execute(params, { PROJECT_ROOT }) {
    // Your automation logic here
    return { success: true, message: 'Done!' };
  }
};
```

## Integration with OGEVU

This MCP server is the **Execute** step of the OGEVU runtime:

- **Directive** → Specifies which MCP to use
- **Orchestrate** → AI calls the MCP with parameters
- **Execute** → This server runs the automation

## Security

- API keys are required for all requests (except `/health`)
- Set `MCP_API_KEYS` in `.env` (comma-separated)
- Never commit `.env` to git

## Canonical Environment Variables

- `MCP_SERVER_URL` - Default: `https://brandedflow.onrender.com`
- `MCP_API_KEY` - Single API key used by callers (must be one of `MCP_API_KEYS`)
- `MCP_API_KEYS` - Comma-separated allowlist on the server
- `DATABASE_URL` - Optional: Postgres connection string (Neon recommended)

## Development

```bash
npm run dev  # Auto-restart on file changes (requires nodemon)
```
