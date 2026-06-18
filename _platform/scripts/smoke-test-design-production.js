#!/usr/bin/env node
/**
 * Smoke test for the design-production runtime.
 *
 * Creates a throwaway test client under clients/smoketest-design-production/,
 * runs each design-production MCP, asserts the full 6-milestone flow
 * (asset-plan → variant batch → review loop → direction lock → revisions →
 * export) plus the Brand OS input gate and drift detection, then cleans up.
 *
 * Usage: node _platform/scripts/smoke-test-design-production.js
 *   (or: npm run verify:design-production-smoke)
 */

const path = require('path');
const fs = require('fs-extra');

const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const TEST_CLIENT = 'smoketest-design-production';
const TEST_DIR = path.join(PROJECT_ROOT, 'clients', TEST_CLIENT);

function load(name) {
  return require(path.join(
    PROJECT_ROOT,
    'client-delivery-factory',
    'workspaces',
    'design-production',
    'tools',
    `${name}.js`
  ));
}

const validateMcp = load('validate-design-production');
const recordMcp = load('record-design-production-milestone');
const advanceMcp = load('advance-design-production-stage');
const handoffMcp = load('handoff-design-production-to-delivery');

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
      status: 'design_production_phase',
      client_specific_ids: { airtable_base_id: null, airtable_table_name: 'Leads' },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    { spaces: 2 }
  );
}

// Seed the 8 required Brand OS input files (asset-package intentionally
// omitted — it is optional).
async function seedBrandInputs() {
  const brandDir = path.join(TEST_DIR, 'brand');
  await fs.ensureDir(brandDir);
  const required = [
    'strategy-approved',
    'color-system',
    'typography',
    'voice-personality',
    'imagery-direction',
    'logo-delivered',
    'guidelines-v1',
    'sign-off',
  ];
  for (const name of required) {
    await fs.writeJson(
      path.join(brandDir, `${name}.json`),
      { placeholder: true, name },
      { spaces: 2 }
    );
  }
}

async function run() {
  console.log('--- design-production runtime smoke test ---');
  await fs.remove(TEST_DIR);
  await setupProfile();

  // 1. First validate — initializes the block, stage=new, 6 missing, brand inputs missing
  let r = await validateMcp.execute({ client_id: TEST_CLIENT }, ctx);
  assert('initial stage is "new"', r.validation.stage === 'new', r.validation.stage);
  assert(
    '6 required milestones missing initially',
    r.validation.missing_for_complete.length === 6,
    r.validation.missing_for_complete
  );
  assert('cannot hand off initially', r.validation.can_hand_off === false);
  assert(
    'initial validate reports 8 Brand OS inputs missing',
    r.brand_inputs && r.brand_inputs.missing.length === 8,
    r.brand_inputs
  );
  assert(
    'initial signal is awaiting-brand-inputs',
    r.signal === 'awaiting-brand-inputs',
    r.signal
  );

  // 2. Try to complete asset-plan-approved WITHOUT brand inputs — must reject
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'asset-plan-approved',
      status: 'complete',
      artifact_path: `clients/${TEST_CLIENT}/design-production/asset-plan.json`,
    },
    ctx
  );
  assert(
    'asset-plan-approved rejected when Brand OS inputs missing',
    r.ok === false && r.signal === 'gate-refused',
    r
  );
  assert(
    'rejection lists all 8 missing inputs',
    r.brand_inputs && r.brand_inputs.missing.length === 8,
    r.brand_inputs
  );

  // 3. Seed brand inputs
  await seedBrandInputs();

  // 4. Complete asset-plan-approved — stage -> assets_selected
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'asset-plan-approved',
      status: 'complete',
      artifact_path: `clients/${TEST_CLIENT}/design-production/asset-plan.json`,
    },
    ctx
  );
  assert('stage moved to assets_selected', r.to_stage === 'assets_selected', r);

  // 5. Variant batch in_progress — stage -> generating
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'variant-batch-generated',
      status: 'in_progress',
    },
    ctx
  );
  assert('stage moved to generating', r.to_stage === 'generating', r);

  // 6. Variant batch complete — stage stays generating (review loop not started yet)
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'variant-batch-generated',
      status: 'complete',
      artifact_path: `clients/${TEST_CLIENT}/design-production/variant-batch-manifest.json`,
    },
    ctx
  );
  assert('stage stays generating after variant batch complete', r.to_stage === 'generating', r);

  // 7. Start the review loop — stage -> reviewing
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'creative-review-loop',
      status: 'in_progress',
    },
    ctx
  );
  assert('stage moved to reviewing on loop in_progress', r.to_stage === 'reviewing', r);

  // 8. Review loop cycles to blocked (awaiting new variants) — stage still reviewing
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'creative-review-loop',
      status: 'blocked',
      blockers: ['need 2 more layout options for homepage card'],
    },
    ctx
  );
  assert(
    'review loop can block without leaving reviewing stage',
    r.to_stage === 'reviewing',
    r
  );

  // 9. Review loop resumes — stage still reviewing
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'creative-review-loop',
      status: 'in_progress',
      blockers: [],
    },
    ctx
  );
  assert('review loop can resume — stage still reviewing', r.to_stage === 'reviewing', r);

  // 10. Close the review loop — stage stays reviewing (direction not yet locked)
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'creative-review-loop',
      status: 'complete',
      artifact_path: `clients/${TEST_CLIENT}/design-production/review-loop-log.json`,
    },
    ctx
  );
  assert(
    'stage stays reviewing until direction is explicitly locked',
    r.to_stage === 'reviewing',
    r
  );

  // 11. Handoff attempt — must reject (direction-locked + revisions + export missing)
  r = await handoffMcp.execute(
    { client_id: TEST_CLIENT, handoff_scope: 'scope-early' },
    ctx
  );
  assert(
    'handoff rejects before direction lock',
    r.ok === false && r.action_taken === 'rejected',
    r
  );

  // 12. Human gate: direction-locked=complete — stage -> direction_locked
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'direction-locked',
      status: 'complete',
      artifact_path: `clients/${TEST_CLIENT}/design-production/direction-locked.json`,
    },
    ctx
  );
  assert('stage moved to direction_locked', r.to_stage === 'direction_locked', r);

  // 13. Revisions in_progress — stage -> validating
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'revisions-complete',
      status: 'in_progress',
    },
    ctx
  );
  assert('stage moved to validating', r.to_stage === 'validating', r);

  // 14. Add a blocker on revisions — handoff must refuse
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'revisions-complete',
      status: 'blocked',
      blockers: ['logo spacing mismatch on mockup 3'],
    },
    ctx
  );
  assert(
    'handoff refused while revisions blocked',
    r.validation.can_hand_off === false && r.validation.blockers.length > 0,
    r.validation
  );

  // 15. Clear blocker, complete revisions — stage stays validating
  await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'revisions-complete',
      status: 'in_progress',
      blockers: [],
    },
    ctx
  );
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'revisions-complete',
      status: 'complete',
      artifact_path: `clients/${TEST_CLIENT}/design-production/revisions-log.json`,
    },
    ctx
  );
  assert('stage stays validating after revisions complete', r.to_stage === 'validating', r);

  // 16. Complete final export — stage -> complete
  r = await recordMcp.execute(
    {
      client_id: TEST_CLIENT,
      milestone: 'final-assets-exported',
      status: 'complete',
      artifact_path: `clients/${TEST_CLIENT}/design-production/export-manifest.json`,
    },
    ctx
  );
  assert('stage advanced to complete when all required done', r.to_stage === 'complete', r);

  // 17. Handoff dry-run — preview only
  r = await handoffMcp.execute(
    { client_id: TEST_CLIENT, handoff_scope: 'scope-preview', dryRun: true },
    ctx
  );
  assert('handoff dryRun returns preview', r.action_taken === 'dry_run', r);

  // 18. Real handoff — lands handoff_complete + artifact
  r = await handoffMcp.execute(
    {
      client_id: TEST_CLIENT,
      handoff_scope: 'one-pager + 6 social cards + pitch deck v1',
    },
    ctx
  );
  assert(
    'handoff succeeded',
    r.ok === true && r.action_taken === 'handoff_complete',
    r
  );
  assert('final stage is handoff_complete', r.to_stage === 'handoff_complete', r);

  const artifactPath = path.join(
    TEST_DIR,
    '07_delivery',
    'design-production-handoff.json'
  );
  assert('handoff artifact written', await fs.pathExists(artifactPath));

  // 19. Empty handoff_scope rejected
  r = await handoffMcp.execute({ client_id: TEST_CLIENT, handoff_scope: '' }, ctx);
  assert(
    'handoff rejects empty handoff_scope',
    r.ok === false && r.signal === 'invalid-input',
    r
  );

  // 20. Invalid milestone rejected
  r = await recordMcp.execute(
    { client_id: TEST_CLIENT, milestone: 'not-a-real-milestone', status: 'complete' },
    ctx
  );
  assert('invalid milestone rejected', r.ok === false && r.signal === 'invalid-input', r);

  // 21. Invalid status rejected
  r = await recordMcp.execute(
    { client_id: TEST_CLIENT, milestone: 'variant-batch-generated', status: 'bogus' },
    ctx
  );
  assert('invalid status rejected', r.ok === false && r.signal === 'invalid-input', r);

  // 22. Advance at final stage is a no-op
  r = await advanceMcp.execute({ client_id: TEST_CLIENT }, ctx);
  assert('advance is no-op at final stage', r.action_taken === 'no_change', r);

  // 23. Final validate confirms sticky handoff_complete
  r = await validateMcp.execute({ client_id: TEST_CLIENT }, ctx);
  assert(
    'final validation shows handoff_complete',
    r.validation.stage === 'handoff_complete',
    r.validation
  );

  // 24. Drift detection — remove a brand file, confirm validate flags it
  await fs.remove(path.join(TEST_DIR, 'brand', 'color-system.json'));
  r = await validateMcp.execute({ client_id: TEST_CLIENT }, ctx);
  assert(
    'validate detects brand-input drift after file deletion',
    r.signal === 'gate-failed' && r.severity === 'error',
    r
  );
  assert(
    'drift signal reports missing input',
    r.brand_inputs && r.brand_inputs.missing.includes('color-system'),
    r.brand_inputs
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
