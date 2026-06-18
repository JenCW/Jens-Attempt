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
const evalMarketingResearch = require('./eval.js');
const refineMarketingResearch = require('./refine.js');

const CHANNEL_POOL = [
  { name: 'Search (local + project intent)', notes: 'High-intent queries for builder + geography + budget band.' },
  { name: 'Referral & word of mouth', notes: 'Architects, past clients, trade partners drive qualified conversations.' },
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
];

function buildPayload(client_id, query) {
  const cid = String(client_id).trim();
  const q = String(query).trim();
  const seed = djb2(`${cid}::marketing::${q}`);
  return {
    client_id: cid,
    query: q,
    module: 'marketing-research',
    channels: [
      { ...pick(seed, CHANNEL_POOL) },
      { ...pick(seed + 1, CHANNEL_POOL) },
    ],
    audience_segments: [
      { ...pick(seed + 2, SEGMENT_POOL) },
      { ...pick(seed + 3, SEGMENT_POOL) },
    ],
    themes: [{ ...pick(seed + 4, THEME_POOL) }, { ...pick(seed + 5, THEME_POOL) }],
    recommended_actions: [pick(seed + 6, ACTION_POOL), pick(seed + 7, ACTION_POOL)],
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
    'marketing-research.json',
  );
  const absoluteTarget = path.join(
    projectRootResolved,
    'clients',
    cid,
    'research',
    'initiation',
    'marketing-research.json',
  );
  assertTargetUnderClient(projectRootResolved, cid, absoluteTarget);

  let payload = buildPayload(client_id, query);
  let firstEval = await evalMarketingResearch({ output: payload });
  if (!firstEval.pass) {
    payload = await refineMarketingResearch({ output: payload, reason: firstEval });
  }
  const secondEval = await evalMarketingResearch({ output: payload });
  if (!secondEval.pass) {
    throw new Error(`marketing_research_eval_failed_after_refine:${secondEval.reason || 'unknown'}`);
  }

  fs.mkdirSync(path.dirname(absoluteTarget), { recursive: true });
  fs.writeFileSync(absoluteTarget, JSON.stringify(payload, null, 2), 'utf8');

  return { ok: true, target_path: relativeTarget };
}

module.exports = { run, buildPayload };
