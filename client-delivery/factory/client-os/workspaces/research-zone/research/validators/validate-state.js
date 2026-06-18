#!/usr/bin/env node
/**
 * Runtime state validator for the research workspace.
 *
 * Checks:
 *   1. Every tool file in ./tools/ can be require()'d.
 *   2. The stage engine (./tools/_lib/research.js) loads.
 *   3. (When a client_id is supplied) clients/{client_id}/client-profile.json
 *      exists and the recorded research.stage matches computeStage().
 *      Open blockers are surfaced for visibility.
 *
 * Usage:
 *   node client-delivery/factory/workspaces/research/validators/validate-state.js             # tools-load check only
 *   node client-delivery/factory/workspaces/research/validators/validate-state.js <client_id> # full state check
 *
 * Exit 0 = PASS, exit 1 = FAIL.
 */

const fs = require('fs');
const path = require('path');

const WORKSPACE_DIR = path.resolve(__dirname, '..');
const PROJECT_ROOT = path.resolve(WORKSPACE_DIR, '..', '..', '..');

// Make MCP-vendored modules (fs-extra etc.) resolvable without requiring the
// caller to set NODE_PATH. Research tools resolve deps via the shared client
// lib from _platform/mcp-server/node_modules/.
const MCP_NODE_MODULES = path.join(PROJECT_ROOT, '4-automate', 'mcp-server', 'node_modules');
if (fs.existsSync(MCP_NODE_MODULES)) {
  process.env.NODE_PATH = process.env.NODE_PATH
    ? `${MCP_NODE_MODULES}:${process.env.NODE_PATH}`
    : MCP_NODE_MODULES;
  require('module').Module._initPaths();
}

function readProfile(clientId) {
  const p = path.join(PROJECT_ROOT, 'clients', clientId, 'client-profile.json');
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function main() {
  const clientId = process.argv[2];
  const passes = [];
  const failures = [];

  // 1. Every tool file loads
  const toolsDir = path.join(WORKSPACE_DIR, 'tools');
  const toolFiles = fs
    .readdirSync(toolsDir)
    .filter((f) => f.endsWith('.js'))
    .sort();
  for (const f of toolFiles) {
    try {
      require(path.join(toolsDir, f));
      passes.push(`tool loads: ${f}`);
    } catch (err) {
      failures.push(`tool FAILS to load: ${f} — ${err.message}`);
    }
  }

  // 2. Stage engine loads
  let engine = null;
  try {
    engine = require(path.join(toolsDir, '_lib', 'research.js'));
    passes.push('stage engine loads: _lib/research.js');
  } catch (err) {
    failures.push(`stage engine FAILS to load: ${err.message}`);
  }

  // 3. State consistency (only when a client_id is supplied)
  if (clientId && engine) {
    const profile = readProfile(clientId);
    if (!profile) {
      failures.push(`no client-profile.json for "${clientId}"`);
    } else {
      const { profile: ensured } = engine.ensureResearchBlock(profile);
      const r = ensured.research;
      const computed = engine.computeStage(r);
      const recorded = r.stage;
      if (computed === recorded) {
        passes.push(`stage consistent for ${clientId}: ${recorded}`);
      } else {
        failures.push(
          `stage MISMATCH for ${clientId}: recorded="${recorded}" vs computed="${computed}"`
        );
      }

      const blockers = engine.listBlockers(r);
      if (blockers.length === 0) {
        passes.push(`no open blockers for ${clientId}`);
      } else {
        passes.push(
          `open blockers for ${clientId}: ${blockers.map((b) => b.milestone).join(', ')}`
        );
      }
    }
  } else if (!clientId) {
    passes.push('no client_id supplied — skipped state consistency check');
  }

  const total = passes.length + failures.length;
  if (failures.length === 0) {
    console.log(`PASS: research state — ${total}/${total} checks`);
    passes.forEach((p) => console.log(`  PASS: ${p}`));
    process.exit(0);
  } else {
    console.error(`FAIL: research state — ${failures.length} of ${total} checks failed`);
    passes.forEach((p) => console.log(`  PASS: ${p}`));
    failures.forEach((f) => console.error(`  FAIL: ${f}`));
    process.exit(1);
  }
}

main();
