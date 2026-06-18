/**
 * Verification script for bf-context-stream.
 * Run: node test/verify.js
 *
 * Requires: SERVICE_URL and BF_ADMIN_KEY env vars (or .env file).
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const BASE = process.env.SERVICE_URL || 'http://localhost:3100';
const ADMIN_KEY = process.env.BF_ADMIN_KEY;
const READ_KEY = process.env.BF_READ_KEY;
const PROPOSE_KEY = process.env.BF_PROPOSE_KEY;

let passed = 0;
let failed = 0;

async function check(label, fn) {
  try {
    await fn();
    console.log(`  ✅ ${label}`);
    passed++;
  } catch (e) {
    console.error(`  ❌ ${label}: ${e.message}`);
    failed++;
  }
}

async function get(path, key) {
  const res = await fetch(`${BASE}${path}`, {
    headers: key ? { 'x-bf-api-key': key } : {}
  });
  return { status: res.status, body: await res.json() };
}

async function post(path, key, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(key ? { 'x-bf-api-key': key } : {}) },
    body: JSON.stringify(body)
  });
  return { status: res.status, body: await res.json() };
}

async function run() {
  console.log(`\nVerifying ${BASE}\n`);

  await check('/health returns ok', async () => {
    const { body } = await get('/health');
    if (!body.ok) throw new Error(JSON.stringify(body));
  });

  await check('GET /session/last-wrap returns ok envelope', async () => {
    const { status, body } = await get('/session/last-wrap', ADMIN_KEY || READ_KEY);
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
    if (body.ok !== true) throw new Error(JSON.stringify(body));
  });

  await check('/bootstrap returns system_prompt', async () => {
    const { body } = await get('/bootstrap', ADMIN_KEY || READ_KEY);
    if (!body.system_prompt) throw new Error('No system_prompt in response');
  });

  await check('/bootstrap system_prompt includes canonical-only block', async () => {
    const { body } = await get('/bootstrap', ADMIN_KEY || READ_KEY);
    if (!body.system_prompt.includes('CANONICAL-ONLY RULES:')) {
      throw new Error('Canonical-only block missing from system_prompt');
    }
  });

  await check('/bootstrap without API key returns 401', async () => {
    const { status } = await get('/bootstrap');
    if (status !== 401) throw new Error(`Expected 401, got ${status}`);
  });

  if (PROPOSE_KEY) {
    await check('propose role cannot approve directives', async () => {
      const { status, body } = await post('/directives/00000000-0000-0000-0000-000000000000/approve', PROPOSE_KEY, {
        approved_by: 'test'
      });
      if (status !== 403) throw new Error(`Expected 403, got ${status}: ${JSON.stringify(body)}`);
    });
  }

  if (ADMIN_KEY) {
    await check('admin role can reach /directives/active', async () => {
      const { body } = await get('/directives/active', ADMIN_KEY);
      if (!body.ok) throw new Error(JSON.stringify(body));
      if (!Array.isArray(body.directives)) throw new Error('Expected directives array');
    });
  }

  console.log(`\nResults: ${passed} passed, ${failed} failed\n`);
  if (failed > 0) process.exit(1);
}

run().catch(err => {
  console.error('Fatal:', err.message);
  process.exit(1);
});
