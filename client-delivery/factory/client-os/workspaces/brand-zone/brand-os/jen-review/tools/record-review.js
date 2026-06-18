const fs = require('fs');
const path = require('path');
const { requireClientId, getClientDir } = require('../../tools/_lib/client');

const VALID_ACTIONS = ['hits', 'push', 'kill', 'combine_with', 'notes'];

function loadCards(PROJECT_ROOT, clientId) {
  const p = path.join(getClientDir(PROJECT_ROOT, clientId), 'brand', 'direction-cards.json');
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

module.exports = {
  description:
    'Record Jen\'s review of the direction card batch. Each card must have at least one action (hits | push | kill | combine_with | notes). combine_with values must reference an existing card id. Writes jen-review.json and signals whether regeneration was requested.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (lowercase-kebab-case)',
    },
    review: {
      type: 'object',
      required: true,
      description:
        'Review payload. { regeneration_requested: boolean, regeneration_reason?: string, cards: [{ id, actions, combine_with?, notes? }] }',
    },
    reviewer: {
      type: 'string',
      required: false,
      description: 'Default "jen"',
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
    const review = params.review || {};
    const reviewer = String(params.reviewer || 'jen');

    const batch = loadCards(PROJECT_ROOT, clientId);
    if (!batch) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'no-cards',
        severity: 'error',
        required_action: 'generate direction cards first (creative-direction-engine)',
        reason: 'no direction-cards.json found',
        record_id: `${clientId}:brand-os:jen-review`,
      };
    }

    const cardIds = new Set((batch.cards || []).map((c) => c.id));
    const errors = [];

    if (!Array.isArray(review.cards)) {
      errors.push('review.cards must be an array');
    } else {
      const reviewedIds = new Set();
      for (const entry of review.cards) {
        if (!entry || typeof entry !== 'object') {
          errors.push('each review.cards entry must be an object');
          continue;
        }
        if (!entry.id || !cardIds.has(entry.id)) {
          errors.push(`unknown card id "${entry.id}" (not in direction-cards.json)`);
          continue;
        }
        reviewedIds.add(entry.id);
        const actions = Array.isArray(entry.actions) ? entry.actions : [];
        if (actions.length === 0) {
          errors.push(`card "${entry.id}" has no actions`);
        }
        for (const a of actions) {
          if (!VALID_ACTIONS.includes(a)) {
            errors.push(`card "${entry.id}" has invalid action "${a}"`);
          }
        }
        if (actions.includes('combine_with')) {
          const target = entry.combine_with;
          if (!target || !cardIds.has(target)) {
            errors.push(`card "${entry.id}" combine_with references unknown id "${target}"`);
          } else if (target === entry.id) {
            errors.push(`card "${entry.id}" cannot combine_with itself`);
          }
        }
      }
      for (const id of cardIds) {
        if (!reviewedIds.has(id)) {
          errors.push(`card "${id}" has no recorded review`);
        }
      }
    }

    if (errors.length > 0) {
      return {
        ok: false,
        action_taken: 'rejected',
        client_id: clientId,
        signal: 'invalid-review',
        severity: 'error',
        required_action: 'fix review payload and retry',
        reason: `${errors.length} review error(s)`,
        record_id: `${clientId}:brand-os:jen-review`,
        errors,
      };
    }

    const output = {
      version: 1,
      client_id: clientId,
      reviewed_at: new Date().toISOString(),
      reviewer,
      direction_cards_path: path.posix.join('clients', clientId, 'brand', 'direction-cards.json'),
      regeneration_requested: review.regeneration_requested === true,
      regeneration_reason: review.regeneration_reason || null,
      cards: review.cards.map((c) => ({
        id: c.id,
        actions: c.actions,
        combine_with: c.combine_with || null,
        notes: c.notes || null,
      })),
    };

    const outPath = path.join(
      getClientDir(PROJECT_ROOT, clientId),
      'brand',
      'jen-review.json'
    );

    if (dryRun) {
      return {
        ok: true,
        action_taken: 'dry_run',
        client_id: clientId,
        signal: 'preview',
        severity: 'info',
        required_action: 'run again without dryRun to persist',
        reason: `would write jen-review.json (${review.cards.length} cards, regen=${output.regeneration_requested})`,
        record_id: `${clientId}:brand-os:jen-review`,
        output_preview: output,
      };
    }

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(output, null, 2));

    const hitsCount = output.cards.filter((c) => c.actions.includes('hits')).length;

    return {
      ok: true,
      action_taken: 'review_recorded',
      client_id: clientId,
      signal: output.regeneration_requested ? 'regenerate-requested' : 'ready-for-presentation',
      severity: 'info',
      required_action: output.regeneration_requested
        ? 'loop back to generate-directions (mode=scaffold); counter will tick — max 2 total rounds'
        : `proceed to client-presentation; Jen marked ${hitsCount} card(s) as "hits"`,
      reason: `recorded review of ${output.cards.length} cards; regeneration_requested=${output.regeneration_requested}`,
      record_id: `${clientId}:brand-os:jen-review`,
      artifact_path: path.posix.join('clients', clientId, 'brand', 'jen-review.json'),
      regeneration_requested: output.regeneration_requested,
      hits_count: hitsCount,
    };
  },
};
