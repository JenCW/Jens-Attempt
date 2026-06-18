// LOCKED — deterministic module v1
'use strict';

const fs = require('fs');
const path = require('path');

const evalIcp = require('./eval.js');
const refineIcp = require('./refine.js');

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

function clampText(value, maxLen) {
  const s = String(value || '').trim();
  if (s.length <= maxLen) {
    return s;
  }
  return s.slice(0, maxLen);
}

/** Enforced ICP segment — custom home builders, $5M+ builds, Southern California */
const ICP_BUILD_VALUE_MIN = 5000000;
const ICP_BUILD_VALUE_MIN_LABEL = '5,000,000';
const ICP_PROJECT_TYPE = 'custom homes';
const ICP_LOCATION = 'Southern California';

const ICP_DECISION_MAKERS = ['Owner', 'Principal Builder', 'Project Director'];

const ICP_PAIN_POINTS = [
  'Lead quality drags throughput: unqualified remodel and price-shopping inquiries consume principal and estimating capacity meant for $5M+ custom-home pursuits.',
  'Long cycles across design, entitlements, and preconstruction compress margin when pipeline visibility is weak and handoffs between owner, builder, and project leadership are unclear.',
  'Brand mismatch: digital presence and outbound narrative under-signal ultra-luxury custom delivery, attracting the wrong conversations versus peer SoCal custom builders.',
];

const ICP_BUYING_TRIGGERS = [
  'Permit activity or jurisdiction milestones create dated decision windows that force vendor, marketing, and staffing choices for entitled custom-home work in Southern California.',
  'Pipeline gaps versus crew load and margin targets surface when backlog thins, prompting investment in positioning, referrals, and qualified demand generation.',
  'Growth-phase pressure—new geography, leadership transition, or repeatable delivery rollout—raises the cost of weak differentiation in the high-end custom segment.',
];

const ICP_DISQUALIFIERS = [
  'Tract or production home builders optimizing plan libraries and volume over one-off architectural custom.',
  'Low-budget remodelers or small-ticket operators outside the $5,000,000+ custom-home economic profile.',
];

function readResearchJson(absolutePath) {
  let raw;
  try {
    raw = fs.readFileSync(absolutePath, 'utf8');
  } catch (error) {
    const err = new Error(`research_read_failed:${String(error)}`);
    throw err;
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    const err = new Error(`research_json_invalid:${String(error)}`);
    throw err;
  }
  return parsed;
}

function buildTargetProfileFromResearch(research, clientId) {
  const company = isPlainObject(research.company) ? research.company : {};
  const name = isNonEmptyString(company.name) ? String(company.name).trim() : `Client ${clientId}`;
  const market = isNonEmptyString(company.primary_market)
    ? String(company.primary_market).trim()
    : 'the stated primary market';
  let summary = isNonEmptyString(company.summary) ? String(company.summary).trim() : '';
  if (summary && !/[.!?]$/.test(summary)) {
    summary = `${summary}.`;
  }

  const services = Array.isArray(research.services) ? research.services : [];
  const svcParts = [];
  for (let i = 0; i < services.length; i += 1) {
    if (isNonEmptyString(services[i])) {
      svcParts.push(String(services[i]).trim());
    }
  }
  const svcLine =
    svcParts.length > 0
      ? `Primary service footprint includes: ${svcParts.join(', ')}.`
      : 'Primary service footprint to be confirmed from intake.';

  const constraintLine = `ICP constraints: minimum build value $${ICP_BUILD_VALUE_MIN_LABEL}; project type ${ICP_PROJECT_TYPE}; geography ${ICP_LOCATION}.`;

  const parts = [
    constraintLine,
    `${name} serves buyers in ${market} with research context aligned to ${ICP_PROJECT_TYPE} in ${ICP_LOCATION}.`,
    summary ? `${summary}` : '',
    svcLine,
  ].filter((x) => isNonEmptyString(x));

  return clampText(parts.join(' '), 4000);
}

function buildDecisionMakersFromResearch() {
  return [...ICP_DECISION_MAKERS];
}

function buildPainPointsFromResearch() {
  return [...ICP_PAIN_POINTS];
}

function buildBuyingTriggersFromResearch() {
  return [...ICP_BUYING_TRIGGERS];
}

function buildDisqualifiersFromResearch() {
  return [...ICP_DISQUALIFIERS];
}

/**
 * @param {object} research
 * @param {string} clientId
 * @returns {object}
 */
function buildIcpPayload(research, clientId) {
  const cid = String(clientId).trim();
  if (!isPlainObject(research)) {
    throw new Error('research_not_object');
  }

  return {
    client_id: cid,
    build_value_min: ICP_BUILD_VALUE_MIN,
    project_type: ICP_PROJECT_TYPE,
    location: ICP_LOCATION,
    target_company_profile: buildTargetProfileFromResearch(research, cid),
    decision_makers: buildDecisionMakersFromResearch(),
    pain_points: buildPainPointsFromResearch(),
    buying_triggers: buildBuyingTriggersFromResearch(),
    disqualifiers: buildDisqualifiersFromResearch(),
    _research_snapshot: { ...research },
  };
}

function stripInternalKeys(payload) {
  const out = { ...payload };
  delete out._research_snapshot;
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
  const relativeResearch = path.posix.join('clients', cid, 'research', 'research.json');
  const absoluteResearch = path.join(projectRootResolved, 'clients', cid, 'research', 'research.json');

  const relativeTarget = path.posix.join('clients', cid, 'icp', 'icp.json');
  const absoluteTarget = path.join(projectRootResolved, 'clients', cid, 'icp', 'icp.json');

  const absoluteClientRoot = path.normalize(path.join(projectRootResolved, 'clients', cid));
  const normalizedResearch = path.normalize(absoluteResearch);
  const normalizedTarget = path.normalize(absoluteTarget);
  const prefix = absoluteClientRoot + path.sep;
  if (!normalizedResearch.startsWith(prefix) || !normalizedTarget.startsWith(prefix)) {
    throw new Error('target path escapes clients/{client_id}/');
  }

  const researchDoc = readResearchJson(absoluteResearch);
  let payload = buildIcpPayload(researchDoc, cid);

  let firstEval = await evalIcp({ output: payload });
  if (!firstEval.pass) {
    payload = await refineIcp({
      output: payload,
      context: { research: researchDoc },
      reason: firstEval,
    });
  }

  const cleaned = stripInternalKeys(payload);
  const secondEval = await evalIcp({ output: cleaned });
  if (!secondEval.pass) {
    throw new Error(`icp_eval_failed_after_refine:${secondEval.reason || 'unknown'}`);
  }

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
  buildIcpPayload,
};
