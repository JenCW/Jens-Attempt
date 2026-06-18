// LOCKED — deterministic module v1
'use strict';

const { isNonEmptyString, isPlainObject } = require('../_lib/stub-deterministic.js');

function validObjectArray(arr, keys) {
  if (!Array.isArray(arr) || arr.length < 1) {
    return false;
  }
  for (let i = 0; i < arr.length; i += 1) {
    const row = arr[i];
    if (!isPlainObject(row)) {
      return false;
    }
    for (let k = 0; k < keys.length; k += 1) {
      if (!isNonEmptyString(row[keys[k]])) {
        return false;
      }
    }
  }
  return true;
}

/**
 * @param {{ output: unknown }} args
 * @returns {Promise<{ pass: boolean, reason?: string }>}
 */
async function evalMarketingResearch({ output }) {
  if (!isPlainObject(output)) {
    return { pass: false, reason: 'output_not_object' };
  }
  const o = output;
  if (!isNonEmptyString(o.client_id)) {
    return { pass: false, reason: 'missing_client_id' };
  }
  if (!isNonEmptyString(o.query)) {
    return { pass: false, reason: 'missing_query' };
  }
  if (o.module !== 'marketing-research') {
    return { pass: false, reason: 'module_mismatch' };
  }
  if (!validObjectArray(o.channels, ['name', 'notes'])) {
    return { pass: false, reason: 'channels_invalid' };
  }
  if (!validObjectArray(o.audience_segments, ['label', 'signals'])) {
    return { pass: false, reason: 'audience_segments_invalid' };
  }
  if (!validObjectArray(o.themes, ['theme', 'evidence'])) {
    return { pass: false, reason: 'themes_invalid' };
  }
  if (!Array.isArray(o.recommended_actions) || o.recommended_actions.length < 1) {
    return { pass: false, reason: 'recommended_actions_invalid' };
  }
  for (let i = 0; i < o.recommended_actions.length; i += 1) {
    if (!isNonEmptyString(o.recommended_actions[i])) {
      return { pass: false, reason: `recommended_actions_empty_${i}` };
    }
  }
  return { pass: true };
}

module.exports = evalMarketingResearch;
