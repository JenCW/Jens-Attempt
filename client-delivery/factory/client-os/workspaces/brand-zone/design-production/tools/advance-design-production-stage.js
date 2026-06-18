const { requireClientId } = require('./_lib/client');
const {
  loadAndEnsure,
  validate,
  computeStage,
  writeStage,
  persist,
} = require('./_lib/design-production');

module.exports = {
  description:
    "Recompute and persist a client's design-production stage from the current milestone statuses. Refuses to move to a stage that the milestones do not justify. Writes client-profile.json.",

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (lowercase-kebab-case)',
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description: 'If true, compute and return the next stage without writing.',
    },
  },

  async execute(params, context) {
    const clientId = requireClientId(params);
    const PROJECT_ROOT = context?.PROJECT_ROOT || process.env.PROJECT_ROOT || process.cwd();
    const dryRun = params.dryRun === true;

    const profile = await loadAndEnsure(PROJECT_ROOT, clientId);
    const dp = profile.design_production;
    const before = dp.stage;
    const computed = computeStage(dp);
    const v = validate(profile);

    if (computed === before) {
      return {
        ok: true,
        action_taken: 'no_change',
        client_id: clientId,
        signal: 'no-op',
        severity: 'info',
        required_action: v.blockers.length > 0 ? 'resolve blockers' : 'none',
        reason: `stage already ${before}`,
        record_id: `${clientId}:design-production`,
        stage: before,
        validation: v,
      };
    }

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'preview',
        severity: 'info',
        required_action: 'run again without dryRun to persist',
        reason: `would move ${before} -> ${computed}`,
        record_id: `${clientId}:design-production`,
        from_stage: before,
        to_stage: computed,
        validation: v,
      };
    }

    writeStage(dp, computed);
    const profilePath = await persist(PROJECT_ROOT, clientId, profile);

    return {
      ok: true,
      action_taken: 'stage_advanced',
      client_id: clientId,
      signal: 'advanced',
      severity: 'info',
      required_action: v.can_hand_off ? 'ready for handoff' : 'continue milestones',
      reason: `stage ${before} -> ${computed}`,
      record_id: `${clientId}:design-production`,
      from_stage: before,
      to_stage: computed,
      profile_path: profilePath,
      validation: v,
    };
  },
};
