const fs = require('fs');
const path = require('path');
const { requireClientId, getClientDir } = require('../../tools/_lib/client');
const {
  loadAndEnsure,
  incrementRegenerationRound,
  persist,
  REQUIRED_BRAND_ARTIFACTS,
  findArtifact,
} = require('../../tools/_lib/brand-os');
const { validateBatch } = require('../contrast-validator');

const ENGINE_DIR = path.resolve(__dirname, '..');

function loadCatalog(relativeDir, filename) {
  const p = path.join(ENGINE_DIR, relativeDir, filename);
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

function pickNFromCatalog(items, n, seed) {
  // Deterministic pick given a seed (client_id + regeneration_round). Rotates
  // through the list starting at seed-derived offset so consecutive regenerations
  // surface different archetypes/reference-sets instead of the same top-N.
  if (!Array.isArray(items) || items.length < n) return null;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  const offset = hash % items.length;
  const picked = [];
  for (let i = 0; i < n; i += 1) {
    picked.push(items[(offset + i) % items.length]);
  }
  return picked;
}

function blankCard({ id, archetype, referenceSet }) {
  return {
    id,
    concept_name: null,
    archetype: archetype.id,
    archetype_meta: {
      name: archetype.name,
      essence: archetype.essence,
      emotional_register: archetype.emotional_register,
      material_language: archetype.material_language,
      anti_patterns: archetype.anti_patterns,
    },
    reference_set: referenceSet.id,
    reference_set_meta: {
      name: referenceSet.name,
      vocabulary: referenceSet.vocabulary,
      page_rhythm: referenceSet.page_rhythm,
      anti_patterns: referenceSet.anti_patterns,
    },
    strategic_thesis: null,
    emotional_tone: null,
    visual_territory: null,
    website_direction: null,
    logo_direction: null,
    typography_direction: null,
    color_material_cues: null,
    sample_tagline_or_narrative: null,
    why_it_fits_this_builder: null,
    why_it_stands_out_in_market: null,
    who_this_wins: null,
    who_this_loses: null,
  };
}

module.exports = {
  description:
    'Creative Direction Engine — scaffold OR validate a batch of 3–5 direction cards for a client. Scaffold mode assigns a distinct archetype + reference_set per card (deterministic, regeneration-round aware) and writes direction-cards.json with empty content slots. Validate mode runs the contrast-validator against an existing direction-cards.json. Enforces 3–5 cap, max 2 regeneration rounds (configurable override), and archetype/reference-set uniqueness + blandness filter.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (lowercase-kebab-case)',
    },
    mode: {
      type: 'string',
      required: false,
      description: 'One of: "scaffold" (default) | "validate"',
    },
    n: {
      type: 'integer',
      required: false,
      description: 'Number of directions to generate. Range [3, 5]. Default 4. Ignored in validate mode.',
    },
    override_regeneration_cap: {
      type: 'boolean',
      required: false,
      description: 'If true, allow scaffold even after 2 prior regeneration rounds.',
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
    const mode = (params.mode || 'scaffold').trim();

    if (!['scaffold', 'validate'].includes(mode)) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-input',
        severity: 'error',
        required_action: 'use one of: scaffold | validate',
        reason: `unknown mode "${mode}"`,
        record_id: `${clientId}:brand-os:directions`,
      };
    }

    const cardsPath = path.join(
      getClientDir(PROJECT_ROOT, clientId),
      'brand',
      'direction-cards.json'
    );

    // ---------- VALIDATE MODE ----------
    if (mode === 'validate') {
      if (!fs.existsSync(cardsPath)) {
        return {
          ok: false,
          action_taken: 'rejected',
          client_id: clientId,
          signal: 'no-cards',
          severity: 'error',
          required_action: 'run with mode=scaffold first, then fill cards, then validate',
          reason: 'no direction-cards.json found to validate',
          record_id: `${clientId}:brand-os:directions:validate`,
        };
      }
      let batch;
      try {
        batch = JSON.parse(fs.readFileSync(cardsPath, 'utf8'));
      } catch (err) {
        return {
          ok: false,
          action_taken: 'rejected',
          client_id: clientId,
          signal: 'parse-error',
          severity: 'error',
          required_action: 'fix direction-cards.json JSON',
          reason: `parse error: ${err.message}`,
          record_id: `${clientId}:brand-os:directions:validate`,
        };
      }
      const report = validateBatch(batch.cards || []);
      return {
        ok: report.ok,
        action_taken: 'validated',
        client_id: clientId,
        signal: report.ok ? 'pass' : 'fail',
        severity: report.ok ? 'info' : 'error',
        required_action: report.ok
          ? 'proceed to jen-review'
          : `resolve ${report.errors.length} error(s); regenerate or refill`,
        reason: report.ok
          ? `batch of ${report.batch_size} cards passed contrast + blandness checks`
          : report.errors.join('; '),
        record_id: `${clientId}:brand-os:directions:validate`,
        report,
      };
    }

    // ---------- SCAFFOLD MODE ----------
    // Strategy must be approved before we generate directions.
    const strategyApprovedPath = findArtifact(PROJECT_ROOT, clientId, 'brand', 'strategy-approved');
    if (!strategyApprovedPath) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'gate-refused',
        severity: 'error',
        required_action:
          'approve strategy first: synthesize-strategy → fill strategy-draft.json → write strategy-approved.* → record cdf.brand.strategy-approved=complete',
        reason: 'no strategy-approved.* found under clients/{id}/brand/',
        record_id: `${clientId}:brand-os:directions:scaffold`,
      };
    }

    const n = params.n === undefined ? 4 : Number(params.n);
    if (!Number.isInteger(n) || n < 3 || n > 5) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-input',
        severity: 'error',
        required_action: 'pass n between 3 and 5 (default 4)',
        reason: `n=${params.n} is outside [3, 5]`,
        record_id: `${clientId}:brand-os:directions:scaffold`,
      };
    }

    const archetypeCatalog = loadCatalog('archetypes', 'catalog.json');
    const referenceSetCatalog = loadCatalog('reference-sets', 'catalog.json');
    if (!archetypeCatalog || !referenceSetCatalog) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'missing-catalog',
        severity: 'error',
        required_action: 'restore creative-direction-engine/archetypes/catalog.json and reference-sets/catalog.json',
        reason: 'archetype or reference-set catalog missing/invalid',
        record_id: `${clientId}:brand-os:directions:scaffold`,
      };
    }

    const profile = await loadAndEnsure(PROJECT_ROOT, clientId);
    const bo = profile.brand_os;
    const priorRounds = bo.regeneration_rounds || 0;

    if (priorRounds >= 2 && params.override_regeneration_cap !== true) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'regen-cap-reached',
        severity: 'warn',
        required_action:
          'lock a direction OR pass override_regeneration_cap=true to scaffold another round',
        reason: `${priorRounds} regeneration rounds already recorded (cap = 2)`,
        record_id: `${clientId}:brand-os:directions:scaffold`,
      };
    }

    const nextRound = priorRounds + 1;
    const seed = `${clientId}:round-${nextRound}`;
    const archetypes = pickNFromCatalog(archetypeCatalog.archetypes, n, seed);
    const referenceSets = pickNFromCatalog(referenceSetCatalog.reference_sets, n, seed + ':refs');

    if (!archetypes || !referenceSets) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'catalog-too-small',
        severity: 'error',
        required_action: `ensure catalogs contain at least ${n} entries each`,
        reason: 'archetype or reference-set catalog has fewer entries than n',
        record_id: `${clientId}:brand-os:directions:scaffold`,
      };
    }

    const cards = [];
    for (let i = 0; i < n; i += 1) {
      cards.push(
        blankCard({
          id: `dir-${String(i + 1).padStart(3, '0')}`,
          archetype: archetypes[i],
          referenceSet: referenceSets[i],
        })
      );
    }

    const output = {
      version: 1,
      client_id: clientId,
      scaffolded_at: new Date().toISOString(),
      regeneration_round: nextRound,
      n,
      source_inputs: {
        strategy_approved_path: strategyApprovedPath,
        archetype_catalog_version: archetypeCatalog.version || 1,
        reference_set_catalog_version: referenceSetCatalog.version || 1,
      },
      cards,
      notes:
        'All card fields are empty. The orchestrator (Claude) fills each card from the approved strategy + the assigned archetype_meta + reference_set_meta. After filling, run this tool again with mode=validate to run the contrast-validator + blandness filter.',
    };

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'preview',
        severity: 'info',
        required_action: 'run again without dryRun to persist the scaffold',
        reason: `would scaffold ${n} cards (round ${nextRound})`,
        record_id: `${clientId}:brand-os:directions:scaffold`,
        output_preview: output,
      };
    }

    fs.mkdirSync(path.dirname(cardsPath), { recursive: true });
    fs.writeFileSync(cardsPath, JSON.stringify(output, null, 2));
    incrementRegenerationRound(bo);
    await persist(PROJECT_ROOT, clientId, profile);

    return {
      ok: true,
      action_taken: 'directions_scaffolded',
      client_id: clientId,
      signal: 'awaiting-fill',
      severity: 'info',
      required_action:
        'orchestrator fills the card content from the approved strategy, then runs mode=validate',
      reason: `scaffolded ${n} direction cards for round ${nextRound}`,
      record_id: `${clientId}:brand-os:directions:scaffold`,
      artifact_path: path.posix.join('clients', clientId, 'brand', 'direction-cards.json'),
      regeneration_round: nextRound,
      archetypes_assigned: archetypes.map((a) => a.id),
      reference_sets_assigned: referenceSets.map((r) => r.id),
    };
  },
};
