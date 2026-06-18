// LOCKED — deterministic module v1
'use strict';

const evalIcp = require('./eval.js');

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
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

function getResearchFromArgs({ output, context }) {
  if (isPlainObject(context) && context.research !== undefined && context.research !== null) {
    return context.research;
  }
  if (isPlainObject(output) && isPlainObject(output._research_snapshot)) {
    return output._research_snapshot;
  }
  return null;
}

function clampText(value, maxLen) {
  const s = String(value || '').trim();
  if (s.length <= maxLen) {
    return s;
  }
  return s.slice(0, maxLen);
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

function buildFullFromResearch(research, clientId) {
  const cid = String(clientId).trim();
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

/**
 * @param {{ output: unknown, context?: object, reason?: { reason?: string } }} args
 * @returns {Promise<object>}
 */
async function refineIcp({ output, context, reason }) {
  const base = isPlainObject(output) ? { ...output } : {};
  const research = getResearchFromArgs({ output: base, context });

  const clientId = isNonEmptyString(base.client_id) ? String(base.client_id).trim() : '';

  let working;
  if (research && isPlainObject(research)) {
    const rid = clientId || (isNonEmptyString(research.client_id) ? String(research.client_id).trim() : 'unknown-client');
    working = buildFullFromResearch(research, rid);
  } else {
    working = { ...base };
    const fallbackId = clientId || 'unknown-client';
    if (!isNonEmptyString(working.target_company_profile)) {
      working.target_company_profile = `ICP constraints: minimum build value $${ICP_BUILD_VALUE_MIN_LABEL}; project type ${ICP_PROJECT_TYPE}; geography ${ICP_LOCATION}. Deterministic fallback profile for ${fallbackId} (custom home builders, $5M+).`;
    }
    if (!Array.isArray(working.decision_makers) || working.decision_makers.length < 1) {
      working.decision_makers = [...ICP_DECISION_MAKERS];
    }
    if (!Array.isArray(working.pain_points) || working.pain_points.length < 1) {
      working.pain_points = [...ICP_PAIN_POINTS];
    }
    if (!Array.isArray(working.buying_triggers) || working.buying_triggers.length < 1) {
      working.buying_triggers = [...ICP_BUYING_TRIGGERS];
    }
    if (!Array.isArray(working.disqualifiers) || working.disqualifiers.length < 1) {
      working.disqualifiers = [...ICP_DISQUALIFIERS];
    }
    working.build_value_min = ICP_BUILD_VALUE_MIN;
    working.project_type = ICP_PROJECT_TYPE;
    working.location = ICP_LOCATION;
    if (!isNonEmptyString(working.client_id)) {
      working.client_id = fallbackId;
    }
  }

  working._refined = true;
  working._refine_reason = reason && reason.reason ? String(reason.reason) : 'validation_failed';

  const check = await evalIcp({ output: working });
  if (!check.pass) {
    const err = new Error(`refine_failed_still_invalid:${check.reason || 'unknown'}`);
    throw err;
  }

  return working;
}

module.exports = refineIcp;
