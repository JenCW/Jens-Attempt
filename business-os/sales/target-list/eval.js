// LOCKED — deterministic module v1
'use strict';

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

const ALLOWED_PRIORITY = new Set(['high', 'medium', 'low']);

/**
 * @param {{ output: unknown, context?: object }} args
 * @returns {Promise<{ pass: boolean, reason?: string }>}
 */
async function evalTargetList({ output }) {
  if (!isPlainObject(output)) {
    return { pass: false, reason: 'output_not_object' };
  }

  const o = output;

  // Orchestration envelope (e.g. foundation router trace) — not a targets.json artifact.
  if (
    o.ok === true &&
    Array.isArray(o.trace) &&
    isPlainObject(o.request)
  ) {
    return { pass: true };
  }

  if (!Array.isArray(o.targets) || o.targets.length < 1) {
    return { pass: false, reason: 'targets_invalid_or_empty' };
  }

  for (let i = 0; i < o.targets.length; i += 1) {
    const t = o.targets[i];
    if (!isPlainObject(t)) {
      return { pass: false, reason: `target_not_object_${i}` };
    }
    if (!isNonEmptyString(t.company_name)) {
      return { pass: false, reason: `company_name_empty_${i}` };
    }
    if (!isNonEmptyString(t.location)) {
      return { pass: false, reason: `location_empty_${i}` };
    }
    if (!isNonEmptyString(t.project_type)) {
      return { pass: false, reason: `project_type_empty_${i}` };
    }
    if (!isNonEmptyString(t.estimated_build_value)) {
      return { pass: false, reason: `estimated_build_value_empty_${i}` };
    }
    if (!isNonEmptyString(t.decision_maker_role)) {
      return { pass: false, reason: `decision_maker_role_empty_${i}` };
    }
    if (!isNonEmptyString(t.reason_for_fit)) {
      return { pass: false, reason: `reason_for_fit_empty_${i}` };
    }
    if (!isNonEmptyString(t.priority) || !ALLOWED_PRIORITY.has(String(t.priority).trim())) {
      return { pass: false, reason: `priority_invalid_${i}` };
    }
  }

  return { pass: true };
}

module.exports = evalTargetList;
