// LOCKED — deterministic module v1
'use strict';

const evalResearch = require('./eval.js');

const SERVICE_CATALOG = [
  'Custom residential design',
  'Project estimating',
  'Site feasibility',
  'Construction management',
  'Design development',
];

const COMPETITOR_NAMES = [
  'Regional Builder Alpha',
  'Regional Builder Beta',
  'Design-build Collective',
  'Local spec builder',
];

const MARKETS = ['Custom homes', 'Residential infill', 'Luxury spec', 'Remodel & addition'];

const KEY_MESSAGE_POOL = [
  'Local expertise',
  'Transparent pricing',
  'Design-led builds',
  'Proven process',
  'Single point of accountability',
];

function djb2(str) {
  let hash = 5381;
  const s = String(str);
  for (let i = 0; i < s.length; i += 1) {
    hash = ((hash << 5) + hash) ^ s.charCodeAt(i);
  }
  return hash >>> 0;
}

function pick(seed, arr) {
  return arr[seed % arr.length];
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function normalizeServices(seed, existing) {
  const out = [];
  if (Array.isArray(existing)) {
    for (let i = 0; i < existing.length; i += 1) {
      if (isNonEmptyString(existing[i])) {
        out.push(String(existing[i]).trim());
      }
    }
  }
  let s = seed;
  while (out.length < 3) {
    const next = pick(s, SERVICE_CATALOG);
    if (!out.includes(next)) {
      out.push(next);
    }
    s += 1;
    if (s > seed + 20) {
      out.push(SERVICE_CATALOG[0]);
      break;
    }
  }
  return out;
}

function normalizeKeyMessages(seed, existing) {
  const out = [];
  if (isPlainObject(existing) && Array.isArray(existing.key_messages)) {
    for (let i = 0; i < existing.key_messages.length; i += 1) {
      if (isNonEmptyString(existing.key_messages[i])) {
        const msg = String(existing.key_messages[i]).trim();
        if (!out.includes(msg)) {
          out.push(msg);
        }
      }
    }
  }
  let s = seed;
  while (out.length < 2) {
    const next = pick(s, KEY_MESSAGE_POOL);
    if (!out.includes(next)) {
      out.push(next);
    }
    s += 1;
    if (s > seed + 30) {
      for (let j = 0; j < KEY_MESSAGE_POOL.length; j += 1) {
        if (!out.includes(KEY_MESSAGE_POOL[j])) {
          out.push(KEY_MESSAGE_POOL[j]);
          break;
        }
      }
      break;
    }
  }
  return out;
}

function normalizeCompetitors(seed, clientId, existing) {
  const out = [];
  if (Array.isArray(existing)) {
    for (let i = 0; i < existing.length; i += 1) {
      const c = existing[i];
      if (isPlainObject(c)) {
        const name = isNonEmptyString(c.name) ? String(c.name).trim() : '';
        const notes = isNonEmptyString(c.positioning_notes)
          ? String(c.positioning_notes).trim()
          : '';
        if (name && notes) {
          out.push({ name, positioning_notes: notes });
        }
      }
    }
  }
  let s = seed;
  while (out.length < 2) {
    const name = pick(s, COMPETITOR_NAMES);
    const axis = pick(s + 3, ['price', 'timeline', 'design depth', 'geographic coverage']);
    const notes = `Competes on ${axis} versus ${String(clientId)} in overlapping buyer segments (stub).`;
    const exists = out.some((x) => x.name === name);
    if (!exists) {
      out.push({ name, positioning_notes: notes });
    }
    s += 7;
  }
  return out;
}

/**
 * @param {{ output: unknown, context?: object, reason?: { reason?: string } }} args
 * @returns {Promise<object>}
 */
async function refineResearch({ output, reason }) {
  const base = isPlainObject(output) ? { ...output } : {};
  const clientId = isNonEmptyString(base.client_id) ? String(base.client_id).trim() : 'unknown-client';
  const query = isNonEmptyString(base.query) ? String(base.query).trim() : 'unspecified research scope';
  const seed = djb2(`${clientId}::${query}::refine::${reason && reason.reason ? reason.reason : ''}`);

  const company = isPlainObject(base.company) ? { ...base.company } : {};
  if (!isNonEmptyString(company.name)) {
    company.name = `Client ${clientId}`;
  }
  if (!isNonEmptyString(company.summary)) {
    company.summary = `Research scope (deterministic stub): ${query.slice(0, 280)}`;
  }
  if (!isNonEmptyString(company.primary_market)) {
    company.primary_market = pick(seed, MARKETS);
  }

  const services = normalizeServices(seed + 11, base.services);

  const positioning = isPlainObject(base.positioning) ? { ...base.positioning } : {};
  if (!isNonEmptyString(positioning.value_proposition)) {
    positioning.value_proposition = `Positioning stub for ${clientId}: differentiated delivery aligned to "${query.slice(0, 120)}".`;
  }
  positioning.key_messages = normalizeKeyMessages(seed + 19, { key_messages: positioning.key_messages });

  const competitors = normalizeCompetitors(seed + 29, clientId, base.competitors);

  const refined = {
    client_id: clientId,
    query,
    company,
    services,
    positioning,
    competitors,
    _refined: true,
    _refine_reason: reason && reason.reason ? String(reason.reason) : 'validation_failed',
  };

  const check = await evalResearch({ output: refined });
  if (!check.pass) {
    const err = new Error(`refine_failed_still_invalid:${check.reason || 'unknown'}`);
    throw err;
  }

  return refined;
}

module.exports = refineResearch;
