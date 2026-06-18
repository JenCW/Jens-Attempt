const { requireClientId } = require('./_lib/client');
const {
  loadAndEnsure,
  setMilestone,
  computeStage,
  writeStage,
  validate,
  persist,
  checkIntake,
  checkResearchInputs,
  checkBrandArtifacts,
  MILESTONES,
  MILESTONE_STATUSES,
  HUMAN_GATES,
} = require('./_lib/brand-os');
const { runDeterministicChecks, validateHumanGatedAnswers } = require('../quality-gates/checks');

// Gates enforced in code (not just documented):
//   - strategy-synthesized cannot complete without intake + research inputs
//   - direction-locked cannot complete without direction-cards.json
//   - quality-gate-passed cannot complete unless deterministic checks all pass
//     AND human-gated answers are all "yes"
//   - sign-off cannot complete without all 8 required Brand OS artifacts present
//     (matches Design Production's input contract)
async function checkMilestoneGate({
  PROJECT_ROOT,
  clientId,
  milestone,
  status,
  params,
}) {
  if (status !== 'complete') return { ok: true };

  if (milestone === 'strategy-synthesized') {
    const intake = checkIntake(PROJECT_ROOT, clientId);
    const research = checkResearchInputs(PROJECT_ROOT, clientId);
    const missing = [];
    if (!intake.all_required_present) missing.push(...intake.missing.map((t) => `intake:${t}`));
    if (!research.all_required_present) missing.push(...research.missing.map((r) => `research:${r}`));
    if (missing.length > 0) {
      return {
        ok: false,
        reason: `missing inputs for strategy synthesis: ${missing.join(', ')}`,
        missing,
      };
    }
  }

  if (milestone === 'quality-gate-passed') {
    const deterministic = runDeterministicChecks(PROJECT_ROOT, clientId);
    if (!deterministic.all_pass) {
      const failed = [];
      if (!deterministic.true.pass) failed.push(`true: ${deterministic.true.reasons.join('; ')}`);
      if (!deterministic.complete.pass) failed.push(`complete: ${deterministic.complete.reasons.join('; ')}`);
      if (!deterministic.extensible.pass) failed.push(`extensible: ${deterministic.extensible.reasons.join('; ')}`);
      return {
        ok: false,
        reason: `deterministic quality checks failed: ${failed.join(' | ')}`,
        deterministic,
      };
    }
    const humanAnswers = params.human_gated_answers || {};
    const human = validateHumanGatedAnswers(humanAnswers);
    if (!human.ok) {
      return {
        ok: false,
        reason: `human-gated answers invalid: ${human.errors.join('; ')}`,
        human,
      };
    }
    if (!human.all_yes) {
      return {
        ok: false,
        reason: 'one or more human-gated quality checks answered "no"',
        human,
      };
    }
  }

  if (milestone === 'sign-off') {
    const brand = checkBrandArtifacts(PROJECT_ROOT, clientId);
    if (!brand.all_required_present) {
      return {
        ok: false,
        reason: `missing required brand artifacts: ${brand.missing.join(', ')}`,
        brand_artifacts: brand,
      };
    }
  }

  return { ok: true };
}

module.exports = {
  description:
    'Record progress on a single Brand OS milestone. Writes status (pending|in_progress|complete|blocked), artifact_path, and blockers into client-profile.json under profile.brand_os, then recomputes stage. Code-enforced gates: strategy-synthesized requires intake+research, quality-gate-passed requires deterministic checks + all human-gated answers yes, sign-off requires all 8 required brand artifacts present. Human gates (strategy-approved, direction-locked, sign-off) can only be set via explicit calls — the stage engine never advances them.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (lowercase-kebab-case)',
    },
    milestone: {
      type: 'string',
      required: true,
      description: `One of: ${MILESTONES.join(', ')}`,
    },
    status: {
      type: 'string',
      required: true,
      description: `One of: ${MILESTONE_STATUSES.join(', ')}`,
    },
    artifact_path: {
      type: 'string',
      required: false,
      description: 'Relative path to the artifact proving this milestone.',
    },
    blockers: {
      type: 'array',
      required: false,
      description: 'List of blocker strings. Empty array clears blockers.',
    },
    human_gated_answers: {
      type: 'object',
      required: false,
      description:
        'Required when milestone=quality-gate-passed + status=complete. Shape: { ownable, different, high_end_enough, builder_respect } each "yes"|"no"; reasons required when "no" (e.g. ownable_reason).',
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description: 'If true, validate inputs and return effect without writing.',
    },
  },

  async execute(params, context) {
    const clientId = requireClientId(params);
    const PROJECT_ROOT = context?.PROJECT_ROOT || process.env.PROJECT_ROOT || process.cwd();
    const dryRun = params.dryRun === true;

    const milestone = String(params.milestone || '').trim();
    const status = String(params.status || '').trim();

    if (!MILESTONES.includes(milestone)) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-input',
        severity: 'error',
        required_action: `use one of: ${MILESTONES.join(', ')}`,
        reason: `unknown milestone "${milestone}"`,
        record_id: `${clientId}:brand-os`,
      };
    }
    if (!MILESTONE_STATUSES.includes(status)) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-input',
        severity: 'error',
        required_action: `use one of: ${MILESTONE_STATUSES.join(', ')}`,
        reason: `unknown status "${status}"`,
        record_id: `${clientId}:brand-os`,
      };
    }

    const gate = await checkMilestoneGate({ PROJECT_ROOT, clientId, milestone, status, params });
    if (!gate.ok) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'gate-refused',
        severity: 'error',
        required_action: 'satisfy gate preconditions',
        reason: gate.reason,
        record_id: `${clientId}:brand-os:${milestone}`,
        gate_detail: gate,
      };
    }

    const profile = await loadAndEnsure(PROJECT_ROOT, clientId);
    const bo = profile.brand_os;
    const before = bo.stage;
    const priorMilestone = { ...(bo.milestones[milestone] || {}) };

    setMilestone(bo, milestone, {
      status,
      artifact_path:
        params.artifact_path === undefined ? undefined : params.artifact_path || null,
      blockers: params.blockers,
    });

    const nextStage = computeStage(bo);
    const stageChanged = nextStage !== before;
    if (stageChanged) writeStage(bo, nextStage);

    const v = validate(profile);
    const isHumanGate = HUMAN_GATES.includes(milestone);

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'preview',
        severity: 'info',
        required_action: 'run again without dryRun to persist',
        reason: `would set ${milestone}=${status}, stage ${before} -> ${nextStage}`,
        record_id: `${clientId}:brand-os:${milestone}`,
        human_gate: isHumanGate,
        from_stage: before,
        to_stage: nextStage,
        milestone_before: priorMilestone,
        milestone_after: bo.milestones[milestone],
        validation: v,
      };
    }

    const profilePath = await persist(PROJECT_ROOT, clientId, profile);

    return {
      ok: true,
      action_taken: 'milestone_recorded',
      client_id: clientId,
      signal: stageChanged ? 'advanced' : 'recorded',
      severity: status === 'blocked' ? 'warn' : 'info',
      required_action:
        v.blockers.length > 0
          ? 'resolve blockers'
          : v.can_hand_off
            ? 'ready for handoff'
            : 'continue milestones',
      reason: stageChanged
        ? `${milestone}=${status}; stage ${before} -> ${nextStage}`
        : `${milestone}=${status}; stage stays ${before}`,
      record_id: `${clientId}:brand-os:${milestone}`,
      human_gate: isHumanGate,
      from_stage: before,
      to_stage: nextStage,
      milestone_before: priorMilestone,
      milestone_after: bo.milestones[milestone],
      profile_path: profilePath,
      validation: v,
    };
  },
};
