const fs = require('fs-extra');
const path = require('path');
const { requireClientId, getClientDir } = require('./_lib/client');
const {
  loadAndEnsure,
  validate,
  writeStage,
  markHandoffComplete,
  persist,
} = require('./_lib/research');

module.exports = {
  description:
    'Hand research off to brand-os. Refuses unless every required research milestone is complete and no blockers are open. Writes a handoff artifact, sets the research.handoff_complete_at timestamp, and advances stage to handoff_complete.',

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
        'Short scope string summarizing the structured intelligence being handed to brand-os. Written into the handoff artifact.',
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
        record_id: `${clientId}:research:handoff-brand`,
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
        record_id: `${clientId}:research:handoff-brand`,
        validation: v,
      };
    }

    const artifactRel = path.posix.join(
      'clients',
      clientId,
      '07_delivery',
      'research-handoff.json'
    );
    const artifactAbs = path.join(
      getClientDir(PROJECT_ROOT, clientId),
      '07_delivery',
      'research-handoff.json'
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
        record_id: `${clientId}:research:handoff-brand`,
        handoff_artifact_path: artifactRel,
        validation: v,
      };
    }

    const r = profile.research;
    const before = r.stage;

    const artifact = {
      client_id: clientId,
      business_name: profile.business_name || null,
      handoff_scope,
      handed_off_at: new Date().toISOString(),
      research_snapshot: {
        stage: before,
        milestones: r.milestones,
        stage_history: r.stage_history,
      },
    };

    await fs.ensureDir(path.dirname(artifactAbs));
    await fs.writeJson(artifactAbs, artifact, { spaces: 2 });

    markHandoffComplete(r);
    writeStage(r, 'handoff_complete');
    const profilePath = await persist(PROJECT_ROOT, clientId, profile);

    return {
      ok: true,
      action_taken: 'handoff_complete',
      client_id: clientId,
      signal: 'handed-off',
      severity: 'info',
      required_action: 'brand-os workspace may start',
      reason: `research handed off with scope: ${handoff_scope}`,
      record_id: `${clientId}:research:handoff-brand`,
      from_stage: before,
      to_stage: r.stage,
      handoff_artifact_path: artifactRel,
      profile_path: profilePath,
      validation: validate(profile),
    };
  },
};
