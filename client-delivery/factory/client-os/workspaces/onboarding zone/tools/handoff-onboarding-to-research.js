const fs = require('fs-extra');
const path = require('path');
const { requireClientId, getClientDir } = require('./_lib/client');
const {
  loadAndEnsure,
  validate,
  setMilestone,
  writeStage,
  computeStage,
  persist,
} = require('./_lib/onboarding');

module.exports = {
  description:
    'Hand onboarding off to research. Refuses unless every onboarding milestone except handoff-research is complete and no blockers are open. Writes a handoff artifact, marks handoff-research complete, and advances stage to handoff_complete.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (lowercase-kebab-case)',
    },
    research_scope: {
      type: 'string',
      required: true,
      description: 'Short scope string agreed with the client. Will be written into the handoff artifact.',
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

    const research_scope = String(params.research_scope || '').trim();
    if (!research_scope) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-input',
        severity: 'error',
        required_action: 'pass research_scope as a non-empty string',
        reason: 'research_scope is required',
        record_id: `${clientId}:onboarding:handoff-research`,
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
        record_id: `${clientId}:onboarding:handoff-research`,
        validation: v,
      };
    }

    const artifactRel = path.posix.join('clients', clientId, '07_delivery', 'onboarding-handoff.json');
    const artifactAbs = path.join(getClientDir(PROJECT_ROOT, clientId), '07_delivery', 'onboarding-handoff.json');

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'preview',
        severity: 'info',
        required_action: 'run again without dryRun to persist',
        reason: `would hand off with scope: ${research_scope}`,
        record_id: `${clientId}:onboarding:handoff-research`,
        handoff_artifact_path: artifactRel,
        validation: v,
      };
    }

    const ob = profile.onboarding;
    const before = ob.stage;

    const artifact = {
      client_id: clientId,
      business_name: profile.business_name || null,
      research_scope,
      handed_off_at: new Date().toISOString(),
      onboarding_snapshot: {
        stage: before,
        milestones: ob.milestones,
        stage_history: ob.stage_history,
      },
    };

    await fs.ensureDir(path.dirname(artifactAbs));
    await fs.writeJson(artifactAbs, artifact, { spaces: 2 });

    setMilestone(ob, 'handoff-research', {
      status: 'complete',
      artifact_path: artifactRel,
      blockers: [],
    });
    writeStage(ob, computeStage(ob));
    const profilePath = await persist(PROJECT_ROOT, clientId, profile);

    return {
      ok: true,
      action_taken: 'handoff_complete',
      client_id: clientId,
      signal: 'handed-off',
      severity: 'info',
      required_action: 'research workspace may start',
      reason: `onboarding handed off with scope: ${research_scope}`,
      record_id: `${clientId}:onboarding:handoff-research`,
      from_stage: before,
      to_stage: ob.stage,
      handoff_artifact_path: artifactRel,
      profile_path: profilePath,
      validation: validate(profile),
    };
  },
};
