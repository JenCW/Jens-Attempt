const fs = require('fs-extra');
const path = require('path');
const { requireClientId, getClientDir } = require('./_lib/client');
const {
  loadAndEnsure,
  validate,
  writeStage,
  markHandoffComplete,
  persist,
} = require('./_lib/design-production');

module.exports = {
  description:
    'Hand design-production off to delivery (or portal). Refuses unless every required design-production milestone is complete and no blockers are open. Writes a handoff artifact, sets the design_production.handoff_complete_at timestamp, and advances stage to handoff_complete.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (lowercase-kebab-case)',
    },
    handoff_scope: {
      type: 'string',
      required: true,
      description:
        'Short scope string summarizing the rendered assets being handed to delivery/portal (e.g. "one-pager + 6 social cards + pitch deck v1"). Written into the handoff artifact.',
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description: 'If true, check gate and return result without writing.',
    },
  },

  async execute(params, context) {
    const clientId = requireClientId(params);
    const PROJECT_ROOT = context?.PROJECT_ROOT || process.env.PROJECT_ROOT || process.cwd();
    const dryRun = params.dryRun === true;

    const handoff_scope = String(params.handoff_scope || '').trim();
    if (!handoff_scope) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-input',
        severity: 'error',
        required_action: 'pass handoff_scope as a non-empty string',
        reason: 'handoff_scope is required',
        record_id: `${clientId}:design-production:handoff-delivery`,
      };
    }

    const profile = await loadAndEnsure(PROJECT_ROOT, clientId);
    const v = validate(profile);

    if (!v.can_hand_off) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'gate-refused',
        severity: 'warn',
        required_action: `complete: ${v.missing_for_handoff.join(', ') || 'resolve blockers'}`,
        reason: `stage=${v.stage}; missing=${v.missing_for_handoff.length}; blockers=${v.blockers.length}`,
        record_id: `${clientId}:design-production:handoff-delivery`,
        validation: v,
      };
    }

    const artifactRel = path.posix.join(
      'clients',
      clientId,
      '07_delivery',
      'design-production-handoff.json'
    );
    const artifactAbs = path.join(
      getClientDir(PROJECT_ROOT, clientId),
      '07_delivery',
      'design-production-handoff.json'
    );

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'preview',
        severity: 'info',
        required_action: 'run again without dryRun to persist',
        reason: `would hand off with scope: ${handoff_scope}`,
        record_id: `${clientId}:design-production:handoff-delivery`,
        handoff_artifact_path: artifactRel,
        validation: v,
      };
    }

    const dp = profile.design_production;
    const before = dp.stage;

    const artifact = {
      client_id: clientId,
      business_name: profile.business_name || null,
      handoff_scope,
      handed_off_at: new Date().toISOString(),
      design_production_snapshot: {
        stage: before,
        milestones: dp.milestones,
        stage_history: dp.stage_history,
      },
    };

    await fs.ensureDir(path.dirname(artifactAbs));
    await fs.writeJson(artifactAbs, artifact, { spaces: 2 });

    markHandoffComplete(dp);
    writeStage(dp, 'handoff_complete');
    const profilePath = await persist(PROJECT_ROOT, clientId, profile);

    return {
      ok: true,
      action_taken: 'handoff_complete',
      client_id: clientId,
      signal: 'handed-off',
      severity: 'info',
      required_action: 'delivery / portal workspace may start',
      reason: `design-production handed off with scope: ${handoff_scope}`,
      record_id: `${clientId}:design-production:handoff-delivery`,
      from_stage: before,
      to_stage: dp.stage,
      handoff_artifact_path: artifactRel,
      profile_path: profilePath,
      validation: validate(profile),
    };
  },
};
