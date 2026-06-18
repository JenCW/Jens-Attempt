const fs = require('fs');
const path = require('path');
const { readProfile, writeProfile, getClientDir } = require('./client');

// Required Brand OS inputs. asset-plan-approved cannot be marked complete
// unless every required file is present under clients/{id}/brand/.
// Extension is wildcard — any extension matching "<name>.*" counts.
const REQUIRED_BRAND_INPUTS = [
  'strategy-approved',
  'color-system',
  'typography',
  'voice-personality',
  'imagery-direction',
  'logo-delivered',
  'guidelines-v1',
  'sign-off',
];

// Optional Brand OS inputs — reported if present but never block.
const OPTIONAL_BRAND_INPUTS = ['asset-package'];

function findBrandArtifact(PROJECT_ROOT, clientId, name) {
  const brandDir = path.join(getClientDir(PROJECT_ROOT, clientId), 'brand');
  if (!fs.existsSync(brandDir)) return null;
  let files;
  try {
    files = fs.readdirSync(brandDir);
  } catch (err) {
    return null;
  }
  const prefix = `${name}.`;
  const match = files.find((f) => f.startsWith(prefix));
  if (!match) return null;
  return path.posix.join('clients', clientId, 'brand', match);
}

function checkBrandInputs(PROJECT_ROOT, clientId) {
  const present = [];
  const missing = [];
  const optional_present = [];
  const optional_missing = [];
  for (const name of REQUIRED_BRAND_INPUTS) {
    const found = findBrandArtifact(PROJECT_ROOT, clientId, name);
    if (found) present.push({ name, path: found });
    else missing.push(name);
  }
  for (const name of OPTIONAL_BRAND_INPUTS) {
    const found = findBrandArtifact(PROJECT_ROOT, clientId, name);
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
  'assets_selected',
  'generating',
  'reviewing',
  'direction_locked',
  'validating',
  'complete',
  'handoff_complete',
];

const MILESTONES = [
  'asset-plan-approved',
  'variant-batch-generated',
  'creative-review-loop',
  'direction-locked',
  'revisions-complete',
  'final-assets-exported',
];

// All six milestones are required for handoff.
const REQUIRED = [
  'asset-plan-approved',
  'variant-batch-generated',
  'creative-review-loop',
  'direction-locked',
  'revisions-complete',
  'final-assets-exported',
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

function blankDesignProduction() {
  const now = new Date().toISOString();
  const milestones = {};
  for (const id of MILESTONES) milestones[id] = blankMilestone();
  return {
    stage: 'new',
    milestones,
    stage_history: [{ stage: 'new', entered_at: now }],
    handoff_complete_at: null,
    updated_at: now,
  };
}

function ensureDesignProductionBlock(profile) {
  if (!profile.design_production) {
    profile.design_production = blankDesignProduction();
    return { profile, initialized: true };
  }
  for (const id of MILESTONES) {
    if (!profile.design_production.milestones[id]) {
      profile.design_production.milestones[id] = blankMilestone();
    }
  }
  if (profile.design_production.handoff_complete_at === undefined) {
    profile.design_production.handoff_complete_at = null;
  }
  return { profile, initialized: false };
}

function statusOf(dp, id) {
  return dp.milestones[id]?.status || 'pending';
}

function blockersOf(dp, id) {
  return dp.milestones[id]?.blockers || [];
}

function hasStarted(status) {
  // A milestone has "started" if it's actively running, paused on a blocker,
  // or already finished. Blocked means "in this stage but waiting" — not a
  // step back to the prior stage.
  return status === 'in_progress' || status === 'complete' || status === 'blocked';
}

function computeStage(dp) {
  // handoff_complete is sticky — set only by the handoff MCP.
  if (dp.handoff_complete_at) return 'handoff_complete';

  const s = (id) => statusOf(dp, id);
  const requiredComplete = REQUIRED.every((id) => s(id) === 'complete');
  if (requiredComplete) return 'complete';

  // Sequential progression — later milestones' activity outranks earlier stages.
  // A `blocked` status stays in the current stage (blocker gates handoff, not stage).
  //
  // Note: direction-locked requires explicit human selection. The stage engine
  // NEVER auto-advances the milestone itself — it only reflects what's already
  // been recorded. creative-review-loop may cycle in_progress ↔ blocked
  // indefinitely; the stage stays "reviewing" throughout.
  if (hasStarted(s('revisions-complete'))) return 'validating';
  if (s('direction-locked') === 'complete') return 'direction_locked';
  if (hasStarted(s('creative-review-loop'))) return 'reviewing';
  if (hasStarted(s('variant-batch-generated'))) return 'generating';
  if (s('asset-plan-approved') === 'complete') return 'assets_selected';
  return 'new';
}

function listBlockers(dp) {
  const out = [];
  for (const id of MILESTONES) {
    const m = dp.milestones[id] || {};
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

function missingForComplete(dp) {
  return REQUIRED.filter((id) => statusOf(dp, id) !== 'complete');
}

function missingForHandoff(dp) {
  // Same as missingForComplete — handoff is gated by REQUIRED.
  return missingForComplete(dp);
}

function validate(profile) {
  const { profile: ensured } = ensureDesignProductionBlock(profile);
  const dp = ensured.design_production;
  const stage = computeStage(dp);
  const blockers = listBlockers(dp);
  const missing_required = missingForComplete(dp);
  const missing_handoff = missingForHandoff(dp);

  return {
    stage,
    recorded_stage: dp.stage,
    stage_changed: stage !== dp.stage,
    blockers,
    missing_for_complete: missing_required,
    missing_for_handoff: missing_handoff,
    can_advance_to_complete:
      missing_required.length === 0 && blockers.length === 0,
    can_hand_off: missing_handoff.length === 0 && blockers.length === 0,
    handoff_complete_at: dp.handoff_complete_at || null,
  };
}

function writeStage(dp, newStage) {
  if (!STAGES.includes(newStage)) {
    throw new Error(`invalid stage "${newStage}"`);
  }
  if (dp.stage === newStage) return dp;
  dp.stage = newStage;
  dp.stage_history.push({ stage: newStage, entered_at: new Date().toISOString() });
  dp.updated_at = new Date().toISOString();
  return dp;
}

function setMilestone(dp, id, { status, artifact_path, blockers } = {}) {
  if (!MILESTONES.includes(id)) {
    throw new Error(`unknown milestone "${id}"`);
  }
  if (status && !MILESTONE_STATUSES.includes(status)) {
    throw new Error(`invalid milestone status "${status}"`);
  }
  const m = dp.milestones[id] || blankMilestone();
  if (status) m.status = status;
  if (artifact_path !== undefined) m.artifact_path = artifact_path;
  if (blockers !== undefined) m.blockers = Array.isArray(blockers) ? blockers : [];
  if (status === 'complete') m.completed_at = new Date().toISOString();
  if (status && status !== 'complete') m.completed_at = null;
  dp.milestones[id] = m;
  dp.updated_at = new Date().toISOString();
  return dp;
}

function markHandoffComplete(dp) {
  const now = new Date().toISOString();
  dp.handoff_complete_at = now;
  dp.updated_at = now;
  return dp;
}

async function loadAndEnsure(PROJECT_ROOT, clientId) {
  const profile = await readProfile(PROJECT_ROOT, clientId);
  if (!profile) {
    throw new Error(`no client-profile.json found for "${clientId}"`);
  }
  ensureDesignProductionBlock(profile);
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
  MILESTONE_STATUSES,
  REQUIRED_BRAND_INPUTS,
  OPTIONAL_BRAND_INPUTS,
  checkBrandInputs,
  findBrandArtifact,
  blankDesignProduction,
  ensureDesignProductionBlock,
  computeStage,
  listBlockers,
  missingForComplete,
  missingForHandoff,
  validate,
  writeStage,
  setMilestone,
  markHandoffComplete,
  loadAndEnsure,
  persist,
};
