const fs = require('fs');
const path = require('path');
const { readProfile, writeProfile, getClientDir } = require('./client');

// Required intake topics. strategy-synthesis cannot run until all 11 are
// populated in clients/{id}/brand/intake.json.
const REQUIRED_INTAKE_TOPICS = [
  'business_facts',
  'ideal_client',
  'project_type',
  'price_point',
  'geography',
  'reputation',
  'proof_points',
  'founder_story',
  'aesthetic_preferences',
  'competitors',
  'red_flags',
];

// Required Research inputs. strategy-synthesis cannot run without these.
// Extension is wildcard — "<name>.*" matches any extension.
const REQUIRED_RESEARCH_INPUTS = [
  'icp-locked',
  'differentiation-synthesis',
  'target-list-v1',
];

// 8 required Design Production inputs. sign-off cannot be marked complete
// unless every required artifact exists under clients/{id}/brand/.
const REQUIRED_BRAND_ARTIFACTS = [
  'strategy-approved',
  'color-system',
  'typography',
  'voice-personality',
  'imagery-direction',
  'logo-delivered',
  'guidelines-v1',
  'sign-off',
];

const OPTIONAL_BRAND_ARTIFACTS = ['asset-package'];

function findArtifact(PROJECT_ROOT, clientId, subdir, name) {
  const dir = path.join(getClientDir(PROJECT_ROOT, clientId), subdir);
  if (!fs.existsSync(dir)) return null;
  let files;
  try {
    files = fs.readdirSync(dir);
  } catch {
    return null;
  }
  const prefix = `${name}.`;
  const match = files.find((f) => f.startsWith(prefix));
  if (!match) return null;
  return path.posix.join('clients', clientId, subdir, match);
}

function checkResearchInputs(PROJECT_ROOT, clientId) {
  const present = [];
  const missing = [];
  for (const name of REQUIRED_RESEARCH_INPUTS) {
    const found = findArtifact(PROJECT_ROOT, clientId, 'research', name);
    if (found) present.push({ name, path: found });
    else missing.push(name);
  }
  return { all_required_present: missing.length === 0, present, missing };
}

function checkIntake(PROJECT_ROOT, clientId) {
  const intakePath = path.join(
    getClientDir(PROJECT_ROOT, clientId),
    'brand',
    'intake.json'
  );
  if (!fs.existsSync(intakePath)) {
    return {
      all_required_present: false,
      present: [],
      missing: [...REQUIRED_INTAKE_TOPICS],
    };
  }
  let data;
  try {
    data = JSON.parse(fs.readFileSync(intakePath, 'utf8'));
  } catch {
    return {
      all_required_present: false,
      present: [],
      missing: [...REQUIRED_INTAKE_TOPICS],
      parse_error: true,
    };
  }
  const topics = data.topics || {};
  const present = [];
  const missing = [];
  for (const t of REQUIRED_INTAKE_TOPICS) {
    const v = topics[t];
    if (v && typeof v === 'string' && v.trim().length > 0) present.push(t);
    else if (v && typeof v === 'object' && Object.keys(v).length > 0) present.push(t);
    else missing.push(t);
  }
  return {
    all_required_present: missing.length === 0,
    present,
    missing,
    source: data.source || 'unknown',
  };
}

function checkBrandArtifacts(PROJECT_ROOT, clientId) {
  const present = [];
  const missing = [];
  const optional_present = [];
  const optional_missing = [];
  for (const name of REQUIRED_BRAND_ARTIFACTS) {
    const found = findArtifact(PROJECT_ROOT, clientId, 'brand', name);
    if (found) present.push({ name, path: found });
    else missing.push(name);
  }
  for (const name of OPTIONAL_BRAND_ARTIFACTS) {
    const found = findArtifact(PROJECT_ROOT, clientId, 'brand', name);
    if (found) optional_present.push({ name, path: found });
    else optional_missing.push(name);
  }
  return {
    all_required_present: missing.length === 0,
    present,
    missing,
    optional_present,
    optional_missing,
  };
}

const STAGES = [
  'new',
  'intake_open',
  'strategy_draft',
  'strategy_approved',
  'directions_generated',
  'jen_reviewing',
  'client_presenting',
  'direction_locked',
  'artifacts_deriving',
  'quality_gated',
  'signed_off',
  'handoff_complete',
];

const MILESTONES = [
  'intake',
  'strategy-synthesized',
  'strategy-approved',
  'positioning-snapshot',
  'directions-generated',
  'jen-review',
  'client-presentation',
  'direction-locked',
  'voice-personality',
  'color-system',
  'typography',
  'imagery-direction',
  'logo-delivered',
  'guidelines-v1',
  'quality-gate-passed',
  'sign-off',
  'asset-package',
  'handoff-to-design-production',
];

// All milestones required for handoff EXCEPT asset-package (optional).
const REQUIRED = MILESTONES.filter((m) => m !== 'asset-package');

// The three human gates.
const HUMAN_GATES = ['strategy-approved', 'direction-locked', 'sign-off'];

const MILESTONE_STATUSES = ['pending', 'in_progress', 'complete', 'blocked'];

function blankMilestone() {
  return {
    status: 'pending',
    artifact_path: null,
    completed_at: null,
    blockers: [],
  };
}

function blankBrandOS() {
  const now = new Date().toISOString();
  const milestones = {};
  for (const id of MILESTONES) milestones[id] = blankMilestone();
  return {
    stage: 'new',
    milestones,
    stage_history: [{ stage: 'new', entered_at: now }],
    regeneration_rounds: 0,
    direction_locked_id: null,
    handoff_complete_at: null,
    updated_at: now,
  };
}

function ensureBrandOSBlock(profile) {
  if (!profile.brand_os) {
    profile.brand_os = blankBrandOS();
    return { profile, initialized: true };
  }
  for (const id of MILESTONES) {
    if (!profile.brand_os.milestones[id]) {
      profile.brand_os.milestones[id] = blankMilestone();
    }
  }
  if (profile.brand_os.regeneration_rounds === undefined) {
    profile.brand_os.regeneration_rounds = 0;
  }
  if (profile.brand_os.direction_locked_id === undefined) {
    profile.brand_os.direction_locked_id = null;
  }
  if (profile.brand_os.handoff_complete_at === undefined) {
    profile.brand_os.handoff_complete_at = null;
  }
  return { profile, initialized: false };
}

function statusOf(bo, id) {
  return bo.milestones[id]?.status || 'pending';
}

function hasStarted(status) {
  return status === 'in_progress' || status === 'complete' || status === 'blocked';
}

function computeStage(bo) {
  if (bo.handoff_complete_at) return 'handoff_complete';

  const s = (id) => statusOf(bo, id);
  const allRequiredComplete = REQUIRED.every((id) => s(id) === 'complete');
  if (allRequiredComplete && s('handoff-to-design-production') === 'complete') {
    return 'handoff_complete';
  }

  if (s('sign-off') === 'complete') return 'signed_off';
  if (s('quality-gate-passed') === 'complete') return 'quality_gated';
  if (
    hasStarted(s('voice-personality')) ||
    hasStarted(s('color-system')) ||
    hasStarted(s('typography')) ||
    hasStarted(s('imagery-direction')) ||
    hasStarted(s('logo-delivered')) ||
    hasStarted(s('guidelines-v1'))
  ) {
    return 'artifacts_deriving';
  }
  if (s('direction-locked') === 'complete') return 'direction_locked';
  if (hasStarted(s('client-presentation'))) return 'client_presenting';
  if (hasStarted(s('jen-review')) || hasStarted(s('directions-generated'))) {
    // jen_reviewing is sticky across regeneration rounds
    if (s('directions-generated') === 'complete') return 'jen_reviewing';
    return 'directions_generated';
  }
  if (s('strategy-approved') === 'complete') return 'strategy_approved';
  if (hasStarted(s('strategy-synthesized'))) return 'strategy_draft';
  if (hasStarted(s('intake'))) return 'intake_open';
  return 'new';
}

function listBlockers(bo) {
  const out = [];
  for (const id of MILESTONES) {
    const m = bo.milestones[id] || {};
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

function missingForComplete(bo) {
  return REQUIRED.filter((id) => statusOf(bo, id) !== 'complete');
}

function validate(profile) {
  const { profile: ensured } = ensureBrandOSBlock(profile);
  const bo = ensured.brand_os;
  const stage = computeStage(bo);
  const blockers = listBlockers(bo);
  const missing_required = missingForComplete(bo);

  return {
    stage,
    recorded_stage: bo.stage,
    stage_changed: stage !== bo.stage,
    blockers,
    missing_for_complete: missing_required,
    regeneration_rounds: bo.regeneration_rounds || 0,
    regeneration_cap_reached: (bo.regeneration_rounds || 0) >= 2,
    direction_locked_id: bo.direction_locked_id || null,
    can_hand_off: missing_required.length === 0 && blockers.length === 0,
    handoff_complete_at: bo.handoff_complete_at || null,
  };
}

function writeStage(bo, newStage) {
  if (!STAGES.includes(newStage)) {
    throw new Error(`invalid stage "${newStage}"`);
  }
  if (bo.stage === newStage) return bo;
  bo.stage = newStage;
  bo.stage_history.push({ stage: newStage, entered_at: new Date().toISOString() });
  bo.updated_at = new Date().toISOString();
  return bo;
}

function setMilestone(bo, id, { status, artifact_path, blockers } = {}) {
  if (!MILESTONES.includes(id)) {
    throw new Error(`unknown milestone "${id}"`);
  }
  if (status && !MILESTONE_STATUSES.includes(status)) {
    throw new Error(`invalid milestone status "${status}"`);
  }
  const m = bo.milestones[id] || blankMilestone();
  if (status) m.status = status;
  if (artifact_path !== undefined) m.artifact_path = artifact_path;
  if (blockers !== undefined) m.blockers = Array.isArray(blockers) ? blockers : [];
  if (status === 'complete') m.completed_at = new Date().toISOString();
  if (status && status !== 'complete') m.completed_at = null;
  bo.milestones[id] = m;
  bo.updated_at = new Date().toISOString();
  return bo;
}

function incrementRegenerationRound(bo) {
  bo.regeneration_rounds = (bo.regeneration_rounds || 0) + 1;
  bo.updated_at = new Date().toISOString();
  return bo;
}

function setDirectionLocked(bo, directionId) {
  bo.direction_locked_id = directionId;
  bo.updated_at = new Date().toISOString();
  return bo;
}

function markHandoffComplete(bo) {
  const now = new Date().toISOString();
  bo.handoff_complete_at = now;
  bo.updated_at = now;
  return bo;
}

async function loadAndEnsure(PROJECT_ROOT, clientId) {
  const profile = await readProfile(PROJECT_ROOT, clientId);
  if (!profile) {
    throw new Error(`no client-profile.json found for "${clientId}"`);
  }
  ensureBrandOSBlock(profile);
  return profile;
}

async function persist(PROJECT_ROOT, clientId, profile) {
  profile.updated_at = new Date().toISOString();
  return writeProfile(PROJECT_ROOT, clientId, profile);
}

module.exports = {
  STAGES,
  MILESTONES,
  REQUIRED,
  HUMAN_GATES,
  MILESTONE_STATUSES,
  REQUIRED_INTAKE_TOPICS,
  REQUIRED_RESEARCH_INPUTS,
  REQUIRED_BRAND_ARTIFACTS,
  OPTIONAL_BRAND_ARTIFACTS,
  findArtifact,
  checkIntake,
  checkResearchInputs,
  checkBrandArtifacts,
  blankBrandOS,
  ensureBrandOSBlock,
  computeStage,
  listBlockers,
  missingForComplete,
  validate,
  writeStage,
  setMilestone,
  incrementRegenerationRound,
  setDirectionLocked,
  markHandoffComplete,
  loadAndEnsure,
  persist,
};
