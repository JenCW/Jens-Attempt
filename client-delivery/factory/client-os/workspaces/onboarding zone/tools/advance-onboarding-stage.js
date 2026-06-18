const { requireClientId } = require('./_lib/client');
const {
  loadAndEnsure,
  validate,
  computeStage,
  writeStage,
  persist,
} = require('./_lib/onboarding');

module.exports = {
  description:
    'Recompute and persist a client\'s onboarding stage from the current milestone statuses. Refuses to move to a stage that the milestones do not justify. Writes client-profile.json.',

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
    const ob = profile.onboarding;
    const before = ob.stage;
    const computed = computeStage(ob);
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
        record_id: `${clientId}:onboarding`,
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
        record_id: `${clientId}:onboarding`,
        from_stage: before,
        to_stage: computed,
        validation: v,
      };
    }

    writeStage(ob, computed);
    const path = await persist(PROJECT_ROOT, clientId, profile);

    return {
      ok: true,
      action_taken: 'stage_advanced',
      client_id: clientId,
      signal: 'advanced',
      severity: 'info',
      required_action: v.can_hand_off ? 'ready for handoff' : 'continue milestones',
      reason: `stage ${before} -> ${computed}`,
      record_id: `${clientId}:onboarding`,
      from_stage: before,
      to_stage: computed,
      profile_path: path,
      validation: v,
    };
  },
};
