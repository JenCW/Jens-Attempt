const { requireClientId } = require('./_lib/client');
const { loadAndEnsure, validate } = require('./_lib/research');

module.exports = {
  description:
    "Validate a client's research state. Reads client-profile.json, returns current stage, blockers, and gate status for research_complete and handoff. Read-only — does not mutate the profile.",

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
      action_taken: 'validate_research',
      client_id: clientId,
      signal: result.can_advance_to_research_complete ? 'ready' : 'blocked',
      severity: result.blockers.length > 0 ? 'warn' : 'info',
      required_action:
        result.blockers.length > 0
          ? 'resolve blockers'
          : result.missing_for_research_complete.length > 0
            ? `complete: ${result.missing_for_research_complete.join(', ')}`
            : result.can_hand_off
              ? 'ready for handoff'
              : 'hold',
      reason: `stage=${result.stage}; ${result.blockers.length} blocker(s); ${result.missing_for_research_complete.length} required milestone(s) remaining`,
      record_id: `${clientId}:research`,
      validation: result,
    };
  },
};
