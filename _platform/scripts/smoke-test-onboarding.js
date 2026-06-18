#!/usr/bin/env node
/**
 * Smoke test for the onboarding runtime.
 *
 * Creates a throwaway test client under clients/__smoketest_onboarding__/,
 * runs each MCP, asserts stage transitions + gate behavior, cleans up.
 *
 * Usage: node _platform/scripts/smoke-test-onboarding.js
 */

const path = require('path');
const fs = require('fs-extra');

const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const TEST_CLIENT = 'smoketest-onboarding';
const TEST_DIR = path.join(PROJECT_ROOT, 'clients', TEST_CLIENT);

function load(name) {
  return require(path.join(
    PROJECT_ROOT,
    'client-delivery-factory',
    'workspaces',
    'onboarding',
    'tools',
    `${name}.js`
  ));
}

const validateMcp = load('validate-onboarding');
const recordMcp = load('record-onboarding-milestone');
const advanceMcp = load('advance-onboarding-stage');
const handoffMcp = load('handoff-onboarding-to-research');
const questionnaireMcp = load('submit-client-questionnaire');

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

function buildFullAnswers() {
  const SCHEMA_PATH = path.join(
    PROJECT_ROOT,
    'client-delivery-factory',
    'workspaces',
    'onboarding',
    'schema',
    'questionnaire-schema.json'
  );
  const schema = fs.readJsonSync(SCHEMA_PATH);
  const answers = {};
  for (const section of schema.sections) {
    for (const q of section.questions) {
      if (q.type === 'multi_select') {
        answers[q.id] = q.options ? [q.options[0]] : ['x'];
      } else if (q.type === 'single_select') {
        answers[q.id] = q.options ? q.options[0] : 'x';
      } else if (q.type === 'email') {
        answers[q.id] = 'smoke@test.local';
      } else if (q.type === 'phone') {
        answers[q.id] = '+15555550100';
      } else {
        answers[q.id] = 'smoke test answer';
      }
    }
  }
  return answers;
}

async function setupProfile() {
  await fs.ensureDir(TEST_DIR);
  await fs.writeJson(path.join(TEST_DIR, 'client-profile.json'), {
    client_name: TEST_CLIENT,
    business_name: 'Smoke Test Builder Co',
    contact_email: 'smoke@test.local',
    industry: 'custom-home-builder',
    status: 'intake_created',
    client_specific_ids: { airtable_base_id: null, airtable_table_name: 'Leads' },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, { spaces: 2 });
}

async function run() {
  console.log('--- onboarding runtime smoke test ---');
  await fs.remove(TEST_DIR);
  await setupProfile();

  // 1. First validate — should initialize the onboarding block, stage=new
  let r = await validateMcp.execute({ client_id: TEST_CLIENT }, ctx);
  assert('initial stage is "new"', r.validation.stage === 'new', r.validation.stage);
  assert('7 intake milestones missing initially', r.validation.missing_for_intake_complete.length === 7);
  assert('cannot hand off initially', r.validation.can_hand_off === false);

  // 2. Record first milestone in progress — stage should move to intake_started
  r = await recordMcp.execute({
    client_id: TEST_CLIENT,
    milestone: 'commercial-lock',
    status: 'in_progress',
  }, ctx);
  assert('stage moved to intake_started', r.to_stage === 'intake_started', r);

  // 3. Complete it — stage should move to intake_in_progress
  r = await recordMcp.execute({
    client_id: TEST_CLIENT,
    milestone: 'commercial-lock',
    status: 'complete',
    artifact_path: `clients/${TEST_CLIENT}/01_admin/sow.pdf`,
  }, ctx);
  assert('stage moved to intake_in_progress', r.to_stage === 'intake_in_progress', r);

  // 4. Mark a milestone blocked — stage should drop to missing_items
  r = await recordMcp.execute({
    client_id: TEST_CLIENT,
    milestone: 'access-asset-inventory',
    status: 'blocked',
    blockers: ['missing analytics access', 'missing DNS login'],
  }, ctx);
  assert('stage moved to missing_items when blocker added', r.to_stage === 'missing_items', r);

  // 5. Handoff should refuse
  r = await handoffMcp.execute({
    client_id: TEST_CLIENT,
    research_scope: 'scope-A',
  }, ctx);
  assert('handoff refused while blocked', r.ok === false && r.action_taken === 'rejected', r);

  // 6. Clear the blocker by marking it in_progress with empty blockers
  r = await recordMcp.execute({
    client_id: TEST_CLIENT,
    milestone: 'access-asset-inventory',
    status: 'in_progress',
    blockers: [],
  }, ctx);
  assert('stage returns to intake_in_progress after blocker cleared', r.to_stage === 'intake_in_progress', r);

  // 6b. Submit questionnaire — first try with missing required fields, expect rejection
  r = await questionnaireMcp.execute({
    client_id: TEST_CLIENT,
    answers: { company_name: 'Smoke Test Builder Co' },
  }, ctx);
  assert('questionnaire rejected with missing required', r.ok === false && r.signal === 'invalid-input', r);

  // 6c. Submit questionnaire with full payload (smoke values)
  const fullAnswers = buildFullAnswers();
  r = await questionnaireMcp.execute({
    client_id: TEST_CLIENT,
    answers: fullAnswers,
    submitted_by: 'smoke-test',
  }, ctx);
  assert('questionnaire saved', r.ok === true && r.action_taken === 'questionnaire_recorded', r);
  const qPath = path.join(TEST_DIR, '02_intake', 'questionnaire.json');
  assert('questionnaire artifact written', await fs.pathExists(qPath));

  // 7. Complete all remaining intake milestones (research-questionnaire already complete via MCP above)
  const intake = [
    'commercial-lock',
    'stakeholder-map',
    'client-profile-foundation',
    'sku-tracks-recorded',
    'access-asset-inventory',
    'automation-rails',
  ];
  for (const m of intake) {
    r = await recordMcp.execute({
      client_id: TEST_CLIENT,
      milestone: m,
      status: 'complete',
      artifact_path: `clients/${TEST_CLIENT}/01_admin/${m}.md`,
    }, ctx);
  }
  assert('stage advanced to ready_for_kickoff when all intake complete', r.to_stage === 'ready_for_kickoff', r);

  // 8. Handoff should STILL refuse (kickoff not done)
  r = await handoffMcp.execute({
    client_id: TEST_CLIENT,
    research_scope: 'scope-B',
  }, ctx);
  assert('handoff refused when kickoff not complete', r.ok === false, r);

  // 9. Complete kickoff — stage should move to handoff_ready
  r = await recordMcp.execute({
    client_id: TEST_CLIENT,
    milestone: 'kickoff-complete',
    status: 'complete',
    artifact_path: `clients/${TEST_CLIENT}/01_admin/kickoff-notes.md`,
  }, ctx);
  assert('stage advanced to handoff_ready after kickoff', r.to_stage === 'handoff_ready', r);

  // 10. Handoff dry-run should preview only
  r = await handoffMcp.execute({
    client_id: TEST_CLIENT,
    research_scope: 'scope-C',
    dryRun: true,
  }, ctx);
  assert('handoff dryRun returns preview', r.action_taken === 'dry_run', r);

  // 11. Real handoff — should land handoff_complete and write artifact
  r = await handoffMcp.execute({
    client_id: TEST_CLIENT,
    research_scope: 'custom-home-builder, SoCal, $5M+',
  }, ctx);
  assert('handoff succeeded', r.ok === true && r.action_taken === 'handoff_complete', r);
  assert('final stage is handoff_complete', r.to_stage === 'handoff_complete', r);

  const artifactPath = path.join(TEST_DIR, '07_delivery', 'onboarding-handoff.json');
  assert('handoff artifact written', await fs.pathExists(artifactPath));

  // 12. Missing research_scope should reject
  r = await handoffMcp.execute({ client_id: TEST_CLIENT, research_scope: '' }, ctx);
  assert('handoff rejects empty research_scope', r.ok === false && r.signal === 'invalid-input', r);

  // 13. Invalid milestone id should reject
  r = await recordMcp.execute({
    client_id: TEST_CLIENT,
    milestone: 'not-a-real-milestone',
    status: 'complete',
  }, ctx);
  assert('invalid milestone rejected', r.ok === false && r.signal === 'invalid-input', r);

  // 14. Advance on already-final stage is no-op
  r = await advanceMcp.execute({ client_id: TEST_CLIENT }, ctx);
  assert('advance is no-op at final stage', r.action_taken === 'no_change', r);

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
