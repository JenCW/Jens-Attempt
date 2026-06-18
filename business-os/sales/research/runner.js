// LOCKED — deterministic module v1
'use strict';

const fs = require('fs');
const path = require('path');

const evalResearch = require('./eval.js');
const refineResearch = require('./refine.js');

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

const FOCUS_WORDS = ['quality', 'speed', 'certainty', 'craft', 'transparency'];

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

function isSafeClientId(value) {
  const text = String(value || '');
  return !text.includes('../') && !text.includes('/') && !text.includes('\\');
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Deterministic structured research (stub — no external APIs).
 * @param {string} client_id
 * @param {string} query
 * @returns {object}
 */
function buildResearchPayload(client_id, query) {
  const cid = String(client_id).trim();
  const q = String(query).trim();
  const seed = djb2(`${cid}::${q}`);

  const services = [
    pick(seed + 1, SERVICE_CATALOG),
    pick(seed + 2, SERVICE_CATALOG),
    pick(seed + 3, SERVICE_CATALOG),
  ];
  const uniqueServices = [];
  for (let i = 0; i < services.length; i += 1) {
    if (!uniqueServices.includes(services[i])) {
      uniqueServices.push(services[i]);
    }
  }
  if (uniqueServices.length < 1) {
    uniqueServices.push(SERVICE_CATALOG[0]);
  }

  const compA = pick(seed + 7, COMPETITOR_NAMES);
  let compB = pick(seed + 9, COMPETITOR_NAMES);
  if (compB === compA) {
    compB = pick(seed + 17, COMPETITOR_NAMES);
  }

  return {
    client_id: cid,
    query: q,
    company: {
      name: `Client ${cid}`,
      summary: `Research scope (deterministic stub): ${q.slice(0, 280)}`,
      primary_market: pick(seed, MARKETS),
    },
    services: uniqueServices,
    positioning: {
      value_proposition: `Delivering ${pick(seed + 4, FOCUS_WORDS)} for ${cid} prospects aligned to the stated scope.`,
      key_messages: [pick(seed + 5, KEY_MESSAGE_POOL), pick(seed + 6, KEY_MESSAGE_POOL)],
    },
    competitors: [
      {
        name: compA,
        positioning_notes: `Competes on ${pick(seed + 8, ['price', 'timeline', 'design depth'])} in overlapping segments (stub).`,
      },
      {
        name: compB,
        positioning_notes: `Alternative positioning focused on ${pick(seed + 10, ['volume', 'customization', 'geographic coverage'])} (stub).`,
      },
    ],
  };
}

/**
 * @param {{ client_id: string, query: string, projectRoot?: string }} input
 * @returns {Promise<{ ok: boolean, target_path: string }>}
 */
async function run({ client_id, query, projectRoot }) {
  if (!isNonEmptyString(client_id)) {
    throw new Error('client_id is required');
  }
  if (!isNonEmptyString(query)) {
    throw new Error('query is required');
  }
  if (!isSafeClientId(client_id)) {
    throw new Error('client_id contains invalid path characters');
  }

  const projectRootResolved = projectRoot
    ? path.resolve(projectRoot)
    : path.resolve(__dirname, '..', '..');

  const cid = String(client_id).trim();
  const relativeTarget = path.posix.join('clients', cid, 'research', 'research.json');
  const absoluteTarget = path.join(projectRootResolved, 'clients', cid, 'research', 'research.json');

  const absoluteClientRoot = path.normalize(path.join(projectRootResolved, 'clients', cid));
  const normalizedFile = path.normalize(absoluteTarget);
  if (!normalizedFile.startsWith(absoluteClientRoot + path.sep) && normalizedFile !== absoluteClientRoot) {
    throw new Error('target path escapes clients/{client_id}/');
  }

  let payload = buildResearchPayload(client_id, query);

  let firstEval = await evalResearch({ output: payload });
  if (!firstEval.pass) {
    payload = await refineResearch({
      output: payload,
      reason: firstEval,
    });
  }

  const secondEval = await evalResearch({ output: payload });
  if (!secondEval.pass) {
    throw new Error(`research_eval_failed_after_refine:${secondEval.reason || 'unknown'}`);
  }

  try {
    fs.mkdirSync(path.dirname(absoluteTarget), { recursive: true });
    fs.writeFileSync(absoluteTarget, JSON.stringify(payload, null, 2), 'utf8');
  } catch (error) {
    console.error(String(error));
    throw error;
  }

  return {
    ok: true,
    target_path: relativeTarget,
  };
}

module.exports = {
  run,
  buildResearchPayload,
};
