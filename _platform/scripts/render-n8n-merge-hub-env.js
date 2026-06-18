#!/usr/bin/env node
/**
 * Merge Hub + MCP keys onto the Render **n8n-automation** service (no wipe of other vars).
 * Reads current env via paginated GET, sets/overrides:
 *   HUB_WRITE_KEY (from local HUB_WRITE_KEY, else first HUB_WRITE_KEYS, else MCP_API_KEY)
 *   HUB_NOTIFY_SMS_TO (from local env, optional)
 *   MCP_API_KEY (only if missing on service; uses local MCP_API_KEY or same as hub key)
 *
 * Requires: RENDER_API_KEY in env (load root .env + _platform/mcp-server/.env first if you use files).
 *
 *   node _platform/scripts/render-n8n-merge-hub-env.js
 */

const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '../..');

function loadEnvFile(filePath, overwrite) {
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i === -1) continue;
    const k = t.slice(0, i).trim();
    let v = t.slice(i + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    if (overwrite || process.env[k] === undefined) {
      process.env[k] = v;
    }
  }
}

loadEnvFile(path.join(REPO, '.env'), false);
loadEnvFile(path.join(REPO, '4-automate', 'mcp-server', '.env'), true);

const RENDER = process.env.RENDER_API_KEY;
const SID =
  process.env.RENDER_N8N_SERVICE_ID || 'srv-d6akmkpr0fns73f8pbbg';

function hubWriteKeyFromLocal() {
  if (process.env.HUB_WRITE_KEY && String(process.env.HUB_WRITE_KEY).trim()) {
    return String(process.env.HUB_WRITE_KEY).trim();
  }
  const keys = (process.env.HUB_WRITE_KEYS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (keys.length) return keys[0];
  if (process.env.MCP_API_KEY && String(process.env.MCP_API_KEY).trim()) {
    return String(process.env.MCP_API_KEY).trim();
  }
  const m = (process.env.MCP_API_KEYS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return m[0] || '';
}

async function fetchAllEnvVars() {
  const map = new Map();
  let cursor = '';
  for (let page = 0; page < 50; page++) {
    const url =
      `https://api.render.com/v1/services/${SID}/env-vars` +
      (cursor ? `?cursor=${encodeURIComponent(cursor)}` : '');
    const r = await fetch(url, { headers: { Authorization: `Bearer ${RENDER}` } });
    if (!r.ok) {
      throw new Error(`GET env-vars ${r.status} ${(await r.text()).slice(0, 200)}`);
    }
    const chunk = await r.json();
    const arr = Array.isArray(chunk) ? chunk : [];
    if (arr.length === 0) break;
    for (const row of arr) {
      const ev = row.envVar || row;
      if (ev.key) map.set(ev.key, ev.value != null ? String(ev.value) : '');
    }
    const next = arr[arr.length - 1]?.cursor;
    if (!next || next === cursor) break;
    cursor = next;
  }
  return map;
}

async function main() {
  if (!RENDER) {
    console.error('Missing RENDER_API_KEY');
    process.exit(2);
  }
  const hubKey = hubWriteKeyFromLocal();
  if (!hubKey) {
    console.error('No HUB_WRITE_KEY / MCP_API_KEY in local env to copy to n8n');
    process.exit(2);
  }

  const map = await fetchAllEnvVars();
  map.set('HUB_WRITE_KEY', hubKey);
  const notify = (process.env.HUB_NOTIFY_SMS_TO || '').trim();
  if (notify) map.set('HUB_NOTIFY_SMS_TO', notify);

  const mcpKey = (process.env.MCP_API_KEY || '').trim() || hubKey;
  if (mcpKey && !map.get('MCP_API_KEY')) map.set('MCP_API_KEY', mcpKey);

  const list = Array.from(map.entries()).map(([key, value]) => ({ key, value }));

  const res = await fetch(`https://api.render.com/v1/services/${SID}/env-vars`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${RENDER}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(list),
  });
  const text = await res.text();
  if (!res.ok) {
    console.error('PUT failed', res.status, text.slice(0, 400));
    process.exit(1);
  }
  console.log(
    'OK: merged',
    list.length,
    'env vars on n8n service',
    SID,
    '(HUB_WRITE_KEY set' + (notify ? '; HUB_NOTIFY_SMS_TO set' : '') + ')',
  );
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
