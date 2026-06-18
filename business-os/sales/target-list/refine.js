// LOCKED — deterministic module v1
'use strict';

const evalTargetList = require('./eval.js');

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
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

function getIcpFromArgs({ output, context }) {
  if (isPlainObject(context) && context.icp !== undefined && context.icp !== null) {
    return context.icp;
  }
  if (isPlainObject(output) && isPlainObject(output._icp_snapshot)) {
    return output._icp_snapshot;
  }
  return null;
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

function buildTargetsFromIcp(icp, clientId) {
  const cid = String(clientId || 'unknown-client').trim();
  const seed = djb2(`${cid}::target-list`);
  const location = isPlainObject(icp) && isNonEmptyString(icp.location)
    ? String(icp.location).trim()
    : DEFAULT_ICP_LOCATION;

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
    _icp_snapshot: isPlainObject(icp) ? { ...icp } : {},
  };
}

/**
 * @param {{ output: unknown, context?: object, reason?: { reason?: string } }} args
 * @returns {Promise<object>}
 */
async function refineTargetList({ output, context, reason }) {
  const base = isPlainObject(output) ? { ...output } : {};
  const icp = getIcpFromArgs({ output: base, context });
  const clientId =
    isPlainObject(icp) && isNonEmptyString(icp.client_id)
      ? String(icp.client_id).trim()
      : '';

  let working;
  if (icp && isPlainObject(icp)) {
    working = buildTargetsFromIcp(icp, clientId || 'unknown-client');
  } else {
    working = { ...base };
    if (!Array.isArray(working.targets) || working.targets.length < 1) {
      const stubIcp = {
        location: DEFAULT_ICP_LOCATION,
        target_company_profile: 'Stub ICP for deterministic target-list refine.',
        buying_triggers: ['Permit-driven decision window in Southern California.'],
        pain_points: ['Pipeline visibility gaps for $5M+ custom pursuits.'],
      };
      const built = buildTargetsFromIcp(stubIcp, 'unknown-client');
      working.targets = built.targets;
    }
    if (!isPlainObject(working._icp_snapshot)) {
      working._icp_snapshot = {};
    }
  }

  working._refined = true;
  working._refine_reason = reason && reason.reason ? String(reason.reason) : 'validation_failed';

  const check = await evalTargetList({ output: working });
  if (!check.pass) {
    const err = new Error(`refine_failed_still_invalid:${check.reason || 'unknown'}`);
    throw err;
  }

  return working;
}

module.exports = refineTargetList;
