const fs = require('fs');
const path = require('path');
const { requireClientId, getClientDir } = require('./_lib/client');
const {
  loadAndEnsure,
  validate,
  checkBrandArtifacts,
  markHandoffComplete,
  setMilestone,
  computeStage,
  writeStage,
  persist,
  REQUIRED,
} = require('./_lib/brand-os');

module.exports = {
  description:
    'Close the Brand OS phase and write the handoff artifact for Design Production. Refuses if any required milestone is incomplete (17 required; asset-package optional), any blocker is open, direction is not locked, or any of the 8 Design Production required brand artifacts is missing. On success: writes clients/{id}/07_delivery/brand-os-handoff.json with the locked direction + paths to the 8 brand artifacts, marks cdf.brand.handoff-to-design-production complete, stamps handoff_complete_at on the profile, and advances stage to handoff_complete.',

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
        'Short sentence describing what is being handed off (e.g. "locked Brand OS for acme-homes: direction dir-002, 8 required brand artifacts ready for Design Production").',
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
    const handoffScope = String(params.handoff_scope || '').trim();

    if (!handoffScope) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-input',
        severity: 'error',
        required_action: 'pass handoff_scope (non-empty sentence)',
        reason: 'handoff_scope is required',
        record_id: `${clientId}:brand-os:handoff`,
      };
    }

    const profile = await loadAndEnsure(PROJECT_ROOT, clientId);
    const bo = profile.brand_os;

    // Gate 1: every required milestone complete (except handoff-to-design-production itself,
    // which this tool is about to complete).
    const missingRequired = REQUIRED
      .filter((m) => m !== 'handoff-to-design-production')
      .filter((m) => (bo.milestones[m]?.status || 'pending') !== 'complete');
    if (missingRequired.length > 0) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'gate-refused',
        severity: 'error',
        required_action: `complete milestones: ${missingRequired.join(', ')}`,
        reason: `${missingRequired.length} required milestone(s) not complete`,
        record_id: `${clientId}:brand-os:handoff`,
        missing_required: missingRequired,
      };
    }

    // Gate 2: no open blockers.
    const v = validate(profile);
    if (v.blockers.length > 0) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'gate-refused',
        severity: 'error',
        required_action: 'resolve blockers before handoff',
        reason: `${v.blockers.length} open blocker(s)`,
        record_id: `${clientId}:brand-os:handoff`,
        blockers: v.blockers,
      };
    }

    // Gate 3: direction locked.
    if (!bo.direction_locked_id) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'gate-refused',
        severity: 'error',
        required_action: 'lock a direction via tools/lock-direction before handoff',
        reason: 'profile.brand_os.direction_locked_id is null',
        record_id: `${clientId}:brand-os:handoff`,
      };
    }

    // Gate 4: all 8 Design Production required artifacts present.
    const brand = checkBrandArtifacts(PROJECT_ROOT, clientId);
    if (!brand.all_required_present) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'gate-refused',
        severity: 'error',
        required_action: `produce missing brand artifacts: ${brand.missing.join(', ')}`,
        reason: `${brand.missing.length} required brand artifact(s) missing (Design Production input contract)`,
        record_id: `${clientId}:brand-os:handoff`,
        missing_artifacts: brand.missing,
      };
    }

    const directionLockedPath = path.posix.join('clients', clientId, 'brand', 'direction-locked.json');
    const now = new Date().toISOString();

    const handoff = {
      version: 1,
      client_id: clientId,
      handoff_scope: handoffScope,
      handed_off_at: now,
      direction_locked_id: bo.direction_locked_id,
      direction_locked_path: directionLockedPath,
      brand_artifacts: brand.present,
      optional_artifacts: brand.optional_present,
      downstream_contract:
        'Design Production may render variants inside the locked direction only. No new strategy, positioning, or brand decisions.',
      airtable_approval_record: {
        status: 'pending',
        note: 'live Airtable write pending schema provisioning — see intake/schema.json § airtable.discovery_protocol',
      },
    };

    const outPath = path.join(
      getClientDir(PROJECT_ROOT, clientId),
      '07_delivery',
      'brand-os-handoff.json'
    );

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'preview',
        severity: 'info',
        required_action: 'run again without dryRun to persist + close',
        reason: 'all gates pass; would write handoff artifact + mark handoff complete',
        record_id: `${clientId}:brand-os:handoff`,
        output_preview: handoff,
      };
    }

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(handoff, null, 2));

    setMilestone(bo, 'handoff-to-design-production', {
      status: 'complete',
      artifact_path: path.posix.join('clients', clientId, '07_delivery', 'brand-os-handoff.json'),
      blockers: [],
    });
    markHandoffComplete(bo);
    const nextStage = computeStage(bo);
    writeStage(bo, nextStage);
    const profilePath = await persist(PROJECT_ROOT, clientId, profile);
    const v2 = validate(profile);

    return {
      ok: true,
      action_taken: 'handoff_complete',
      client_id: clientId,
      signal: 'complete',
      severity: 'info',
      required_action: 'route client_id to design-production workspace',
      reason: `Brand OS handed off for "${clientId}"; direction ${bo.direction_locked_id}; ${brand.present.length} brand artifacts ready`,
      record_id: `${clientId}:brand-os:handoff`,
      artifact_path: path.posix.join('clients', clientId, '07_delivery', 'brand-os-handoff.json'),
      direction_locked_id: bo.direction_locked_id,
      handoff_scope: handoffScope,
      profile_path: profilePath,
      validation: v2,
    };
  },
};
