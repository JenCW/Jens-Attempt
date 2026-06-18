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
async function evalResearch({ output }) {
  if (!isPlainObject(output)) {
    return { pass: false, reason: 'output_not_object' };
  }

  const o = output;

  // Orchestration envelope (e.g. foundation router trace) — not a research.json artifact.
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
  if (!isNonEmptyString(o.query)) {
    return { pass: false, reason: 'missing_query' };
  }

  if (!isPlainObject(o.company)) {
    return { pass: false, reason: 'company_not_object' };
  }
  if (!isNonEmptyString(o.company.name)) {
    return { pass: false, reason: 'company_name_empty' };
  }
  if (!isNonEmptyString(o.company.summary)) {
    return { pass: false, reason: 'company_summary_empty' };
  }
  if (!isNonEmptyString(o.company.primary_market)) {
    return { pass: false, reason: 'company_primary_market_empty' };
  }

  if (!Array.isArray(o.services) || o.services.length < 1) {
    return { pass: false, reason: 'services_invalid' };
  }
  for (let i = 0; i < o.services.length; i += 1) {
    if (!isNonEmptyString(o.services[i])) {
      return { pass: false, reason: `services_item_empty_${i}` };
    }
  }

  if (!isPlainObject(o.positioning)) {
    return { pass: false, reason: 'positioning_not_object' };
  }
  if (!isNonEmptyString(o.positioning.value_proposition)) {
    return { pass: false, reason: 'positioning_value_proposition_empty' };
  }
  if (!Array.isArray(o.positioning.key_messages) || o.positioning.key_messages.length < 1) {
    return { pass: false, reason: 'positioning_key_messages_invalid' };
  }
  for (let i = 0; i < o.positioning.key_messages.length; i += 1) {
    if (!isNonEmptyString(o.positioning.key_messages[i])) {
      return { pass: false, reason: `positioning_key_message_empty_${i}` };
    }
  }

  if (!Array.isArray(o.competitors) || o.competitors.length < 1) {
    return { pass: false, reason: 'competitors_invalid' };
  }
  for (let i = 0; i < o.competitors.length; i += 1) {
    const c = o.competitors[i];
    if (!isPlainObject(c)) {
      return { pass: false, reason: `competitor_not_object_${i}` };
    }
    if (!isNonEmptyString(c.name)) {
      return { pass: false, reason: `competitor_name_empty_${i}` };
    }
    if (!isNonEmptyString(c.positioning_notes)) {
      return { pass: false, reason: `competitor_positioning_notes_empty_${i}` };
    }
  }

  return { pass: true };
}

module.exports = evalResearch;
