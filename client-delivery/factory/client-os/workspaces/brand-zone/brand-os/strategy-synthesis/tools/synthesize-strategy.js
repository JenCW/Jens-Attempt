const fs = require('fs');
const path = require('path');
const { requireClientId, getClientDir } = require('../../tools/_lib/client');
const {
  checkIntake,
  checkResearchInputs,
} = require('../../tools/_lib/brand-os');

// 9 strategy fields. The canonical docs/branding-os.md § Strategy Layer names 8 outputs
// (positioning, differentiator, tone, tagline, personality, visual direction, offer framing,
// trust signals). Of those, tone + personality live in the downstream voice-personality.*
// artifact, and visual direction is produced by the Creative Direction Engine. So this list
// captures the remaining 5 canonical fields plus 4 workspace-specific additions.
const STRATEGY_FIELDS = [
  'positioning',
  'differentiator',
  'tagline_direction',
  'trust_signals',
  'offer_framing',
  'audience_tension',
  'market_gap',
  'brand_promise',
  'messaging_hierarchy',
];

function blankStrategy() {
  return {
    positioning: null,
    differentiator: null,
    tagline_direction: null,
    trust_signals: null,
    offer_framing: {
      name: null,
      shape: null,
      price_model: null,
    },
    audience_tension: null,
    market_gap: null,
    brand_promise: null,
    messaging_hierarchy: {
      primary_message: null,
      pillars: [
        { name: null, proof: [] },
        { name: null, proof: [] },
        { name: null, proof: [] },
      ],
    },
  };
}

module.exports = {
  description:
    'Assemble intake + research into a strategy-draft.json schema for a client. Validates gate preconditions (all 11 intake topics, 3 research inputs). Writes empty strategy slots for the 7 required fields; the orchestrator (Claude) fills them from the assembled inputs. Does NOT auto-advance the milestone.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (lowercase-kebab-case)',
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

    const intake = checkIntake(PROJECT_ROOT, clientId);
    const research = checkResearchInputs(PROJECT_ROOT, clientId);

    const missing_inputs = [];
    if (!intake.all_required_present) {
      missing_inputs.push(...intake.missing.map((t) => `intake:${t}`));
    }
    if (!research.all_required_present) {
      missing_inputs.push(...research.missing.map((r) => `research:${r}`));
    }

    if (missing_inputs.length > 0) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'gate-refused',
        severity: 'error',
        required_action: `provide missing inputs: ${missing_inputs.join(', ')}`,
        reason: `cannot synthesize strategy — ${missing_inputs.length} input(s) missing`,
        record_id: `${clientId}:brand-os:strategy-synthesis`,
        missing_inputs,
      };
    }

    const now = new Date().toISOString();
    const output = {
      version: 1,
      client_id: clientId,
      drafted_at: now,
      approved: false,
      source_inputs: {
        intake_path: path.posix.join('clients', clientId, 'brand', 'intake.json'),
        research_inputs: research.present.map((p) => p.path),
      },
      strategy: blankStrategy(),
      required_fields: STRATEGY_FIELDS,
      synthesis_notes:
        'The 7 strategy fields are empty slots. The orchestrator (Claude) fills them from the assembled intake + research, then this file is reviewed and approved by Jen. Every field should cite the intake/research source it was derived from under strategy.<field>.trace.',
    };

    const outPath = path.join(
      getClientDir(PROJECT_ROOT, clientId),
      'brand',
      'strategy-draft.json'
    );

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'preview',
        severity: 'info',
        required_action: 'run again without dryRun to persist the empty-slot schema',
        reason: `would write strategy-draft.json with ${STRATEGY_FIELDS.length} empty slots`,
        record_id: `${clientId}:brand-os:strategy-synthesis`,
        output_preview: output,
      };
    }

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(output, null, 2));

    return {
      ok: true,
      action_taken: 'strategy_draft_scaffolded',
      client_id: clientId,
      signal: 'awaiting-synthesis',
      severity: 'info',
      required_action:
        'orchestrator fills the 7 strategy fields from intake + research, then Jen approves via record-brand-os-milestone (strategy-approved=complete)',
      reason: 'wrote strategy-draft.json with all 7 slots empty and provenance pointers',
      record_id: `${clientId}:brand-os:strategy-synthesis`,
      artifact_path: path.posix.join('clients', clientId, 'brand', 'strategy-draft.json'),
      required_fields: STRATEGY_FIELDS,
    };
  },
};
