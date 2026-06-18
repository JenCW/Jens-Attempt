const { requireClientId } = require('./_lib/client');
const {
  loadAndEnsure,
  setMilestone,
  computeStage,
  writeStage,
  validate,
  persist,
  checkBrandInputs,
  MILESTONES,
  MILESTONE_STATUSES,
} = require('./_lib/design-production');

module.exports = {
  description:
    'Record progress on a single design-production milestone for a client. Writes status (pending|in_progress|complete|blocked), artifact_path, and blockers into client-profile.json, then recomputes and persists the design-production stage. This workspace is orchestration + validation only — artifact_path must point to proof already produced by an external design system.',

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
      description:
        'Relative path to the validated artifact proving this milestone (e.g. clients/{id}/design-production/asset-plan.json, or the export manifest for final-assets-exported).',
    },
    blockers: {
      type: 'array',
      required: false,
      description: 'List of blocker strings. Empty array clears blockers.',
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
        record_id: `${clientId}:design-production`,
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
        record_id: `${clientId}:design-production`,
      };
    }

    // Hard gate: asset-plan-approved cannot be marked complete unless all
    // required Brand OS inputs exist under clients/{id}/brand/.
    if (milestone === 'asset-plan-approved' && status === 'complete') {
      const brand = checkBrandInputs(PROJECT_ROOT, clientId);
      if (!brand.all_required_present) {
        return {
          ok: false,
          action_taken: 'rejected',
          client_id: clientId,
          signal: 'gate-refused',
          severity: 'error',
          required_action: `provide Brand OS inputs: ${brand.missing.join(', ')}`,
          reason: `missing required Brand OS input(s): ${brand.missing.join(', ')}`,
          record_id: `${clientId}:design-production:${milestone}`,
          brand_inputs: brand,
        };
      }
    }

    const profile = await loadAndEnsure(PROJECT_ROOT, clientId);
    const dp = profile.design_production;
    const before = dp.stage;
    const priorMilestone = { ...(dp.milestones[milestone] || {}) };

    setMilestone(dp, milestone, {
      status,
      artifact_path:
        params.artifact_path === undefined ? undefined : params.artifact_path || null,
      blockers: params.blockers,
    });

    const nextStage = computeStage(dp);
    const stageChanged = nextStage !== before;
    if (stageChanged) writeStage(dp, nextStage);

    const v = validate(profile);

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'preview',
        severity: 'info',
        required_action: 'run again without dryRun to persist',
        reason: `would set ${milestone}=${status}, stage ${before} -> ${nextStage}`,
        record_id: `${clientId}:design-production:${milestone}`,
        from_stage: before,
        to_stage: nextStage,
        milestone_before: priorMilestone,
        milestone_after: dp.milestones[milestone],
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
      record_id: `${clientId}:design-production:${milestone}`,
      from_stage: before,
      to_stage: nextStage,
      milestone_before: priorMilestone,
      milestone_after: dp.milestones[milestone],
      profile_path: profilePath,
      validation: v,
    };
  },
};
