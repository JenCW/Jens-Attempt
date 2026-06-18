#!/usr/bin/env node
/**
 * Smoke test for the research runtime.
 *
 * Creates a throwaway test client under clients/smoketest-research/, runs each
 * research MCP, asserts stage transitions + gate behavior, cleans up.
 *
 * Usage: node _platform/scripts/smoke-test-research.js
 *   (or: npm run verify:research-smoke)
 */

const path = require('path');
const fs = require('fs-extra');

const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const TEST_CLIENT = 'smoketest-research';
const TEST_DIR = path.join(PROJECT_ROOT, 'clients', TEST_CLIENT);

function load(name) {
  return require(path.join(
    PROJECT_ROOT,
    'client-delivery-factory',
    'workspaces',
    'research',
    'tools',
    `${name}.js`
  ));
}

const validateMcp = load('validate-research');
const recordMcp = load('record-research-milestone');
const advanceMcp = load('advance-research-stage');
const handoffMcp = load('handoff-research-to-brand');

const ctx = { PROJECT_ROOT };

let failures = 0;
function assert(label, cond, detail) {
  if (cond) {
    console.log(`  PASS: ${label}`);
  } else {
    failures++;
    console.log(`  FAIL: ${label}`);
    if (detail !== undefined) console.log(`        ${JSON.stringify(detail)}`);
  }
}

async function setupProfile() {
  await fs.ensureDir(TEST_DIR);
  await fs.writeJson(
    path.join(TEST_DIR, 'client-profile.json'),
    {
      client_name: TEST_CLIENT,
      business_name: 'Smoke Test Builder Co',
      contact_email: 'smoke@test.local',
      industry: 'custom-home-builder',
      status: 'research_phase',
      client_specific_ids: { airtable_base_id: null, airtable_table_name: 'Leads' },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    { spaces: 2 }
  );
}

async function run() {
  console.log('--- research runtime smoke test ---');
  await fs.remove(TEST_DIR);
  await setupProfile();

  // 1. First validate — initializes the research block, stage=new
  let r = await validateMcp.execute({ client_id: TEST_CLIENT }, ctx);
  assert('initial stage is "new"', r.validation.stage === 'new', r.validation.stage);
  assert(
    '5 required milestones missing initially',
    r.validation.missing_for_research_complete.length === 5,
    r.validation.missing_for_research_complete
  );
  assert('cannot hand off initially', r.validation.can_hand_off === false);

  // 2. Move first milestone to in_progress — stage -> research_started
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'initiation-bundle',
      status: 'in_progress',
    },
    ctx
  );
  assert('stage moved to research_started', r.to_stage === 'research_started', r);

  // 3. Complete it — stage -> research_in_progress
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'initiation-bundle',
      status: 'complete',
      artifact_path: `clients/${TEST_CLIENT}/research/initiation/research.json`,
    },
    ctx
  );
  assert('stage moved to research_in_progress', r.to_stage === 'research_in_progress', r);

  // 4. Add a blocker — stage drops to missing_items
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'icp-locked',
      status: 'blocked',
      blockers: ['missing builder persona clarity', 'need founder interview'],
    },
    ctx
  );
  assert('stage moved to missing_items when blocker added', r.to_stage === 'missing_items', r);

  // 5. Handoff should refuse
  r = await handoffMcp.execute(
    { client_id: TEST_CLIENT, handoff_scope: 'scope-A' },
    ctx
  );
  assert(
    'handoff refused while blocked',
    r.ok === false && r.action_taken === 'rejected',
    r
  );

  // 6. Clear blocker by moving to in_progress with empty blockers
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'icp-locked',
      status: 'in_progress',
      blockers: [],
    },
    ctx
  );
  assert(
    'stage returns to research_in_progress after blocker cleared',
    r.to_stage === 'research_in_progress',
    r
  );

  // 7. Complete all required milestones (initiation-bundle already complete)
  const required = [
    'icp-locked',
    'target-list-v1',
    'differentiation-synthesis',
    'stakeholder-readout',
  ];
  for (const m of required) {
    r = await recordMcp.execute(
      {
        client_id: TEST_CLIENT,
        milestone: m,
        status: 'complete',
        artifact_path: `clients/${TEST_CLIENT}/research/${m}.json`,
      },
      ctx
    );
  }
  assert(
    'stage advanced to research_complete when all required done',
    r.to_stage === 'research_complete',
    r
  );

  // 8. Handoff dry-run — preview only
  r = await handoffMcp.execute(
    { client_id: TEST_CLIENT, handoff_scope: 'scope-preview', dryRun: true },
    ctx
  );
  assert('handoff dryRun returns preview', r.action_taken === 'dry_run', r);

  // 9. Real handoff — lands handoff_complete + artifact
  r = await handoffMcp.execute(
    {
      client_id: TEST_CLIENT,
      handoff_scope: 'custom-home-builder, SoCal, premium differentiator',
    },
    ctx
  );
  assert(
    'handoff succeeded',
    r.ok === true && r.action_taken === 'handoff_complete',
    r
  );
  assert('final stage is handoff_complete', r.to_stage === 'handoff_complete', r);

  const artifactPath = path.join(TEST_DIR, '07_delivery', 'research-handoff.json');
  assert('handoff artifact written', await fs.pathExists(artifactPath));

  // 10. Empty handoff_scope rejected
  r = await handoffMcp.execute({ client_id: TEST_CLIENT, handoff_scope: '' }, ctx);
  assert(
    'handoff rejects empty handoff_scope',
    r.ok === false && r.signal === 'invalid-input',
    r
  );

  // 11. Invalid milestone rejected
  r = await recordMcp.execute(
    { client_id: TEST_CLIENT, milestone: 'not-a-real-milestone', status: 'complete' },
    ctx
  );
  assert('invalid milestone rejected', r.ok === false && r.signal === 'invalid-input', r);

  // 12. Advance at final stage is a no-op
  r = await advanceMcp.execute({ client_id: TEST_CLIENT }, ctx);
  assert('advance is no-op at final stage', r.action_taken === 'no_change', r);

  // 13. umbrella-rollup is OPTIONAL — final state should still be handoff_complete without it
  r = await validateMcp.execute({ client_id: TEST_CLIENT }, ctx);
  assert(
    'umbrella-rollup optional — handoff complete without it',
    r.validation.stage === 'handoff_complete',
    r.validation
  );

  // Cleanup
  await fs.remove(TEST_DIR);

  console.log('--- done ---');
  if (failures > 0) {
    console.log(`FAIL: ${failures} check(s) failed`);
    process.exit(1);
  } else {
    console.log('PASS: all checks passed');
    process.exit(0);
  }
}

run().catch((err) => {
  console.error('smoke test crashed:', err);
  fs.remove(TEST_DIR).catch(() => {});
  process.exit(2);
});
