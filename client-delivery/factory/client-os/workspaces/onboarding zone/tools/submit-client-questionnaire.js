const fs = require('fs-extra');
const path = require('path');
const { requireClientId, getClientDir } = require('./_lib/client');
const {
  loadAndEnsure,
  setMilestone,
  computeStage,
  writeStage,
  validate,
  persist,
} = require('./_lib/onboarding');

const SCHEMA_REL = path.posix.join(
  'client-delivery/factory',
  'workspaces',
  'onboarding',
  'schema',
  'questionnaire-schema.json'
);

function loadSchema(PROJECT_ROOT) {
  const abs = path.join(PROJECT_ROOT, SCHEMA_REL);
  return fs.readJsonSync(abs);
}

function flattenQuestions(schema) {
  const out = [];
  for (const section of schema.sections || []) {
    for (const q of section.questions || []) {
      out.push({ section: section.id, ...q });
    }
  }
  return out;
}

function validatePayload(answers, schema) {
  const errors = [];
  const flat = flattenQuestions(schema);
  const known = new Set(flat.map((q) => q.id));

  for (const q of flat) {
    const value = answers[q.id];
    const present = value !== undefined && value !== null && String(value).trim() !== '' && !(Array.isArray(value) && value.length === 0);
    if (q.required && !present) {
      errors.push(`missing required: ${q.id}`);
      continue;
    }
    if (!present) continue;
    if (q.type === 'multi_select') {
      if (!Array.isArray(value)) errors.push(`${q.id} must be an array`);
    } else if (q.type === 'single_select') {
      if (q.options && !q.options.includes(value)) errors.push(`${q.id} must be one of: ${q.options.join(', ')}`);
    } else if (q.type === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value))) errors.push(`${q.id} is not a valid email`);
    } else if (q.type === 'phone') {
      if (String(value).replace(/[^0-9]/g, '').length < 7) errors.push(`${q.id} is not a valid phone`);
    }
  }

  for (const key of Object.keys(answers || {})) {
    if (!known.has(key)) errors.push(`unknown question id: ${key}`);
  }

  return errors;
}

module.exports = {
  description:
    'Receive a completed branded+Flow client research questionnaire. Validates answers against the canonical schema, writes clients/{client_id}/02_intake/questionnaire.json, marks the research-questionnaire onboarding milestone complete, and recomputes the onboarding stage.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (lowercase-kebab-case)',
    },
    answers: {
      type: 'object',
      required: true,
      description: 'Map of question id -> answer. Question ids defined by clients/_template/questionnaire-schema.json.',
    },
    submitted_by: {
      type: 'string',
      required: false,
      description: 'Name or email of who filled this out (free text).',
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description: 'If true, validate inputs and return effect without writing.',
    },
  },

  async execute(params, context) {
    const clientId = requireClientId(params);
    const PROJECT_ROOT = context?.PROJECT_ROOT || process.env.PROJECT_ROOT || process.cwd();
    const dryRun = params.dryRun === true;
    const answers = params.answers || {};
    const submitted_by = params.submitted_by || null;

    let schema;
    try {
      schema = loadSchema(PROJECT_ROOT);
    } catch (err) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'schema-missing',
        severity: 'error',
        required_action: `restore ${SCHEMA_REL}`,
        reason: `cannot load questionnaire schema: ${err.message}`,
        record_id: `${clientId}:onboarding:research-questionnaire`,
      };
    }

    const errors = validatePayload(answers, schema);
    if (errors.length > 0) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-input',
        severity: 'warn',
        required_action: 'fix the listed validation errors and resubmit',
        reason: `${errors.length} validation error(s)`,
        record_id: `${clientId}:onboarding:research-questionnaire`,
        errors,
      };
    }

    const profile = await loadAndEnsure(PROJECT_ROOT, clientId);
    const ob = profile.onboarding;
    const before = ob.stage;
    const artifactRel = path.posix.join('clients', clientId, '02_intake', 'questionnaire.json');
    const artifactAbs = path.join(getClientDir(PROJECT_ROOT, clientId), '02_intake', 'questionnaire.json');

    const artifact = {
      client_id: clientId,
      schema_version: schema.version || null,
      submitted_at: new Date().toISOString(),
      submitted_by,
      answers,
    };

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'preview',
        severity: 'info',
        required_action: 'run again without dryRun to persist',
        reason: 'payload validated; nothing written',
        record_id: `${clientId}:onboarding:research-questionnaire`,
        artifact_path: artifactRel,
        question_count: Object.keys(answers).length,
      };
    }

    await fs.ensureDir(path.dirname(artifactAbs));
    await fs.writeJson(artifactAbs, artifact, { spaces: 2 });

    setMilestone(ob, 'research-questionnaire', {
      status: 'complete',
      artifact_path: artifactRel,
      blockers: [],
    });
    const nextStage = computeStage(ob);
    if (nextStage !== before) writeStage(ob, nextStage);
    const profilePath = await persist(PROJECT_ROOT, clientId, profile);

    return {
      ok: true,
      action_taken: 'questionnaire_recorded',
      client_id: clientId,
      signal: nextStage !== before ? 'advanced' : 'recorded',
      severity: 'info',
      required_action: 'continue onboarding',
      reason: `questionnaire saved; stage ${before}${nextStage !== before ? ' -> ' + nextStage : ' (unchanged)'}`,
      record_id: `${clientId}:onboarding:research-questionnaire`,
      from_stage: before,
      to_stage: nextStage,
      artifact_path: artifactRel,
      profile_path: profilePath,
      validation: validate(profile),
    };
  },
};
