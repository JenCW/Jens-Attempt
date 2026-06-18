// LOCKED — deterministic module v1
'use strict';

const { isNonEmptyString, isPlainObject } = require('../_lib/stub-deterministic.js');

/**
 * @param {{ output: unknown }} args
 * @returns {Promise<{ pass: boolean, reason?: string }>}
 */
async function evalNicheResearch({ output }) {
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
  if (o.module !== 'niche-research') {
    return { pass: false, reason: 'module_mismatch' };
  }
  if (!isNonEmptyString(o.niche_statement)) {
    return { pass: false, reason: 'niche_statement_empty' };
  }
  if (!Array.isArray(o.buyer_personas) || o.buyer_personas.length < 1) {
    return { pass: false, reason: 'buyer_personas_invalid' };
  }
  for (let i = 0; i < o.buyer_personas.length; i += 1) {
    const p = o.buyer_personas[i];
    if (!isPlainObject(p) || !isNonEmptyString(p.name) || !isNonEmptyString(p.behaviors)) {
      return { pass: false, reason: `buyer_persona_invalid_${i}` };
    }
  }
  if (!Array.isArray(o.market_forces) || o.market_forces.length < 1) {
    return { pass: false, reason: 'market_forces_invalid' };
  }
  for (let i = 0; i < o.market_forces.length; i += 1) {
    if (!isNonEmptyString(o.market_forces[i])) {
      return { pass: false, reason: `market_force_empty_${i}` };
    }
  }
  if (!Array.isArray(o.language_bank) || o.language_bank.length < 1) {
    return { pass: false, reason: 'language_bank_invalid' };
  }
  for (let i = 0; i < o.language_bank.length; i += 1) {
    if (!isNonEmptyString(o.language_bank[i])) {
      return { pass: false, reason: `language_bank_empty_${i}` };
    }
  }
  return { pass: true };
}

module.exports = evalNicheResearch;
