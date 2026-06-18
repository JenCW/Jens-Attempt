const { requireClientId } = require('./_lib/client');
const {
  loadAndEnsure,
  computeStage,
  writeStage,
  validate,
  persist,
} = require('./_lib/brand-os');

module.exports = {
  description:
    'Recompute and persist the Brand OS stage from current milestone state. Stage is derived — calling this tool never changes milestones, only reconciles the stage field if it drifted. Human gates (strategy-approved, direction-locked, sign-off) are not auto-advanced.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (lowercase-kebab-case)',
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description: 'If true, return what would change without writing.',
    },
  },

  async execute(params, context) {
    const clientId = requireClientId(params);
    const PROJECT_ROOT = context?.PROJECT_ROOT || process.env.PROJECT_ROOT || process.cwd();
    const dryRun = params.dryRun === true;

    const profile = await loadAndEnsure(PROJECT_ROOT, clientId);
    const bo = profile.brand_os;
    const before = bo.stage;
    const computed = computeStage(bo);

    if (computed === before) {
      return {
        ok: true,
        action_taken: 'unchanged',
        client_id: clientId,
        signal: 'stable',
        severity: 'info',
        required_action: 'no action — stage already reflects milestone state',
        reason: `stage remains ${before}`,
        record_id: `${clientId}:brand-os:stage`,
        stage: before,
      };
    }

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'would-advance',
        severity: 'info',
        required_action: 'run again without dryRun to persist',
        reason: `would advance stage ${before} -> ${computed}`,
        record_id: `${clientId}:brand-os:stage`,
        from_stage: before,
        to_stage: computed,
      };
    }

    writeStage(bo, computed);
    const profilePath = await persist(PROJECT_ROOT, clientId, profile);
    const v = validate(profile);

    return {
      ok: true,
      action_taken: 'stage_advanced',
      client_id: clientId,
      signal: 'advanced',
      severity: 'info',
      required_action: v.can_hand_off ? 'ready for handoff' : 'continue milestones',
      reason: `stage ${before} -> ${computed}`,
      record_id: `${clientId}:brand-os:stage`,
      from_stage: before,
      to_stage: computed,
      profile_path: profilePath,
      validation: v,
    };
  },
};
