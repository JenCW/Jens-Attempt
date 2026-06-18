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
const evalCompetitiveAnalysis = require('./eval.js');
const refineCompetitiveAnalysis = require('./refine.js');

const COMPETITOR_NAMES = [
  'Regional Builder Alpha',
  'Regional Builder Beta',
  'Design-build Collective',
  'Local spec builder',
];

const POSITIONING = [
  'Competes on speed-to-occupancy and plan repetition.',
  'Competes on design depth and architect-led process.',
];

const DIFFERENTIATORS = [
  'Strong production cadence; weaker one-off customization story.',
  'Premium finishes narrative; higher baseline price expectation.',
];

const WATCHOUTS = [
  'May undercut on headline price; verify allowance discipline.',
  'Longer design cycles; align on decision gates early.',
];

function buildPayload(client_id, query) {
  const cid = String(client_id).trim();
  const q = String(query).trim();
  const seed = djb2(`${cid}::competitive::${q}`);
  const a = pick(seed, COMPETITOR_NAMES);
  let b = pick(seed + 3, COMPETITOR_NAMES);
  if (b === a) {
    b = pick(seed + 7, COMPETITOR_NAMES);
  }
  return {
    client_id: cid,
    query: q,
    module: 'competitive-analysis',
    landscape_summary: `Peers and substitutes (stub) for ${cid} within scope: ${q.slice(0, 240)}`,
    competitors: [
      {
        name: a,
        positioning: pick(seed + 1, POSITIONING),
        differentiators: pick(seed + 2, DIFFERENTIATORS),
        watchouts: pick(seed + 4, WATCHOUTS),
      },
      {
        name: b,
        positioning: pick(seed + 5, POSITIONING),
        differentiators: pick(seed + 6, DIFFERENTIATORS),
        watchouts: pick(seed + 8, WATCHOUTS),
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

  const projectRootResolved = projectRootDefault(projectRoot);
  const cid = String(client_id).trim();
  const relativeTarget = path.posix.join(
    'clients',
    cid,
    'research',
    'initiation',
    'competitive-analysis.json',
  );
  const absoluteTarget = path.join(
    projectRootResolved,
    'clients',
    cid,
    'research',
    'initiation',
    'competitive-analysis.json',
  );
  assertTargetUnderClient(projectRootResolved, cid, absoluteTarget);

  let payload = buildPayload(client_id, query);
  let firstEval = await evalCompetitiveAnalysis({ output: payload });
  if (!firstEval.pass) {
    payload = await refineCompetitiveAnalysis({ output: payload });
  }
  const secondEval = await evalCompetitiveAnalysis({ output: payload });
  if (!secondEval.pass) {
    throw new Error(`competitive_analysis_eval_failed_after_refine:${secondEval.reason || 'unknown'}`);
  }

  fs.mkdirSync(path.dirname(absoluteTarget), { recursive: true });
  fs.writeFileSync(absoluteTarget, JSON.stringify(payload, null, 2), 'utf8');

  return { ok: true, target_path: relativeTarget };
}

module.exports = { run, buildPayload };
