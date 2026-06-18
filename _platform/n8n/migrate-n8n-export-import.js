#!/usr/bin/env node
/**
 * Export all workflows from OLD n8n instance and import into NEW self-hosted instance.
 *
 * Set env (or add to .env):
 *   OLD_N8N_URL=https://your-old.app.n8n.cloud
 *   OLD_N8N_API_KEY=old-api-key
 *   NEW_N8N_URL=https://your-new-n8n.example.com
 *   NEW_N8N_API_KEY=new-api-key
 *
 * Optional: EXPORT_DIR=./exports  (default: ./n8n-export-YYYYMMDD)
 *
 * Run from repo root:
 *   node _platform/n8n/migrate-n8n-export-import.js
 */

const fs = require('fs');
const path = require('path');

async function request(method, url, headers, body = null) {
  const res = await fetch(url, {
    method,
    headers: { ...headers, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) throw new Error(res.status + ' ' + text);
  return data;
}

function loadEnv(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    for (const line of content.split('\n')) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
      if (m && !line.startsWith('#')) {
        const val = m[2].replace(/^["']|["']$/g, '').split('#')[0].trim();
        if (!process.env[m[1]]) process.env[m[1]] = val;
      }
    }
  } catch (_) {}
}

const repoRoot = path.resolve(__dirname, '../../../..');
loadEnv(path.join(repoRoot, '.env'));
loadEnv(path.join(repoRoot, '_platform/mcp-server/.env'));

const OLD_URL = process.env.OLD_N8N_URL || process.env.N8N_URL;
const OLD_KEY = process.env.OLD_N8N_API_KEY || process.env.N8N_API_KEY;
const NEW_URL = process.env.NEW_N8N_URL;
const NEW_KEY = process.env.NEW_N8N_API_KEY;
const EXPORT_DIR = process.env.EXPORT_DIR || path.join(__dirname, `n8n-export-${new Date().toISOString().slice(0, 10)}`);

if (!OLD_URL || !OLD_KEY) {
  console.error('Missing OLD instance: set OLD_N8N_URL and OLD_N8N_API_KEY (or N8N_URL and N8N_API_KEY)');
  process.exit(1);
}
if (!NEW_URL || !NEW_KEY) {
  console.error('Missing NEW instance: set NEW_N8N_URL and NEW_N8N_API_KEY');
  process.exit(1);
}

const oldHeaders = { 'X-N8N-API-KEY': OLD_KEY, 'Content-Type': 'application/json' };
const newHeaders = { 'X-N8N-API-KEY': NEW_KEY, 'Content-Type': 'application/json' };

function stripForImport(w) {
  const out = { ...w };
  delete out.id;
  delete out.createdAt;
  delete out.updatedAt;
  delete out.versionId;
  delete out.triggerCount;
  delete out.tags;
  if (out.nodes) {
    out.nodes = out.nodes.map((n) => {
      const node = { ...n };
      delete node.id;
      if (node.credentials && typeof node.credentials === 'object') {
        const creds = {};
        Object.keys(node.credentials).forEach((k) => {
          creds[k] = { id: null, name: (node.credentials[k] && node.credentials[k].name) ? node.credentials[k].name : k };
        });
        node.credentials = creds;
      }
      return node;
    });
  }
  return out;
}

async function listAllWorkflows(baseUrl, headers) {
  const list = [];
  let cursor = null;
  do {
    const url = cursor
      ? `${baseUrl}/api/v1/workflows?limit=100&cursor=${encodeURIComponent(cursor)}`
      : `${baseUrl}/api/v1/workflows?limit=100`;
    const res = await request('GET', url, headers);
    const data = res.data ?? res;
    const items = Array.isArray(data) ? data : data.workflows || [];
    list.push(...items);
    cursor = res.nextCursor || null;
  } while (cursor);
  return list;
}

async function getWorkflow(baseUrl, headers, id) {
  return request('GET', `${baseUrl}/api/v1/workflows/${id}`, headers);
}

async function createWorkflow(baseUrl, headers, payload) {
  return request('POST', `${baseUrl}/api/v1/workflows`, headers, payload);
}

async function main() {
  console.log('Exporting from OLD instance:', OLD_URL);
  console.log('Importing to NEW instance:', NEW_URL);
  console.log('');

  const list = await listAllWorkflows(OLD_URL, oldHeaders);
  console.log(`Found ${list.length} workflow(s) on OLD instance.`);

  if (!fs.existsSync(EXPORT_DIR)) {
    fs.mkdirSync(EXPORT_DIR, { recursive: true });
  }

  const results = [];
  for (const w of list) {
    const id = w.id;
    const name = w.name || id;
    try {
      const full = await getWorkflow(OLD_URL, oldHeaders, id);
      const filePath = path.join(EXPORT_DIR, `${(name || id).replace(/[^a-z0-9-_]/gi, '_')}.json`);
      fs.writeFileSync(filePath, JSON.stringify(full, null, 2), 'utf8');

      const payload = stripForImport(full);
      const created = await createWorkflow(NEW_URL, newHeaders, payload);
      results.push({ name: full.name, oldId: id, newId: created.id, ok: true });
      console.log('  ✓', full.name || id);
      await new Promise((r) => setTimeout(r, 300));
    } catch (err) {
      const msg = err.response ? `${err.response.status} ${JSON.stringify(err.response.data)}` : err.message;
      results.push({ name: name || id, oldId: id, newId: null, ok: false, error: msg });
      console.log('  ✗', name || id, msg);
    }
  }

  console.log('');
  console.log('Exported JSONs saved to:', EXPORT_DIR);
  const ok = results.filter((r) => r.ok).length;
  const fail = results.filter((r) => !r.ok).length;
  console.log(`Import summary: ${ok} succeeded, ${fail} failed.`);
  console.log('');
  console.log('--- CREDENTIAL VERIFICATION (do this in the NEW n8n UI) ---');
  console.log('1. Airtable: Open each workflow → each Airtable node → select or create Airtable credential (API key + base ID).');
  console.log('2. Twilio: Open each workflow → each Twilio node → select or create Twilio credential (Account SID + Auth Token).');
  console.log('3. MCP server: Open each workflow → each HTTP/Webhook node that calls MCP → set URL to your MCP server (e.g. https://brandedflow.onrender.com) and add X-API-Key if required.');
  console.log('4. In NEW n8n: Settings → Variables → set MCP_SERVER_URL, MCP_API_KEY, AIRTABLE_*, TWILIO_* etc. if workflows use $vars.');
  console.log('5. Re-activate workflows after credentials are set.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
