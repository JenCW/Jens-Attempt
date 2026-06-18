/**
 * param-validator.js
 *
 * Step 2 of the governance-enforcement plan: the doorman.
 *
 * Every MCP automation already declares its own params via
 *   module.exports = { description, params: { name: { type, required, ... } }, execute }
 *
 * This module reuses that spec as the "schema" and validates incoming /run
 * requests against it — so we get per-executor input validation without
 * writing 36 separate schema.json files.
 *
 * Behavior is controlled by the BF_VALIDATION_MODE env var:
 *   off     → no validation
 *   warn    → log violations to stderr + mark on ledger, but still run the executor
 *   strict  → reject with 422 on invalid params, also reject on empty action_taken
 *
 * Default is 'warn' so existing live agents (marketing, sales) don't break
 * the moment this ships. Flip to 'strict' once the action-ledger confirms
 * all callers are clean.
 */
'use strict';

const KNOWN_TYPES = new Set(['string', 'number', 'boolean', 'object', 'array']);

function getMode() {
  const raw = (process.env.BF_VALIDATION_MODE || 'warn').toLowerCase().trim();
  if (raw === 'off' || raw === 'warn' || raw === 'strict') return raw;
  return 'warn';
}

function typeOfValue(v) {
  if (v === null || v === undefined) return 'null';
  if (Array.isArray(v)) return 'array';
  return typeof v;
}

function isEmptyString(v) {
  return typeof v === 'string' && v.trim() === '';
}

/**
 * Validate `params` (the request body) against `spec` (automation.params).
 * Returns { ok: boolean, errors: [{field, reason}] }.
 *
 * Unknown keys in params are allowed (forward-compat). Only declared keys
 * are type-checked; missing required keys are flagged.
 */
function validateParams(spec, params) {
  const errors = [];
  if (!spec || typeof spec !== 'object') return { ok: true, errors };

  const input = params && typeof params === 'object' ? params : {};

  for (const [name, rule] of Object.entries(spec)) {
    if (!rule || typeof rule !== 'object') continue;
    const value = input[name];
    const missing = value === undefined || value === null || isEmptyString(value);

    if (rule.required && missing) {
      errors.push({ field: name, reason: 'required' });
      continue;
    }
    if (missing) continue; // optional + not provided is fine

    if (rule.type && KNOWN_TYPES.has(rule.type)) {
      const actual = typeOfValue(value);
      if (rule.type !== actual) {
        errors.push({
          field: name,
          reason: `type mismatch — expected ${rule.type}, got ${actual}`,
        });
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Check whether an executor result includes a non-empty action_taken field.
 * Empty / missing action_taken = "the executor did nothing", treat as failure
 * per Phase 1 of build-governance-enforcement-layer.md.
 */
function hasActionTaken(result) {
  if (!result || typeof result !== 'object') return false;
  const v = result.action_taken;
  if (v === undefined || v === null) return false;
  if (typeof v === 'string' && v.trim() === '') return false;
  if (Array.isArray(v) && v.length === 0) return false;
  return true;
}

module.exports = { getMode, validateParams, hasActionTaken };
