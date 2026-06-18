const { readProfile, writeProfile, ensureProfile } = require('./client');

const STAGES = [
  'new',
  'intake_started',
  'intake_in_progress',
  'missing_items',
  'intake_complete',
  'ready_for_kickoff',
  'handoff_ready',
  'handoff_complete',
];

const MILESTONES = [
  'commercial-lock',
  'stakeholder-map',
  'research-questionnaire',
  'client-profile-foundation',
  'sku-tracks-recorded',
  'access-asset-inventory',
  'automation-rails',
  'kickoff-complete',
  'handoff-research',
];

const INTAKE_REQUIRED = [
  'commercial-lock',
  'stakeholder-map',
  'research-questionnaire',
  'client-profile-foundation',
  'sku-tracks-recorded',
  'access-asset-inventory',
  'automation-rails',
];

const MILESTONE_STATUSES = ['pending', 'in_progress', 'complete', 'blocked'];

function blankMilestone() {
  return {
    status: 'pending',
    artifact_path: null,
    completed_at: null,
    blockers: [],
  };
}

function blankOnboarding() {
  const now = new Date().toISOString();
  const milestones = {};
  for (const id of MILESTONES) milestones[id] = blankMilestone();
  return {
    stage: 'new',
    milestones,
    stage_history: [{ stage: 'new', entered_at: now }],
    updated_at: now,
  };
}

function ensureOnboardingBlock(profile) {
  if (!profile.onboarding) {
    profile.onboarding = blankOnboarding();
    return { profile, initialized: true };
  }
  for (const id of MILESTONES) {
    if (!profile.onboarding.milestones[id]) {
      profile.onboarding.milestones[id] = blankMilestone();
    }
  }
  return { profile, initialized: false };
}

function statusOf(onboarding, id) {
  return onboarding.milestones[id]?.status || 'pending';
}

function blockersOf(onboarding, id) {
  return onboarding.milestones[id]?.blockers || [];
}

function computeStage(onboarding) {
  const s = (id) => statusOf(onboarding, id);
  const anyBlocked = MILESTONES.some((id) => s(id) === 'blocked' || blockersOf(onboarding, id).length > 0);
  const intakeComplete = INTAKE_REQUIRED.every((id) => s(id) === 'complete');
  const kickoffComplete = s('kickoff-complete') === 'complete';
  const handoffComplete = s('handoff-research') === 'complete';
  const anyComplete = MILESTONES.some((id) => s(id) === 'complete');
  const anyStarted = MILESTONES.some((id) => s(id) === 'in_progress' || s(id) === 'complete');

  if (handoffComplete) return 'handoff_complete';
  if (kickoffComplete) return 'handoff_ready';
  if (intakeComplete) return 'ready_for_kickoff';
  if (anyBlocked) return 'missing_items';
  if (anyComplete) return 'intake_in_progress';
  if (anyStarted) return 'intake_started';
  return 'new';
}

function listBlockers(onboarding) {
  const out = [];
  for (const id of MILESTONES) {
    const m = onboarding.milestones[id] || {};
    if (m.status === 'blocked' || (m.blockers && m.blockers.length > 0)) {
      out.push({
        milestone: id,
        status: m.status,
        blockers: m.blockers || [],
      });
    }
  }
  return out;
}

function missingForIntakeComplete(onboarding) {
  return INTAKE_REQUIRED.filter((id) => statusOf(onboarding, id) !== 'complete');
}

function missingForHandoff(onboarding) {
  const missing = [];
  for (const id of MILESTONES) {
    if (id === 'handoff-research') continue;
    if (statusOf(onboarding, id) !== 'complete') missing.push(id);
  }
  return missing;
}

function validate(profile) {
  const { profile: ensured } = ensureOnboardingBlock(profile);
  const ob = ensured.onboarding;
  const stage = computeStage(ob);
  const blockers = listBlockers(ob);
  const missing_intake = missingForIntakeComplete(ob);
  const missing_handoff = missingForHandoff(ob);

  return {
    stage,
    recorded_stage: ob.stage,
    stage_changed: stage !== ob.stage,
    blockers,
    missing_for_intake_complete: missing_intake,
    missing_for_handoff: missing_handoff,
    can_advance_to_intake_complete: missing_intake.length === 0 && blockers.length === 0,
    can_hand_off: missing_handoff.length === 0 && blockers.length === 0,
  };
}

function writeStage(onboarding, newStage) {
  if (!STAGES.includes(newStage)) {
    throw new Error(`invalid stage "${newStage}"`);
  }
  if (onboarding.stage === newStage) return onboarding;
  onboarding.stage = newStage;
  onboarding.stage_history.push({ stage: newStage, entered_at: new Date().toISOString() });
  onboarding.updated_at = new Date().toISOString();
  return onboarding;
}

function setMilestone(onboarding, id, { status, artifact_path, blockers } = {}) {
  if (!MILESTONES.includes(id)) {
    throw new Error(`unknown milestone "${id}"`);
  }
  if (status && !MILESTONE_STATUSES.includes(status)) {
    throw new Error(`invalid milestone status "${status}"`);
  }
  const m = onboarding.milestones[id] || blankMilestone();
  if (status) m.status = status;
  if (artifact_path !== undefined) m.artifact_path = artifact_path;
  if (blockers !== undefined) m.blockers = Array.isArray(blockers) ? blockers : [];
  if (status === 'complete') m.completed_at = new Date().toISOString();
  if (status && status !== 'complete') m.completed_at = null;
  onboarding.milestones[id] = m;
  onboarding.updated_at = new Date().toISOString();
  return onboarding;
}

async function loadAndEnsure(PROJECT_ROOT, clientId) {
  const profile = await readProfile(PROJECT_ROOT, clientId);
  if (!profile) {
    throw new Error(`no client-profile.json found for "${clientId}"`);
  }
  ensureOnboardingBlock(profile);
  return profile;
}

async function persist(PROJECT_ROOT, clientId, profile) {
  profile.updated_at = new Date().toISOString();
  return writeProfile(PROJECT_ROOT, clientId, profile);
}

module.exports = {
  STAGES,
  MILESTONES,
  INTAKE_REQUIRED,
  MILESTONE_STATUSES,
  blankOnboarding,
  ensureOnboardingBlock,
  computeStage,
  listBlockers,
  missingForIntakeComplete,
  missingForHandoff,
  validate,
  writeStage,
  setMilestone,
  loadAndEnsure,
  persist,
};
