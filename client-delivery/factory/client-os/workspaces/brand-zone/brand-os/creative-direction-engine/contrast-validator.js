const fs = require('fs');
const path = require('path');

// Deterministic contrast validator for a batch of 3–5 direction cards.
//
// Current rules (v1):
// 1. Batch size in [3, 5].
// 2. Every card has a non-empty archetype.
// 3. Every card has a non-empty reference_set.
// 4. No two cards share an archetype.
// 5. No two cards share a reference_set.
// 6. Each card's banned-token count ≤ threshold (from blandness-filter/banned-words.json).
//
// Deeper per-axis contrast scoring (tone, visual, narrative, palette, typography) can be added
// here later once the catalogs are stabilized. The uniqueness rules are a sufficient proxy at v1.

const DEFAULT_THRESHOLD = 3;

function countBannedTokens(cardText, bannedTokens, contextBannedPhrases) {
  const text = cardText.toLowerCase();
  let count = 0;
  const hits = [];
  for (const token of bannedTokens) {
    const needle = token.toLowerCase();
    const re = new RegExp(`\\b${needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g');
    const matches = text.match(re);
    if (matches) {
      count += matches.length;
      hits.push({ token, matches: matches.length });
    }
  }
  for (const phrase of contextBannedPhrases || []) {
    const needle = phrase.toLowerCase();
    if (text.includes(needle)) {
      count += 1;
      hits.push({ token: phrase, matches: 1 });
    }
  }
  return { count, hits };
}

function flattenCard(card) {
  const parts = [
    card.concept_name,
    card.strategic_thesis,
    card.emotional_tone,
    card.visual_territory,
    card.website_direction,
    card.logo_direction,
    card.typography_direction,
    card.color_material_cues,
    card.sample_tagline_or_narrative,
    card.why_it_fits_this_builder,
    card.why_it_stands_out_in_market,
    card.who_this_wins,
    card.who_this_loses,
  ];
  return parts
    .map((p) => (typeof p === 'string' ? p : JSON.stringify(p || '')))
    .join(' ');
}

function loadBlandness() {
  const blandnessPath = path.join(__dirname, 'blandness-filter', 'banned-words.json');
  if (!fs.existsSync(blandnessPath)) {
    return { threshold_per_card: DEFAULT_THRESHOLD, banned_tokens: [], context_banned_phrases: [] };
  }
  try {
    return JSON.parse(fs.readFileSync(blandnessPath, 'utf8'));
  } catch {
    return { threshold_per_card: DEFAULT_THRESHOLD, banned_tokens: [], context_banned_phrases: [] };
  }
}

function validateBatch(cards) {
  const errors = [];
  const warnings = [];

  if (!Array.isArray(cards)) {
    errors.push('batch is not an array');
    return { ok: false, errors, warnings };
  }

  if (cards.length < 3 || cards.length > 5) {
    errors.push(`batch size ${cards.length} is outside [3, 5]`);
  }

  const seenArchetypes = new Map();
  const seenReferenceSets = new Map();
  const blandness = loadBlandness();
  const threshold = blandness.threshold_per_card ?? DEFAULT_THRESHOLD;
  const bannedTokens = blandness.banned_tokens || [];
  const contextBannedPhrases = blandness.context_banned_phrases || [];

  const cardFindings = [];

  for (let i = 0; i < cards.length; i += 1) {
    const card = cards[i] || {};
    const id = card.id || `index-${i}`;
    const finding = { id, archetype: card.archetype, reference_set: card.reference_set };

    if (!card.archetype) {
      errors.push(`card "${id}" missing archetype`);
    } else if (seenArchetypes.has(card.archetype)) {
      errors.push(
        `card "${id}" shares archetype "${card.archetype}" with card "${seenArchetypes.get(card.archetype)}"`
      );
    } else {
      seenArchetypes.set(card.archetype, id);
    }

    if (!card.reference_set) {
      errors.push(`card "${id}" missing reference_set`);
    } else if (seenReferenceSets.has(card.reference_set)) {
      errors.push(
        `card "${id}" shares reference_set "${card.reference_set}" with card "${seenReferenceSets.get(card.reference_set)}"`
      );
    } else {
      seenReferenceSets.set(card.reference_set, id);
    }

    const text = flattenCard(card);
    const { count, hits } = countBannedTokens(text, bannedTokens, contextBannedPhrases);
    finding.banned_token_count = count;
    finding.banned_token_hits = hits;
    if (count > threshold) {
      errors.push(
        `card "${id}" used ${count} banned tokens (threshold ${threshold}): ${hits.map((h) => h.token).join(', ')}`
      );
    } else if (count > 0) {
      warnings.push(
        `card "${id}" used ${count} banned tokens (under threshold ${threshold}): ${hits.map((h) => h.token).join(', ')}`
      );
    }

    cardFindings.push(finding);
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    card_findings: cardFindings,
    threshold,
    batch_size: cards.length,
    unique_archetypes: seenArchetypes.size,
    unique_reference_sets: seenReferenceSets.size,
  };
}

module.exports = {
  validateBatch,
  countBannedTokens,
  flattenCard,
  loadBlandness,
  DEFAULT_THRESHOLD,
};
