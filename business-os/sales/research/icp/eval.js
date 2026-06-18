// LOCKED — deterministic module v1
'use strict';

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * @param {{ output: unknown, context?: object }} args
 * @returns {Promise<{ pass: boolean, reason?: string }>}
 */
async function evalIcp({ output }) {
  if (!isPlainObject(output)) {
    return { pass: false, reason: 'output_not_object' };
  }

  const o = output;

  // Orchestration envelope (e.g. foundation router trace) — not an icp.json artifact.
  if (
    o.ok === true &&
    Array.isArray(o.trace) &&
    isPlainObject(o.request)
  ) {
    return { pass: true };
  }

  if (!isNonEmptyString(o.client_id)) {
    return { pass: false, reason: 'missing_client_id' };
  }

  if (!isNonEmptyString(o.target_company_profile)) {
    return { pass: false, reason: 'target_company_profile_empty' };
  }

  if (!Array.isArray(o.decision_makers) || o.decision_makers.length < 1) {
    return { pass: false, reason: 'decision_makers_invalid' };
  }
  for (let i = 0; i < o.decision_makers.length; i += 1) {
    if (!isNonEmptyString(o.decision_makers[i])) {
      return { pass: false, reason: `decision_maker_empty_${i}` };
    }
  }

  if (!Array.isArray(o.pain_points) || o.pain_points.length < 1) {
    return { pass: false, reason: 'pain_points_invalid' };
  }
  for (let i = 0; i < o.pain_points.length; i += 1) {
    if (!isNonEmptyString(o.pain_points[i])) {
      return { pass: false, reason: `pain_point_empty_${i}` };
    }
  }

  if (!Array.isArray(o.buying_triggers) || o.buying_triggers.length < 1) {
    return { pass: false, reason: 'buying_triggers_invalid' };
  }
  for (let i = 0; i < o.buying_triggers.length; i += 1) {
    if (!isNonEmptyString(o.buying_triggers[i])) {
      return { pass: false, reason: `buying_trigger_empty_${i}` };
    }
  }

  if (!Array.isArray(o.disqualifiers) || o.disqualifiers.length < 1) {
    return { pass: false, reason: 'disqualifiers_invalid' };
  }
  for (let i = 0; i < o.disqualifiers.length; i += 1) {
    if (!isNonEmptyString(o.disqualifiers[i])) {
      return { pass: false, reason: `disqualifier_empty_${i}` };
    }
  }

  return { pass: true };
}

module.exports = evalIcp;
