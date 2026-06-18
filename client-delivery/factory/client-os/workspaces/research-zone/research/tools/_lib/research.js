const { readProfile, writeProfile } = require('./client');

const STAGES = [
  'new',
  'research_started',
  'research_in_progress',
  'missing_items',
  'research_complete',
  'handoff_complete',
];

const MILESTONES = [
  'differentiation-synthesis',
  'icp-locked',
  'initiation-bundle',
  'stakeholder-readout',
  'target-list-v1',
  'umbrella-rollup',
];

// Required for handoff. umbrella-rollup is optional per the manifest
// (`hardening: stub`, labeled "Optional umbrella research.json rollup").
const REQUIRED = [
  'differentiation-synthesis',
  'icp-locked',
  'initiation-bundle',
  'stakeholder-readout',
  'target-list-v1',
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

function blankResearch() {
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

function ensureResearchBlock(profile) {
  if (!profile.research) {
    profile.research = blankResearch();
    return { profile, initialized: true };
  }
  for (const id of MILESTONES) {
    if (!profile.research.milestones[id]) {
      profile.research.milestones[id] = blankMilestone();
    }
  }
  if (profile.research.handoff_complete_at === undefined) {
    profile.research.handoff_complete_at = null;
  }
  return { profile, initialized: false };
}

function statusOf(research, id) {
  return research.milestones[id]?.status || 'pending';
}

function blockersOf(research, id) {
  return research.milestones[id]?.blockers || [];
}

function computeStage(research) {
  const s = (id) => statusOf(research, id);
  const anyBlocked = MILESTONES.some(
    (id) => s(id) === 'blocked' || blockersOf(research, id).length > 0
  );
  const requiredComplete = REQUIRED.every((id) => s(id) === 'complete');
  const anyComplete = MILESTONES.some((id) => s(id) === 'complete');
  const anyStarted = MILESTONES.some(
    (id) => s(id) === 'in_progress' || s(id) === 'complete'
  );

  // handoff_complete is sticky — set only by the handoff MCP, preserved here.
  if (research.handoff_complete_at) return 'handoff_complete';
  if (requiredComplete) return 'research_complete';
  if (anyBlocked) return 'missing_items';
  if (anyComplete) return 'research_in_progress';
  if (anyStarted) return 'research_started';
  return 'new';
}

function listBlockers(research) {
  const out = [];
  for (const id of MILESTONES) {
    const m = research.milestones[id] || {};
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

function missingForResearchComplete(research) {
  return REQUIRED.filter((id) => statusOf(research, id) !== 'complete');
}

function missingForHandoff(research) {
  // Same as missingForResearchComplete — handoff is gated by REQUIRED.
  return missingForResearchComplete(research);
}

function validate(profile) {
  const { profile: ensured } = ensureResearchBlock(profile);
  const r = ensured.research;
  const stage = computeStage(r);
  const blockers = listBlockers(r);
  const missing_required = missingForResearchComplete(r);
  const missing_handoff = missingForHandoff(r);

  return {
    stage,
    recorded_stage: r.stage,
    stage_changed: stage !== r.stage,
    blockers,
    missing_for_research_complete: missing_required,
    missing_for_handoff: missing_handoff,
    can_advance_to_research_complete:
      missing_required.length === 0 && blockers.length === 0,
    can_hand_off: missing_handoff.length === 0 && blockers.length === 0,
    handoff_complete_at: r.handoff_complete_at || null,
  };
}

function writeStage(research, newStage) {
  if (!STAGES.includes(newStage)) {
    throw new Error(`invalid stage "${newStage}"`);
  }
  if (research.stage === newStage) return research;
  research.stage = newStage;
  research.stage_history.push({ stage: newStage, entered_at: new Date().toISOString() });
  research.updated_at = new Date().toISOString();
  return research;
}

function setMilestone(research, id, { status, artifact_path, blockers } = {}) {
  if (!MILESTONES.includes(id)) {
    throw new Error(`unknown milestone "${id}"`);
  }
  if (status && !MILESTONE_STATUSES.includes(status)) {
    throw new Error(`invalid milestone status "${status}"`);
  }
  const m = research.milestones[id] || blankMilestone();
  if (status) m.status = status;
  if (artifact_path !== undefined) m.artifact_path = artifact_path;
  if (blockers !== undefined) m.blockers = Array.isArray(blockers) ? blockers : [];
  if (status === 'complete') m.completed_at = new Date().toISOString();
  if (status && status !== 'complete') m.completed_at = null;
  research.milestones[id] = m;
  research.updated_at = new Date().toISOString();
  return research;
}

function markHandoffComplete(research) {
  const now = new Date().toISOString();
  research.handoff_complete_at = now;
  research.updated_at = now;
  return research;
}

async function loadAndEnsure(PROJECT_ROOT, clientId) {
  const profile = await readProfile(PROJECT_ROOT, clientId);
  if (!profile) {
    throw new Error(`no client-profile.json found for "${clientId}"`);
  }
  ensureResearchBlock(profile);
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
  blankResearch,
  ensureResearchBlock,
  computeStage,
  listBlockers,
  missingForResearchComplete,
  missingForHandoff,
  validate,
  writeStage,
  setMilestone,
  markHandoffComplete,
  loadAndEnsure,
  persist,
};
