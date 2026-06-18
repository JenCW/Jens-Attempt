// LOCKED — deterministic module v1
'use strict';

const { djb2, pick, isNonEmptyString, isPlainObject } = require('../_lib/stub-deterministic.js');

const COMPETITOR_NAMES = [
  'Regional Builder Alpha',
  'Regional Builder Beta',
  'Design-build Collective',
  'Local spec builder',
];

const POSITIONING = [
  'Competes on speed-to-occupancy and plan repetition.',
  'Competes on design depth and architect-led process.',
  'Competes on geographic coverage and volume trades.',
];

const DIFFERENTIATORS = [
  'Strong production cadence; weaker one-off customization story.',
  'Premium finishes narrative; higher baseline price expectation.',
  'Broad footprint; thinner principal involvement on small jobs.',
];

const WATCHOUTS = [
  'May undercut on headline price; verify allowance discipline.',
  'Longer design cycles; align on decision gates early.',
  'Schedule risk when specialty trades are shared across regions.',
];

/**
 * @param {{ output: unknown }} args
 * @returns {Promise<object>}
 */
async function refineCompetitiveAnalysis({ output }) {
  const seed = djb2(String(JSON.stringify(output || {})));
  const base = isPlainObject(output) ? { ...output } : {};
  const cid = isNonEmptyString(base.client_id) ? base.client_id.trim() : 'unknown-client';
  const q = isNonEmptyString(base.query) ? base.query.trim() : 'competitive scope';

  let landscape_summary = isNonEmptyString(base.landscape_summary)
    ? base.landscape_summary.trim()
    : `Competitive landscape (stub) for ${cid}: overlapping builders and design-build firms serving the same buyer for: ${q.slice(0, 120)}`;

  const competitors = [];
  if (Array.isArray(base.competitors)) {
    for (let i = 0; i < base.competitors.length; i += 1) {
      const c = base.competitors[i];
      if (!isPlainObject(c)) {
        continue;
      }
      const row = {
        name: isNonEmptyString(c.name) ? c.name.trim() : '',
        positioning: isNonEmptyString(c.positioning) ? c.positioning.trim() : '',
        differentiators: isNonEmptyString(c.differentiators) ? c.differentiators.trim() : '',
        watchouts: isNonEmptyString(c.watchouts) ? c.watchouts.trim() : '',
      };
      if (
        isNonEmptyString(row.name) &&
        isNonEmptyString(row.positioning) &&
        isNonEmptyString(row.differentiators) &&
        isNonEmptyString(row.watchouts)
      ) {
        competitors.push(row);
      }
    }
  }
  let s = seed;
  while (competitors.length < 2) {
    competitors.push({
      name: pick(s, COMPETITOR_NAMES),
      positioning: pick(s + 1, POSITIONING),
      differentiators: pick(s + 2, DIFFERENTIATORS),
      watchouts: pick(s + 3, WATCHOUTS),
    });
    s += 4;
    if (s > seed + 40) {
      break;
    }
  }

  return {
    client_id: cid,
    query: q,
    module: 'competitive-analysis',
    landscape_summary,
    competitors,
  };
}

module.exports = refineCompetitiveAnalysis;
