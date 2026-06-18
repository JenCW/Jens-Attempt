// LOCKED — deterministic module v1
'use strict';

const fs = require('fs');
const path = require('path');
const {
  djb2,
  pick,
  isNonEmptyString,
  isSafeClientId,
  projectRootDefault,
  assertTargetUnderClient,
} = require('../_lib/stub-deterministic.js');
const evalNicheResearch = require('./eval.js');
const refineNicheResearch = require('./refine.js');

const PERSONA_POOL = [
  { name: 'Principal-led buyer', behaviors: 'Visits job sites; weighs references and prior work over ads.' },
  { name: 'Dual-income household', behaviors: 'Time-boxed decisions; wants packaged milestones and clear ROI.' },
];

const FORCES_POOL = [
  'Permitting and jurisdiction timelines compress vendor selection windows.',
  'Labor and specialty trade availability shifts margin and schedule risk.',
];

const LANGUAGE_POOL = ['design-build', 'allowance', 'change order', 'entitlements', 'custom residential'];

function buildPayload(client_id, query) {
  const cid = String(client_id).trim();
  const q = String(query).trim();
  const seed = djb2(`${cid}::niche::${q}`);
  return {
    client_id: cid,
    query: q,
    module: 'niche-research',
    niche_statement: `Custom residential niche for ${cid}: high-trust buyers seeking clarity on scope, schedule, and investment for: ${q.slice(0, 200)}`,
    buyer_personas: [{ ...pick(seed, PERSONA_POOL) }, { ...pick(seed + 1, PERSONA_POOL) }],
    market_forces: [pick(seed + 2, FORCES_POOL), pick(seed + 3, FORCES_POOL)],
    language_bank: [pick(seed + 4, LANGUAGE_POOL), pick(seed + 5, LANGUAGE_POOL), pick(seed + 6, LANGUAGE_POOL)],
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

  const projectRootResolved = projectRootDefault(projectRoot);
  const cid = String(client_id).trim();
  const relativeTarget = path.posix.join('clients', cid, 'research', 'initiation', 'niche-research.json');
  const absoluteTarget = path.join(
    projectRootResolved,
    'clients',
    cid,
    'research',
    'initiation',
    'niche-research.json',
  );
  assertTargetUnderClient(projectRootResolved, cid, absoluteTarget);

  let payload = buildPayload(client_id, query);
  let firstEval = await evalNicheResearch({ output: payload });
  if (!firstEval.pass) {
    payload = await refineNicheResearch({ output: payload });
  }
  const secondEval = await evalNicheResearch({ output: payload });
  if (!secondEval.pass) {
    throw new Error(`niche_research_eval_failed_after_refine:${secondEval.reason || 'unknown'}`);
  }

  fs.mkdirSync(path.dirname(absoluteTarget), { recursive: true });
  fs.writeFileSync(absoluteTarget, JSON.stringify(payload, null, 2), 'utf8');

  return { ok: true, target_path: relativeTarget };
}

module.exports = { run, buildPayload };
