const fs = require('fs');
const path = require('path');
const { requireClientId, getClientDir } = require('./_lib/client');
const {
  loadAndEnsure,
  setMilestone,
  setDirectionLocked,
  computeStage,
  writeStage,
  persist,
  validate,
} = require('./_lib/brand-os');

// Required top-level keys on the locked-direction payload. Mirrors the Design Production
// contract: once a direction is locked, downstream work inherits these fields.
const REQUIRED_LOCK_FIELDS = [
  'positioning',
  'tone',
  'visual_direction',
  'messaging_hierarchy',
  'website_direction',
  'logo_direction',
  'design_rules',
  'extensibility',
];

// extensibility must contain 4 named surfaces so the quality-gate "extensible" check can verify.
const EXTENSIBILITY_REQUIRED = [
  'website_ia_mood',
  'logo_construction_logic',
  'guideline_sections',
  'template_surfaces',
];

module.exports = {
  description:
    'Atomically lock the client-selected direction. Writes direction-locked.json with the 8 downstream keys (positioning, tone, visual_direction, messaging_hierarchy, website_direction, logo_direction, design_rules, extensibility{4}), sets profile.brand_os.direction_locked_id, and records cdf.brand.direction-locked=complete in one write. Refuses incomplete payloads. Writes an Airtable approval record placeholder — live Airtable integration pending schema provisioning per intake/schema.json discovery_protocol.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (lowercase-kebab-case)',
    },
    direction_id: {
      type: 'string',
      required: true,
      description: 'The id of the direction being locked (from client-presentation.json).',
    },
    locked_direction: {
      type: 'object',
      required: true,
      description:
        'Full locked direction payload. Must contain: positioning, tone, visual_direction, messaging_hierarchy, website_direction, logo_direction, design_rules, extensibility { website_ia_mood, logo_construction_logic, guideline_sections, template_surfaces }.',
    },
    locked_by: {
      type: 'string',
      required: false,
      description: 'Who locked the direction. Default "client".',
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description: 'If true, validate + return effect without writing.',
    },
  },

  async execute(params, context) {
    const clientId = requireClientId(params);
    const PROJECT_ROOT = context?.PROJECT_ROOT || process.env.PROJECT_ROOT || process.cwd();
    const dryRun = params.dryRun === true;
    const directionId = String(params.direction_id || '').trim();
    const lockedBy = String(params.locked_by || 'client');
    const payload = params.locked_direction || {};

    if (!directionId) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-input',
        severity: 'error',
        required_action: 'pass direction_id',
        reason: 'direction_id is required',
        record_id: `${clientId}:brand-os:direction-locked`,
      };
    }

    const errors = [];
    for (const k of REQUIRED_LOCK_FIELDS) {
      const v = payload[k];
      if (v == null) errors.push(`missing ${k}`);
      else if (typeof v === 'string' && v.trim().length === 0) errors.push(`${k} is empty`);
      else if (Array.isArray(v) && v.length === 0) errors.push(`${k} is empty array`);
    }
    if (payload.extensibility && typeof payload.extensibility === 'object') {
      for (const k of EXTENSIBILITY_REQUIRED) {
        const v = payload.extensibility[k];
        if (v == null) errors.push(`missing extensibility.${k}`);
        else if (typeof v === 'string' && v.trim().length === 0) errors.push(`extensibility.${k} is empty`);
        else if (Array.isArray(v) && v.length === 0) errors.push(`extensibility.${k} is empty array`);
      }
    }

    // Verify direction_id matches a card in the presentation.
    const presentationPath = path.join(
      getClientDir(PROJECT_ROOT, clientId),
      'brand',
      'client-presentation.json'
    );
    if (!fs.existsSync(presentationPath)) {
      errors.push('client-presentation.json missing — run build-presentation first');
    } else {
      try {
        const presentation = JSON.parse(fs.readFileSync(presentationPath, 'utf8'));
        const ids = (presentation.directions || []).map((d) => d.id);
        if (!ids.includes(directionId)) {
          errors.push(`direction_id "${directionId}" not in client-presentation.json (${ids.join(', ')})`);
        }
      } catch (err) {
        errors.push(`client-presentation.json unparseable: ${err.message}`);
      }
    }

    if (errors.length > 0) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-payload',
        severity: 'error',
        required_action: 'fix lock payload and retry',
        reason: `${errors.length} error(s) in lock payload`,
        record_id: `${clientId}:brand-os:direction-locked`,
        errors,
      };
    }

    const now = new Date().toISOString();
    const output = {
      version: 1,
      client_id: clientId,
      direction_id: directionId,
      locked_at: now,
      locked_by: lockedBy,
      airtable_approval_record: {
        status: 'pending',
        note: 'live Airtable write pending schema provisioning — see intake/schema.json § airtable.discovery_protocol',
      },
      ...payload,
    };

    const outPath = path.join(
      getClientDir(PROJECT_ROOT, clientId),
      'brand',
      'direction-locked.json'
    );

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'preview',
        severity: 'info',
        required_action: 'run again without dryRun to persist',
        reason: `would lock direction ${directionId}`,
        record_id: `${clientId}:brand-os:direction-locked`,
        output_preview: output,
      };
    }

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(output, null, 2));

    // Update profile atomically.
    const profile = await loadAndEnsure(PROJECT_ROOT, clientId);
    const bo = profile.brand_os;
    const before = bo.stage;

    setDirectionLocked(bo, directionId);
    setMilestone(bo, 'direction-locked', {
      status: 'complete',
      artifact_path: path.posix.join('clients', clientId, 'brand', 'direction-locked.json'),
      blockers: [],
    });
    const nextStage = computeStage(bo);
    if (nextStage !== before) writeStage(bo, nextStage);
    const profilePath = await persist(PROJECT_ROOT, clientId, profile);
    const v = validate(profile);

    return {
      ok: true,
      action_taken: 'direction_locked',
      client_id: clientId,
      signal: 'advanced',
      severity: 'info',
      required_action: 'derive voice-personality, color-system, typography, imagery-direction, logo-delivered, guidelines-v1 from the locked direction',
      reason: `direction "${directionId}" locked by ${lockedBy}; stage ${before} -> ${nextStage}`,
      record_id: `${clientId}:brand-os:direction-locked`,
      artifact_path: path.posix.join('clients', clientId, 'brand', 'direction-locked.json'),
      direction_id: directionId,
      from_stage: before,
      to_stage: nextStage,
      profile_path: profilePath,
      validation: v,
      airtable_approval: 'pending live schema — see intake/schema.json',
    };
  },
};
