const { requireClientId } = require('./_lib/client');
const { loadAndEnsure, validate } = require('./_lib/onboarding');

module.exports = {
  description:
    'Validate a client\'s onboarding state. Reads client-profile.json, returns current stage, blockers, and gate status for intake_complete and handoff. Read-only — does not mutate the profile.',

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

    const profile = await loadAndEnsure(PROJECT_ROOT, clientId);
    const result = validate(profile);

    return {
      ok: true,
      action_taken: 'validate_onboarding',
      client_id: clientId,
      signal: result.can_advance_to_intake_complete ? 'ready' : 'blocked',
      severity: result.blockers.length > 0 ? 'warn' : 'info',
      required_action: result.blockers.length > 0
        ? 'resolve blockers'
        : result.missing_for_intake_complete.length > 0
          ? `complete: ${result.missing_for_intake_complete.join(', ')}`
          : result.can_hand_off
            ? 'ready for handoff'
            : 'hold kickoff',
      reason: `stage=${result.stage}; ${result.blockers.length} blocker(s); ${result.missing_for_intake_complete.length} intake milestone(s) remaining`,
      record_id: `${clientId}:onboarding`,
      validation: result,
    };
  },
};
