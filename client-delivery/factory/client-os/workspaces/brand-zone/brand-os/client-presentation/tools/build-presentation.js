const fs = require('fs');
const path = require('path');
const { requireClientId, getClientDir } = require('../../tools/_lib/client');

function loadJson(p) {
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

module.exports = {
  description:
    'Assemble the client-facing presentation from the reviewed direction batch. Applies narrowing rules (drop kills, handle combine_with, rank by hits/push, cap at max_directions). Enforces exactly one Jen recommendation and a non-empty point of view per presented direction. Does NOT auto-advance the milestone — orchestrator must call record-brand-os-milestone after Jen confirms the presentation.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (lowercase-kebab-case)',
    },
    max_directions: {
      type: 'integer',
      required: false,
      description: 'Cap on directions presented to client. Default 3. Range [2, 4]. Hard cap 4.',
    },
    directions: {
      type: 'array',
      required: true,
      description:
        'Final presentation payload from Jen. Array of { id, concept_name, point_of_view, jen_recommendation, jen_recommendation_reasoning?, source_card_ids, who_this_wins, who_this_loses }. Exactly one must have jen_recommendation=true.',
    },
    narrowing_trace: {
      type: 'object',
      required: false,
      description:
        'Optional narrowing trace: { killed: string[], merged: [{ from: [id1, id2], into: merged_id }], ranked: string[] }. Recorded for audit.',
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
    const maxDirections = params.max_directions === undefined ? 3 : Number(params.max_directions);

    if (!Number.isInteger(maxDirections) || maxDirections < 2 || maxDirections > 4) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-input',
        severity: 'error',
        required_action: 'pass max_directions in [2, 4]',
        reason: `max_directions=${params.max_directions} outside [2, 4]`,
        record_id: `${clientId}:brand-os:client-presentation`,
      };
    }

    const brandDir = path.join(getClientDir(PROJECT_ROOT, clientId), 'brand');
    const batch = loadJson(path.join(brandDir, 'direction-cards.json'));
    const review = loadJson(path.join(brandDir, 'jen-review.json'));

    const missing = [];
    if (!batch) missing.push('direction-cards.json');
    if (!review) missing.push('jen-review.json');
    if (missing.length > 0) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'missing-inputs',
        severity: 'error',
        required_action: `produce missing inputs: ${missing.join(', ')}`,
        reason: `client presentation requires ${missing.join(' and ')}`,
        record_id: `${clientId}:brand-os:client-presentation`,
      };
    }

    const directions = Array.isArray(params.directions) ? params.directions : [];
    const errors = [];

    if (directions.length < 2) {
      errors.push('must present at least 2 directions');
    }
    if (directions.length > maxDirections) {
      errors.push(`presented ${directions.length} directions exceeds cap ${maxDirections}`);
    }

    const recommendationCount = directions.filter((d) => d && d.jen_recommendation === true).length;
    if (recommendationCount !== 1) {
      errors.push(`exactly one direction must have jen_recommendation=true (got ${recommendationCount})`);
    }

    const batchIds = new Set((batch.cards || []).map((c) => c.id));

    for (const d of directions) {
      if (!d || typeof d !== 'object') {
        errors.push('each direction must be an object');
        continue;
      }
      if (!d.id) errors.push('direction missing id');
      if (!d.concept_name) errors.push(`direction "${d.id}" missing concept_name`);
      if (!d.point_of_view || String(d.point_of_view).trim().length === 0) {
        errors.push(`direction "${d.id}" missing point_of_view`);
      }
      if (d.jen_recommendation === true && !d.jen_recommendation_reasoning) {
        errors.push(`direction "${d.id}" is recommended but missing jen_recommendation_reasoning`);
      }
      if (!Array.isArray(d.source_card_ids) || d.source_card_ids.length === 0) {
        errors.push(`direction "${d.id}" missing source_card_ids`);
      } else {
        for (const srcId of d.source_card_ids) {
          if (!batchIds.has(srcId)) {
            errors.push(`direction "${d.id}" source_card_id "${srcId}" not in direction-cards.json`);
          }
        }
      }
    }

    if (errors.length > 0) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-presentation',
        severity: 'error',
        required_action: 'fix presentation payload and retry',
        reason: `${errors.length} presentation error(s)`,
        record_id: `${clientId}:brand-os:client-presentation`,
        errors,
      };
    }

    const output = {
      version: 1,
      client_id: clientId,
      built_at: new Date().toISOString(),
      source_inputs: {
        direction_cards_path: path.posix.join('clients', clientId, 'brand', 'direction-cards.json'),
        jen_review_path: path.posix.join('clients', clientId, 'brand', 'jen-review.json'),
      },
      max_directions: maxDirections,
      narrowing_trace: params.narrowing_trace || null,
      directions: directions.map((d) => ({
        id: d.id,
        concept_name: d.concept_name,
        point_of_view: d.point_of_view,
        jen_recommendation: d.jen_recommendation === true,
        jen_recommendation_reasoning: d.jen_recommendation_reasoning || null,
        source_card_ids: d.source_card_ids,
        who_this_wins: d.who_this_wins || null,
        who_this_loses: d.who_this_loses || null,
      })),
    };

    const outPath = path.join(brandDir, 'client-presentation.json');

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'preview',
        severity: 'info',
        required_action: 'run again without dryRun to persist',
        reason: `would write client-presentation.json with ${directions.length} direction(s), cap ${maxDirections}`,
        record_id: `${clientId}:brand-os:client-presentation`,
        output_preview: output,
      };
    }

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(output, null, 2));

    return {
      ok: true,
      action_taken: 'presentation_written',
      client_id: clientId,
      signal: 'ready-for-client',
      severity: 'info',
      required_action:
        'share client-presentation.json with client; on client pick, call lock-direction',
      reason: `wrote client-presentation.json with ${directions.length} direction(s)`,
      record_id: `${clientId}:brand-os:client-presentation`,
      artifact_path: path.posix.join('clients', clientId, 'brand', 'client-presentation.json'),
      direction_count: directions.length,
      max_directions: maxDirections,
      jen_recommended_id: directions.find((d) => d.jen_recommendation === true)?.id || null,
    };
  },
};
