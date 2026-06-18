const { requireClientId } = require('./_lib/client');
const {
  loadAndEnsure,
  validate,
  checkIntake,
  checkResearchInputs,
  checkBrandArtifacts,
} = require('./_lib/brand-os');

module.exports = {
  description:
    'Read-only gate check for Brand OS. Returns stage, milestones, blockers, missing inputs (intake + research + brand artifacts), regeneration round count, and handoff readiness. Never writes.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (lowercase-kebab-case)',
    },
  },

  async execute(params, context) {
    const clientId = requireClientId(params);
    const PROJECT_ROOT = context?.PROJECT_ROOT || process.env.PROJECT_ROOT || process.cwd();

    let profile;
    try {
      profile = await loadAndEnsure(PROJECT_ROOT, clientId);
    } catch (err) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'no-profile',
        severity: 'error',
        required_action: 'create clients/{id}/client-profile.json first',
        reason: err.message,
        record_id: `${clientId}:brand-os`,
      };
    }

    const intake = checkIntake(PROJECT_ROOT, clientId);
    const research = checkResearchInputs(PROJECT_ROOT, clientId);
    const brand = checkBrandArtifacts(PROJECT_ROOT, clientId);
    const state = validate(profile);

    return {
      ok: true,
      action_taken: 'validated',
      client_id: clientId,
      signal: state.can_hand_off ? 'ready-for-handoff' : 'in-progress',
      severity: state.blockers.length > 0 ? 'warn' : 'info',
      required_action: state.can_hand_off
        ? 'run handoff-brand-os-to-design-production'
        : state.missing_for_complete.length > 0
          ? `complete milestones: ${state.missing_for_complete.join(', ')}`
          : 'continue workflow',
      reason: `stage=${state.stage}; ${state.missing_for_complete.length} missing; ${state.blockers.length} blocker(s); regen round=${state.regeneration_rounds}`,
      record_id: `${clientId}:brand-os`,
      state,
      intake,
      research,
      brand_artifacts: brand,
    };
  },
};
