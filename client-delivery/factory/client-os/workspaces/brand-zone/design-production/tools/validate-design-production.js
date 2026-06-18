const { requireClientId } = require('./_lib/client');
const { loadAndEnsure, validate, checkBrandInputs } = require('./_lib/design-production');

module.exports = {
  description:
    "Validate a client's design-production state. Reads client-profile.json, returns current stage, blockers, and gate status for complete and handoff. Read-only — does not mutate the profile.",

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
    const brand = checkBrandInputs(PROJECT_ROOT, clientId);

    // Detect inconsistent state: asset-plan-approved marked complete but a
    // required Brand OS input is missing. This should not happen because the
    // record MCP blocks it, but we surface it if profile + disk disagree.
    const assetPlanStatus =
      profile.design_production?.milestones?.['asset-plan-approved']?.status || 'pending';
    const brandInputDrift =
      assetPlanStatus === 'complete' && !brand.all_required_present;

    const signal = brandInputDrift
      ? 'gate-failed'
      : !brand.all_required_present && assetPlanStatus !== 'complete'
        ? 'awaiting-brand-inputs'
        : result.can_advance_to_complete
          ? 'ready'
          : 'blocked';

    const severity = brandInputDrift
      ? 'error'
      : result.blockers.length > 0
        ? 'warn'
        : 'info';

    const required_action = brandInputDrift
      ? `restore Brand OS inputs: ${brand.missing.join(', ')}`
      : !brand.all_required_present && assetPlanStatus !== 'complete'
        ? `provide Brand OS inputs: ${brand.missing.join(', ')}`
        : result.blockers.length > 0
          ? 'resolve blockers'
          : result.missing_for_complete.length > 0
            ? `complete: ${result.missing_for_complete.join(', ')}`
            : result.can_hand_off
              ? 'ready for handoff'
              : 'hold';

    return {
      ok: true,
      action_taken: 'validate_design_production',
      client_id: clientId,
      signal,
      severity,
      required_action,
      reason: `stage=${result.stage}; ${result.blockers.length} blocker(s); ${result.missing_for_complete.length} required milestone(s) remaining; brand_inputs missing=${brand.missing.length}${brandInputDrift ? ' (DRIFT — asset-plan-approved complete but inputs absent)' : ''}`,
      record_id: `${clientId}:design-production`,
      validation: result,
      brand_inputs: brand,
    };
  },
};
