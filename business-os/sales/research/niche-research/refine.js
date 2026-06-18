// LOCKED — deterministic module v1
'use strict';

const evalNicheResearch = require('./eval.js');
const { djb2, pick, isNonEmptyString, isPlainObject } = require('../_lib/stub-deterministic.js');

const PERSONA_POOL = [
  { name: 'Principal-led buyer', behaviors: 'Visits job sites; weighs references and prior work over ads.' },
  { name: 'Dual-income household', behaviors: 'Time-boxed decisions; wants packaged milestones and clear ROI.' },
];

const FORCES_POOL = [
  'Permitting and jurisdiction timelines compress vendor selection windows.',
  'Labor and specialty trade availability shifts margin and schedule risk.',
  'Design-trend cycles pressure differentiation vs commodity builders.',
];

const LANGUAGE_POOL = [
  'design-build',
  'allowance',
  'change order',
  'entitlements',
  'custom residential',
];

/**
 * @param {{ output: unknown }} args
 * @returns {Promise<object>}
 */
async function refineNicheResearch({ output }) {
  const seed = djb2(String(JSON.stringify(output || {})));
  const base = isPlainObject(output) ? { ...output } : {};
  const cid = isNonEmptyString(base.client_id) ? base.client_id.trim() : 'unknown-client';
  const q = isNonEmptyString(base.query) ? base.query.trim() : 'niche scope';

  let niche_statement = isNonEmptyString(base.niche_statement)
    ? base.niche_statement.trim()
    : `Niche (stub): custom-home buyers in-scope for ${cid} — ${q.slice(0, 120)}`;

  const buyer_personas = [];
  if (Array.isArray(base.buyer_personas)) {
    for (let i = 0; i < base.buyer_personas.length; i += 1) {
      const p = base.buyer_personas[i];
      if (isPlainObject(p) && isNonEmptyString(p.name) && isNonEmptyString(p.behaviors)) {
        buyer_personas.push({ name: p.name.trim(), behaviors: p.behaviors.trim() });
      }
    }
  }
  let s = seed;
  while (buyer_personas.length < 1) {
    buyer_personas.push({ ...pick(s, PERSONA_POOL) });
    s += 1;
  }

  const market_forces = stringArray(base.market_forces, FORCES_POOL, seed + 2, 2);
  const language_bank = stringArray(base.language_bank, LANGUAGE_POOL, seed + 4, 3);

  return {
    client_id: cid,
    query: q,
    module: 'niche-research',
    niche_statement,
    buyer_personas,
    market_forces,
    language_bank,
  };
}

function stringArray(existing, pool, seed, minLen) {
  const out = [];
  if (Array.isArray(existing)) {
    for (let i = 0; i < existing.length; i += 1) {
      if (isNonEmptyString(existing[i])) {
        out.push(String(existing[i]).trim());
      }
    }
  }
  let s = seed;
  while (out.length < minLen) {
    const next = pick(s, pool);
    if (!out.includes(next)) {
      out.push(next);
    }
    s += 1;
    if (s > seed + 40) {
      out.push(pool[0]);
      break;
    }
  }
  return out;
}

module.exports = refineNicheResearch;
