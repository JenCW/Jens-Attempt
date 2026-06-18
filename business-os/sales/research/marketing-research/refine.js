// LOCKED — deterministic module v1
'use strict';

const evalMarketingResearch = require('./eval.js');
const { djb2, pick, isNonEmptyString, isPlainObject } = require('../_lib/stub-deterministic.js');

const CHANNEL_POOL = [
  { name: 'Search (local + project intent)', notes: 'High-intent queries for builder + geography + budget band.' },
  { name: 'Referral & word of mouth', notes: 'Architects, past clients, trade partners drive qualified conversations.' },
  { name: 'Portfolio & visual proof', notes: 'Project galleries and process stories validate craft and timeline claims.' },
];

const SEGMENT_POOL = [
  { label: 'Lot-owned custom buyer', signals: 'Entitled or shovel-ready site; timeline pressure; design-led.' },
  { label: 'Design-first upgrader', signals: 'Remodel or teardown; comparing design-build vs architect-led GC.' },
];

const THEME_POOL = [
  { theme: 'Certainty & process', evidence: 'Repeated emphasis on milestones, allowances, and change control.' },
  { theme: 'Craft & materials', evidence: 'Finish level and supplier partnerships used as trust proxies.' },
];

const ACTION_POOL = [
  'Clarify primary conversion path (call vs form) on money pages.',
  'Align hero message with top segment pain (timeline vs design vs budget certainty).',
  'Publish 3 proof assets mapped to each audience segment.',
];

/**
 * @param {{ output: unknown, reason?: object }} args
 * @returns {Promise<object>}
 */
async function refineMarketingResearch({ output }) {
  const seed = djb2(String(JSON.stringify(output || {})));
  const base = isPlainObject(output) ? { ...output } : {};
  const cid = isNonEmptyString(base.client_id) ? base.client_id.trim() : 'unknown-client';
  const q = isNonEmptyString(base.query) ? base.query.trim() : 'marketing scope';

  const channels = validObjRows(base.channels, ['name', 'notes'], CHANNEL_POOL, seed);
  const audience_segments = validObjRows(base.audience_segments, ['label', 'signals'], SEGMENT_POOL, seed + 3);
  const themes = validObjRows(base.themes, ['theme', 'evidence'], THEME_POOL, seed + 5);
  const recommended_actions = stringArray(base.recommended_actions, ACTION_POOL, seed + 7, 3);

  const candidate = {
    client_id: cid,
    query: q,
    module: 'marketing-research',
    channels,
    audience_segments,
    themes,
    recommended_actions,
  };

  const check = await evalMarketingResearch({ output: candidate });
  if (!check.pass) {
    return candidate;
  }
  return candidate;
}

function validObjRows(existing, keys, pool, seed) {
  const out = [];
  if (Array.isArray(existing)) {
    for (let i = 0; i < existing.length; i += 1) {
      const row = existing[i];
      if (!isPlainObject(row)) {
        continue;
      }
      const built = {};
      let ok = true;
      for (let k = 0; k < keys.length; k += 1) {
        const key = keys[k];
        built[key] = isNonEmptyString(row[key]) ? String(row[key]).trim() : '';
        if (!isNonEmptyString(built[key])) {
          ok = false;
        }
      }
      if (ok) {
        out.push(built);
      }
    }
  }
  let s = seed;
  while (out.length < 1) {
    const template = pick(s, pool);
    out.push({ ...template });
    s += 1;
    if (s > seed + 30) {
      out.push({ ...pool[0] });
      break;
    }
  }
  return out;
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

module.exports = refineMarketingResearch;
