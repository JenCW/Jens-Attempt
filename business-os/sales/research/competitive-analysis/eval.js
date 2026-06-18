// LOCKED — deterministic module v1
'use strict';

const { isNonEmptyString, isPlainObject } = require('../_lib/stub-deterministic.js');

/**
 * @param {{ output: unknown }} args
 * @returns {Promise<{ pass: boolean, reason?: string }>}
 */
async function evalCompetitiveAnalysis({ output }) {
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
  if (o.module !== 'competitive-analysis') {
    return { pass: false, reason: 'module_mismatch' };
  }
  if (!isNonEmptyString(o.landscape_summary)) {
    return { pass: false, reason: 'landscape_summary_empty' };
  }
  if (!Array.isArray(o.competitors) || o.competitors.length < 1) {
    return { pass: false, reason: 'competitors_invalid' };
  }
  const keys = ['name', 'positioning', 'differentiators', 'watchouts'];
  for (let i = 0; i < o.competitors.length; i += 1) {
    const c = o.competitors[i];
    if (!isPlainObject(c)) {
      return { pass: false, reason: `competitor_not_object_${i}` };
    }
    for (let k = 0; k < keys.length; k += 1) {
      if (!isNonEmptyString(c[keys[k]])) {
        return { pass: false, reason: `competitor_field_${keys[k]}_${i}` };
      }
    }
  }
  return { pass: true };
}

module.exports = evalCompetitiveAnalysis;
