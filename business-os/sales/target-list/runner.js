// LOCKED — deterministic module v1
'use strict';

const fs = require('fs');
const path = require('path');

const evalTargetList = require('./eval.js');
const refineTargetList = require('./refine.js');

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isSafeClientId(value) {
  const text = String(value || '');
  return !text.includes('../') && !text.includes('/') && !text.includes('\\');
}

function djb2(str) {
  let hash = 5381;
  const s = String(str);
  for (let i = 0; i < s.length; i += 1) {
    hash = ((hash << 5) + hash) ^ s.charCodeAt(i);
  }
  return hash >>> 0;
}

function clampText(value, maxLen) {
  const s = String(value || '').trim();
  if (s.length <= maxLen) {
    return s;
  }
  return s.slice(0, maxLen);
}

/** Truncate at last space before maxLen so ICP fragments stay whole words (deterministic). */
function clampWords(value, maxLen) {
  const s = String(value || '').trim();
  if (s.length <= maxLen) {
    return s;
  }
  let cut = s.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  if (lastSpace > Math.floor(maxLen * 0.5)) {
    cut = cut.slice(0, lastSpace);
  }
  return cut.trim();
}

const MOCK_BUILDER_NAMES = [
  'Harborview Custom Estates',
  'Palisades Design-Build Group',
  'Summit Canyon Homes',
  'Malibu Ridge Builders',
  'Santa Barbara Atelier Homes',
  'Orange County Signature Custom',
  'La Jolla Coastal Custom',
  'Pasadena Heritage Build Co.',
];

const DEFAULT_ICP_LOCATION = 'Southern California';
const OUTPUT_PROJECT_TYPE = 'custom home';
const OUTPUT_BUILD_VALUE = '5M+';

const ROLE_PRIORITY = [
  { role: 'Owner', priority: 'high' },
  { role: 'Principal Builder', priority: 'medium' },
  { role: 'Project Director', priority: 'low' },
];

function readIcpJson(absolutePath) {
  let raw;
  try {
    raw = fs.readFileSync(absolutePath, 'utf8');
  } catch (error) {
    const err = new Error(`icp_read_failed:${String(error)}`);
    throw err;
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    const err = new Error(`icp_json_invalid:${String(error)}`);
    throw err;
  }
  return parsed;
}

function pickThreeCompanyNames(seed) {
  const pool = MOCK_BUILDER_NAMES;
  const n = pool.length;
  const start = seed % n;
  const step = 1 + (seed % Math.max(1, n - 1));
  const out = [];
  let idx = start;
  let guard = 0;
  while (out.length < 3 && guard < n * 4) {
    const name = pool[idx % n];
    if (!out.includes(name)) {
      out.push(name);
    }
    idx += step;
    guard += 1;
  }
  let suffix = 1;
  while (out.length < 3) {
    const base = pool[(seed + suffix) % n];
    const candidate = `${base} (${suffix})`;
    if (!out.includes(candidate)) {
      out.push(candidate);
    }
    suffix += 1;
  }
  return out;
}

function stripTrailingPeriod(value) {
  return String(value || '')
    .trim()
    .replace(/\.\s*$/, '');
}

/**
 * Deterministic excerpt: first `. `-delimited clause if it fits; else sentence boundary; else word-safe clamp.
 */
function icpPhrase(text, maxLen) {
  const s = String(text || '').trim();
  if (!s) {
    return '';
  }
  const clauses = s.split('. ');
  if (clauses[0].length >= 40 && clauses[0].length <= maxLen) {
    return stripTrailingPeriod(clauses[0]);
  }
  const boundary = s.search(/\.\s+[A-Z(]/);
  if (boundary > 35 && boundary <= maxLen) {
    return stripTrailingPeriod(s.slice(0, boundary));
  }
  return stripTrailingPeriod(clampWords(s, maxLen));
}

/** Pull a readable segment from full profile (drop boilerplate prefix when present). */
function profileSegment(icp) {
  if (!isPlainObject(icp) || !isNonEmptyString(icp.target_company_profile)) {
    return '';
  }
  let p = String(icp.target_company_profile).trim();
  p = p.replace(/^ICP constraints:\s*minimum build value[^.]+\.\s*/i, '');
  return icpPhrase(p, 168);
}

const FALLBACK_TRIGGER =
  'Southern California permit cycles and jurisdiction milestones for entitled custom-home work';
const FALLBACK_PAIN =
  'principal and estimating capacity absorbed by unqualified inquiries outside the $5M+ band';
const FALLBACK_PROFILE =
  'custom home builders holding $5M+ minimums with a SoCal geographic focus';

function buildReasonForFit(icp, index) {
  const bt = isPlainObject(icp) && Array.isArray(icp.buying_triggers) ? icp.buying_triggers : [];
  const pp = isPlainObject(icp) && Array.isArray(icp.pain_points) ? icp.pain_points : [];

  const triggerLine = bt.length ? icpPhrase(bt[index % bt.length], 210) : '';
  const painLine = pp.length ? icpPhrase(pp[(index + 1) % pp.length], 210) : '';
  const profileLine = profileSegment(icp) || '';

  const t = triggerLine || FALLBACK_TRIGGER;
  const p = painLine || FALLBACK_PAIN;
  const g = profileLine || FALLBACK_PROFILE;

  const templates = [
    `${t}; set beside ${g}, the combined ICP implies ${p}—a decisive chase angle for this mock prospect.`,
    `Because ${g}, ${t}; together with ${p}, both point to one buyer reality worth prioritizing before the next permit cycle.`,
    `Between ${t} and ${p}, the operating picture described in ${g} supports keeping this firm on the list while pipeline signals mature.`,
  ];

  return clampText(templates[index % templates.length], 900);
}

/**
 * @param {object} icp
 * @param {string} clientId
 * @returns {object}
 */
function buildTargetsPayload(icp, clientId) {
  const cid = String(clientId).trim();
  if (!isPlainObject(icp)) {
    throw new Error('icp_not_object');
  }

  const seed = djb2(`${cid}::target-list`);
  const location = isNonEmptyString(icp.location) ? String(icp.location).trim() : DEFAULT_ICP_LOCATION;

  const companyNames = pickThreeCompanyNames(seed);
  const targets = [];
  for (let i = 0; i < ROLE_PRIORITY.length; i += 1) {
    const { role, priority } = ROLE_PRIORITY[i];
    targets.push({
      company_name: companyNames[i],
      location,
      project_type: OUTPUT_PROJECT_TYPE,
      estimated_build_value: OUTPUT_BUILD_VALUE,
      decision_maker_role: role,
      reason_for_fit: buildReasonForFit(icp, i),
      priority,
    });
  }

  return {
    targets,
    _icp_snapshot: { ...icp },
  };
}

function stripInternalKeys(payload) {
  const out = { ...payload };
  delete out._icp_snapshot;
  delete out._refined;
  delete out._refine_reason;
  return out;
}

/**
 * @param {{ client_id: string, projectRoot?: string }} input
 * @returns {Promise<{ ok: boolean, target_path: string }>}
 */
async function run({ client_id, projectRoot }) {
  if (!isNonEmptyString(client_id)) {
    throw new Error('client_id is required');
  }
  if (!isSafeClientId(client_id)) {
    throw new Error('client_id contains invalid path characters');
  }

  const projectRootResolved = projectRoot
    ? path.resolve(projectRoot)
    : path.resolve(__dirname, '..', '..');

  const cid = String(client_id).trim();
  const absoluteIcp = path.join(projectRootResolved, 'clients', cid, 'icp', 'icp.json');
  const absoluteTarget = path.join(
    projectRootResolved,
    'clients',
    cid,
    'target-list',
    'targets.json'
  );

  const absoluteClientRoot = path.normalize(path.join(projectRootResolved, 'clients', cid));
  const normalizedIcp = path.normalize(absoluteIcp);
  const normalizedOut = path.normalize(absoluteTarget);
  const prefix = absoluteClientRoot + path.sep;
  if (!normalizedIcp.startsWith(prefix) || !normalizedOut.startsWith(prefix)) {
    throw new Error('target path escapes clients/{client_id}/');
  }

  const icpDoc = readIcpJson(absoluteIcp);
  let payload = buildTargetsPayload(icpDoc, cid);

  let firstEval = await evalTargetList({ output: payload });
  if (!firstEval.pass) {
    payload = await refineTargetList({
      output: payload,
      context: { icp: icpDoc },
      reason: firstEval,
    });
  }

  const cleaned = stripInternalKeys(payload);
  const secondEval = await evalTargetList({ output: cleaned });
  if (!secondEval.pass) {
    throw new Error(`target_list_eval_failed_after_refine:${secondEval.reason || 'unknown'}`);
  }

  const relativeTarget = path.posix.join('clients', cid, 'target-list', 'targets.json');

  try {
    fs.mkdirSync(path.dirname(absoluteTarget), { recursive: true });
    fs.writeFileSync(absoluteTarget, JSON.stringify(cleaned, null, 2), 'utf8');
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
  buildTargetsPayload,
};
