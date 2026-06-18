#!/usr/bin/env node
/**
 * Compare selected secrets: local .env vs Render environment group.
 * Never prints full values — only match/mismatch and safe fingerprints.
 *
 * Uses same auth as sync-render-env-group-to-mcp.js (RENDER_API_KEY in env or .env files).
 *
 * Usage:
 *   node _platform/scripts/compare-local-env-to-render-group.js
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '../..');

function parseDotEnv(raw) {
  const out = {};
  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_.-]*)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let v = m[2];
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    out[m[1]] = v;
  }
  return out;
}

function loadMergedLocal() {
  const rootPath = path.join(ROOT, '.env');
  const mcpPath = path.join(ROOT, '4-automate', 'mcp-server', '.env');
  const root = fs.existsSync(rootPath) ? parseDotEnv(fs.readFileSync(rootPath, 'utf8')) : {};
  const mcp = fs.existsSync(mcpPath) ? parseDotEnv(fs.readFileSync(mcpPath, 'utf8')) : {};
  return { ...root, ...mcp };
}

function fp(value) {
  if (value == null || String(value).trim() === '') return '(empty)';
  return crypto.createHash('sha256').update(String(value)).digest('hex').slice(0, 12);
}

function maskSid(sid) {
  if (!sid || sid.length < 8) return '(missing or short)';
  return `${sid.slice(0, 4)}…${sid.slice(-4)}`;
}

async function renderRequest(url, apiKey) {
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: 'application/json',
    },
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Render API ${res.status}: ${text.slice(0, 200)}`);
  return text ? JSON.parse(text) : {};
}

async function findEnvGroupId(apiKey, local) {
  const preferredId =
    process.env.RENDER_ENV_GROUP_ID || local.RENDER_ENV_GROUP_ID;
  const preferredName =
    process.env.RENDER_ENV_GROUP_NAME ||
    local.RENDER_ENV_GROUP_NAME ||
    'BrandedFlow_Environment_Group';
  if (preferredId) return preferredId;
  const groups = await renderRequest('https://api.render.com/v1/env-groups', apiKey);
  const items = Array.isArray(groups) ? groups : [];
  if (items.length === 0) throw new Error('No Render env groups found');
  const match = items.find((g) => g.envGroup?.name === preferredName);
  if (match?.envGroup?.id) return match.envGroup.id;
  const branded = items.find((g) =>
    (g.envGroup?.name || '').toLowerCase().includes('brandedflow')
  );
  if (branded?.envGroup?.id) return branded.envGroup.id;
  return items[0].envGroup.id;
}

function renderVarsToMap(envVars) {
  const m = {};
  for (const { key, value } of envVars || []) {
    if (key) m[key] = value == null ? '' : String(value);
  }
  return m;
}

function compareKey(name, localVal, renderVal) {
  const le = localVal == null || String(localVal).trim() === '';
  const re = renderVal == null || String(renderVal).trim() === '';
  if (le && re) {
    console.log(`  ${name}: both empty — OK (nothing to compare)`);
    return;
  }
  if (le !== re) {
    console.log(
      `  ${name}: MISMATCH — ${le ? 'missing locally' : 'missing on Render'}`
    );
    return;
  }
  if (name === 'TWILIO_ACCOUNT_SID') {
    const same = String(localVal) === String(renderVal);
    console.log(
      `  ${name}: ${same ? 'SAME' : 'DIFFERENT'} (local ${maskSid(String(localVal))} vs Render ${maskSid(String(renderVal))})`
    );
    return;
  }
  const same = String(localVal) === String(renderVal);
  const label = same ? 'SAME' : 'DIFFERENT';
  console.log(
    `  ${name}: ${label} (fingerprint local ${fp(localVal)} vs Render ${fp(renderVal)})`
  );
}

async function main() {
  const local = loadMergedLocal();
  const apiKey =
    process.env.RENDER_API_KEY ||
    local.RENDER_API_KEY ||
    local.NEW_CURSOR_VSC_MANUS_RENDER_API;

  console.log('\n=== Local .env vs Render env group (secrets redacted) ===\n');

  if (!apiKey) {
    console.log(
      'Cannot compare: no RENDER_API_KEY.\n' +
        'Put RENDER_API_KEY in root `.env` or `_platform/mcp-server/.env`, then run again.\n'
    );
    process.exit(0);
  }

  const groupId = await findEnvGroupId(apiKey, local);
  const groupDetails = await renderRequest(
    `https://api.render.com/v1/env-groups/${groupId}`,
    apiKey
  );
  const render = renderVarsToMap(groupDetails.envVars);
  const groupName = groupDetails.name || '(unnamed)';

  console.log(`Render group: ${groupName} (${groupId})\n`);
  console.log('Twilio + Retell (what usually breaks 401):');

  compareKey('TWILIO_ACCOUNT_SID', local.TWILIO_ACCOUNT_SID, render.TWILIO_ACCOUNT_SID);
  compareKey('TWILIO_AUTH_TOKEN', local.TWILIO_AUTH_TOKEN, render.TWILIO_AUTH_TOKEN);
  compareKey('RETELL_API_KEY', local.RETELL_API_KEY, render.RETELL_API_KEY);

  console.log(
    '\nIf TWILIO_* DIFFERENT: run `npm run sync:env` (or sync only mcp-server) then re-run:\n' +
      '  node _platform/scripts/receptionist-remote-health.js\n'
  );
}

main().catch((e) => {
  console.error('Compare failed:', e.message);
  process.exit(1);
});
