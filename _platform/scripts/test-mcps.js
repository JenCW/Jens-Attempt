#!/usr/bin/env node
/**
 * test-mcps.js
 * Validates all MCP automation files in _platform/mcps/
 *
 * For each file:
 * 1. Loads the module and checks it exports { description, params, execute }
 * 2. Calls execute({ dryRun: true }) with minimal params and validates response shape
 * 3. Reports PASS / FAIL / SKIP (if no dryRun support)
 *
 * Usage:
 *   node _platform/scripts/test-mcps.js
 *   node _platform/scripts/test-mcps.js qualify-lead-with-claude   # test one by name
 */

try { require('dotenv').config({ path: require('path').join(__dirname, '../mcp-server/.env') }); } catch { /* dotenv optional */ }

const fs = require('fs');
const path = require('path');

const MCPS_DIR = path.join(__dirname, '..', 'mcps');
const target = process.argv[2]; // optional: test a single file by name

const results = { pass: [], fail: [], skip: [] };

async function testOne(filePath) {
  const name = path.basename(filePath, '.js');
  let mod;

  try {
    mod = require(filePath);
  } catch (err) {
    results.fail.push({ name, error: `Load error: ${err.message}` });
    return;
  }

  // Structure check
  if (typeof mod.execute !== 'function') {
    results.fail.push({ name, error: 'Missing execute() function' });
    return;
  }
  if (!mod.description) {
    results.fail.push({ name, error: 'Missing description field' });
    return;
  }

  // dryRun check
  const minimalParams = buildMinimalParams(mod.params || {});
  let result;
  try {
    result = await mod.execute({ ...minimalParams, dryRun: true }, {});
  } catch (err) {
    // If error mentions dryRun not supported, mark SKIP
    if (err.message?.includes('dryRun') || err.message?.includes('dry')) {
      results.skip.push({ name, reason: 'No dryRun support — needs adding' });
      return;
    }
    results.fail.push({ name, error: `execute() threw: ${err.message}` });
    return;
  }

  // Response shape check
  if (result === undefined || result === null) {
    results.fail.push({ name, error: 'execute() returned null/undefined' });
    return;
  }

  results.pass.push({ name });
}

function buildMinimalParams(schema) {
  // Build a params object with empty/default values so execute doesn't crash on missing required fields
  const params = { dryRun: true };
  if (!schema.properties) return params;
  for (const [key, def] of Object.entries(schema.properties)) {
    if (key === 'dryRun') continue;
    if (def.type === 'string') params[key] = def.example || def.default || '';
    else if (def.type === 'number') params[key] = def.default || 0;
    else if (def.type === 'boolean') params[key] = def.default || false;
    else if (def.type === 'object') params[key] = {};
    else if (def.type === 'array') params[key] = [];
  }
  return params;
}

async function run() {
  const files = fs.readdirSync(MCPS_DIR)
    .filter(f => f.endsWith('.js') && !f.startsWith('_'))
    .filter(f => !target || f.includes(target))
    .map(f => path.join(MCPS_DIR, f));

  if (files.length === 0) {
    console.log(`No MCP files found${target ? ` matching "${target}"` : ''}`);
    process.exit(0);
  }

  console.log(`\n🧪 Testing ${files.length} MCP automation${files.length > 1 ? 's' : ''}...\n`);

  for (const f of files) {
    await testOne(f);
  }

  // Report
  const w = 40;
  results.pass.forEach(r => console.log(`  ✅ PASS   ${r.name}`));
  results.skip.forEach(r => console.log(`  ⏭  SKIP   ${r.name.padEnd(w)} ${r.reason}`));
  results.fail.forEach(r => console.log(`  ❌ FAIL   ${r.name.padEnd(w)} ${r.error}`));

  console.log(`\n${results.pass.length} passed · ${results.skip.length} skipped · ${results.fail.length} failed\n`);

  if (results.fail.length > 0) process.exit(1);
}

run();
