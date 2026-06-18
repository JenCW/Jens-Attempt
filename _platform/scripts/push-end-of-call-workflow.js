#!/usr/bin/env node
/**
 * Push retell-end-of-call-reports-routing.json to n8n (POST new or PUT existing).
 * Uses N8N_URL + N8N_API_KEY from repo-root `.env`, then fills gaps from
 * `_platform/mcp-server/.env` (same as local MCP). No Render MCP required.
 *
 *   node _platform/scripts/push-end-of-call-workflow.js
 */

const path = require('path');
const fs = require('fs');

const root = path.join(__dirname, '../..');
const mcpServerDir = path.join(__dirname, '../mcp-server');
const dotenv = require(require.resolve('dotenv', { paths: [mcpServerDir] }));
dotenv.config({ path: path.join(root, '.env') });
dotenv.config({ path: path.join(mcpServerDir, '.env') });

const axios = require(require.resolve('axios', { paths: [mcpServerDir] }));

const { stripReadOnlyWorkflowFields } = require('../mcps/lib/n8n-workflow-sanitize');

const FILE = 'retell-end-of-call-reports-routing.json';
const n8nUrl = (process.env.N8N_URL || 'https://n8n-automation-r6iy.onrender.com').replace(/\/$/, '');
const n8nKey = process.env.N8N_API_KEY;

async function main() {
  if (!n8nKey) {
    console.error('Missing N8N_API_KEY. Add it to `.env` (repo root) or `_platform/mcp-server/.env`.');
    console.error('Source: n8n → Settings → API → create an API key (REST), not the MCP access token.');
    if (process.env.N8N_MCP_ACCESS_TOKEN) {
      console.error(
        'You have N8N_MCP_ACCESS_TOKEN — that is for n8n MCP in the IDE, not the same as N8N_API_KEY.',
      );
    }
    process.exit(2);
  }

  const wfPath = path.join(root, '4-automate', 'n8n', 'n8n', FILE);
  const workflow = JSON.parse(fs.readFileSync(wfPath, 'utf8'));
  stripReadOnlyWorkflowFields(workflow);

  const list = await axios.get(`${n8nUrl}/api/v1/workflows`, {
    headers: { 'X-N8N-API-KEY': n8nKey },
    timeout: 90000,
  });
  const workflows = list.data?.data || list.data || [];
  const target = workflows.find(
    (w) => w.name && /end-of-call/i.test(w.name) && /retell/i.test(w.name),
  );

  const headers = { 'X-N8N-API-KEY': n8nKey, 'Content-Type': 'application/json' };

  if (target) {
    const r = await axios.put(`${n8nUrl}/api/v1/workflows/${target.id}`, workflow, {
      headers,
      timeout: 120000,
    });
    console.log('Updated workflow:', r.data.name, 'id=', r.data.id);
  } else {
    const r = await axios.post(`${n8nUrl}/api/v1/workflows`, workflow, {
      headers,
      timeout: 120000,
    });
    console.log('Created workflow:', r.data.name, 'id=', r.data.id);
    console.log('Open n8n and activate the workflow if it is off.');
  }
}

main().catch((e) => {
  console.error(e.response?.status, e.response?.data || e.message);
  process.exit(1);
});
