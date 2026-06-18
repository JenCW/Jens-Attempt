# n8n workflows (in use)

Canonical workflow JSON lives in **`_platform/n8n/`** (this folder). Import via n8n UI
(Workflows → Import from File) or [Programmatic import](#programmatic-import) below.

- `setup-new-client-project.json` – Base44 new-client form → MCP
- `client-onboarding-workflow.json` – Client onboarding
- `complete-lead-capture-pipeline.json` – Lead capture (webhook → dual-write)
- `retell-production-function-calling.json` – Retell function webhooks (availability, booking,
  warm transfer) + knowledge refresh trigger
- `retell-end-of-call-reports-routing.json` – Retell end-of-call analyzed routing (Level 1/2/3 pattern) +
  **Hub task** (`POST …/inbox/tasks`) + optional **MCP SMS** ping — set n8n env per
  `docs/ai-receptionist-production-audit.md` (Hub + SMS table).

P1 Retell / receptionist checks and deploy notes: `docs/ai-receptionist-production-audit.md`.

## Programmatic import

Call the MCP server with `POST https://brandedflow.onrender.com/run`, header `X-API-Key: {MCP_API_KEY}`, body:

```json
{
  "automation": "import-n8n-workflows",
  "params": { }
}
```

The automation reads JSON from this directory on the MCP host. **`N8N_URL`** and
**`N8N_API_KEY`** must be set on the **MCP service** (Render env for
`brandedflow.onrender.com`), not only locally.

**Import one file** (e.g. after a repo fix to end-of-call routing):

```json
{
  "automation": "import-n8n-workflows",
  "params": {
    "workflow_files": ["retell-end-of-call-reports-routing.json"]
  }
}
```

**Behavior:** without a workflow id, the automation **creates** via n8n `POST /api/v1/workflows`.
Duplicates may get **409** (skipped). **Update in place** with **`workflow_id`** (single file) or
**`updates`** (array of `{ "fileName", "workflowId" }`) using **PUT** `/api/v1/workflows/:id`.

**Update end-of-call routing** when you already have the workflow id from n8n:

```json
{
  "automation": "import-n8n-workflows",
  "params": {
    "workflow_files": ["retell-end-of-call-reports-routing.json"],
    "workflow_id": "YOUR_N8N_WORKFLOW_ID"
  }
}
```

Omit `workflow_files` to import the default trio: `setup-new-client-project.json`,
`client-onboarding-workflow.json`, `complete-lead-capture-pipeline.json`.
