# Verify credentials after n8n migration

After you run `migrate-n8n-export-import.js` to move workflows from the old n8n instance to your new self-hosted one, credentials are **not** copied (they are stored per instance). Reconnect them in the **new** n8n UI.

## 1. Airtable

- **Where:** Each workflow that uses Airtable (e.g. “Add row”, “List records”).
- **Steps:** Open the workflow → click each Airtable node → under **Credential to connect with**, choose **Create new** or select an existing Airtable credential.
- **Values:** Airtable API key (from Airtable account) and Base ID(s) (e.g. master base, client bases). Use the same bases as on the old instance.

## 2. Twilio

- **Where:** Each workflow that sends SMS or uses Twilio.
- **Steps:** Open the workflow → click each Twilio node → under **Credential to connect with**, create or select a Twilio credential.
- **Values:** Account SID and Auth Token from Twilio console. Optionally set “From” phone in the node or in Variables.

## 3. MCP server

- **Where:** Workflows that call the BrandedFlow MCP (e.g. HTTP Request nodes to `https://brandedflow.onrender.com/run` or similar).
- **Steps:**  
  - Open each such node.  
  - Set **URL** to your MCP server (e.g. `https://brandedflow.onrender.com/run`).  
  - If the MCP requires an API key, add header `X-API-Key` with your `MCP_API_KEY` (or set it in the node / Variables).
- **Variables (if workflows use `$vars`):** In the new n8n go to **Settings → Variables** and set:
  - `MCP_SERVER_URL` (e.g. `https://brandedflow.onrender.com`)
  - `MCP_API_KEY` (your MCP API key)

## 4. Other variables

In **Settings → Variables** on the new instance, recreate any variables the workflows expect, for example:

- `AIRTABLE_MASTER_BASE_ID`, `AIRTABLE_API_KEY`
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_PHONE`
- `RESEND_API_KEY` (if used)
- Any client- or workflow-specific variables

## 5. Activate workflows

After credentials and variables are set, open each workflow and **Activate** it if it should run on a schedule or on webhook.

## Quick checklist

- [ ] Airtable credential(s) created and selected in all Airtable nodes
- [ ] Twilio credential created and selected in all Twilio nodes
- [ ] MCP URL and `X-API-Key` (if needed) set in all nodes that call the MCP server
- [ ] Variables set in Settings → Variables (e.g. MCP_SERVER_URL, MCP_API_KEY, Airtable, Twilio)
- [ ] Workflows activated where needed
