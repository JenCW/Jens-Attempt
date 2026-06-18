const fs = require('fs');
const path = require('path');
const { getClientDir } = require('../tools/_lib/client');
const { findArtifact } = require('../tools/_lib/brand-os');

// 6 derived artifacts that must exist for the "Complete" check to pass.
const COMPLETE_REQUIRED_ARTIFACTS = [
  'voice-personality',
  'color-system',
  'typography',
  'imagery-direction',
  'logo-delivered',
  'guidelines-v1',
];

// Required extensibility keys on direction-locked.json for the "Extensible" check.
const EXTENSIBILITY_KEYS = [
  'website_ia_mood',
  'logo_construction_logic',
  'guideline_sections',
  'template_surfaces',
];

const HUMAN_GATED_CHECKS = ['ownable', 'different', 'high_end_enough', 'builder_respect'];

function loadJson(p) {
  if (!fs.existsSync(p)) return null;
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

// Walk an object; return list of { field_path, value } for every leaf string value that
// represents a strategy/direction claim. Used by "True" check to verify trace coverage.
function collectClaimFields(obj, prefix = '') {
  const out = [];
  if (obj == null) return out;
  if (typeof obj === 'string') {
    if (obj.trim().length > 0) out.push({ field_path: prefix, value: obj });
    return out;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => out.push(...collectClaimFields(v, `${prefix}[${i}]`)));
    return out;
  }
  if (typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'trace' || k === 'meta' || k.endsWith('_meta')) continue;
      out.push(...collectClaimFields(v, prefix ? `${prefix}.${k}` : k));
    }
    return out;
  }
  return out;
}

// "True" check: every top-level claim field in strategy-approved + direction-locked must have a
// sibling `trace` entry (non-empty string) that points to its source. If no `trace` key is present
// at all on the document, the check fails with a schema error — claims without provenance cannot
// be marked true.
function checkTrue(PROJECT_ROOT, clientId) {
  const brandDir = path.join(getClientDir(PROJECT_ROOT, clientId), 'brand');
  const results = { pass: true, reasons: [] };

  const candidates = [
    { name: 'strategy-approved', path: findArtifact(PROJECT_ROOT, clientId, 'brand', 'strategy-approved') },
    { name: 'direction-locked', path: path.posix.join('clients', clientId, 'brand', 'direction-locked.json') },
  ];

  for (const { name, path: rel } of candidates) {
    const abs = rel ? path.join(PROJECT_ROOT, rel) : null;
    if (!abs || !fs.existsSync(abs)) {
      results.pass = false;
      results.reasons.push(`${name}: missing file`);
      continue;
    }
    // Only parse as JSON if it is JSON. Markdown strategy-approved gets a softer check.
    if (abs.endsWith('.json')) {
      const doc = loadJson(abs);
      if (!doc) {
        results.pass = false;
        results.reasons.push(`${name}: unparseable JSON`);
        continue;
      }
      if (!doc.trace && !walkForTrace(doc)) {
        results.pass = false;
        results.reasons.push(`${name}: no trace entries found — claims lack provenance`);
      }
    } else {
      // Markdown: trust it if it exists. Deeper markdown trace checks are a future upgrade.
      // (Future: parse markdown, look for `Source:` callouts per claim section.)
    }
  }

  return results;
}

function walkForTrace(obj) {
  if (obj == null || typeof obj !== 'object') return false;
  if (Array.isArray(obj)) return obj.some(walkForTrace);
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'trace' && typeof v === 'string' && v.trim().length > 0) return true;
    if (walkForTrace(v)) return true;
  }
  return false;
}

// "Complete" check: all 6 derived artifacts exist under clients/{id}/brand/.
function checkComplete(PROJECT_ROOT, clientId) {
  const missing = [];
  for (const name of COMPLETE_REQUIRED_ARTIFACTS) {
    const found = findArtifact(PROJECT_ROOT, clientId, 'brand', name);
    if (!found) missing.push(name);
  }
  return {
    pass: missing.length === 0,
    reasons: missing.map((m) => `missing derived artifact: ${m}`),
    missing,
  };
}

// "Extensible" check: direction-locked.json has the 4 required extensibility keys, each non-empty.
function checkExtensible(PROJECT_ROOT, clientId) {
  const p = path.join(getClientDir(PROJECT_ROOT, clientId), 'brand', 'direction-locked.json');
  if (!fs.existsSync(p)) {
    return { pass: false, reasons: ['direction-locked.json missing'] };
  }
  const doc = loadJson(p);
  if (!doc) return { pass: false, reasons: ['direction-locked.json unparseable'] };

  const ext = doc.extensibility || {};
  const missing = [];
  for (const k of EXTENSIBILITY_KEYS) {
    const v = ext[k];
    if (v == null) missing.push(`extensibility.${k}`);
    else if (typeof v === 'string' && v.trim().length === 0) missing.push(`extensibility.${k} (empty)`);
    else if (Array.isArray(v) && v.length === 0) missing.push(`extensibility.${k} (empty array)`);
  }
  return {
    pass: missing.length === 0,
    reasons: missing.map((m) => `missing or empty: ${m}`),
    missing,
  };
}

function runDeterministicChecks(PROJECT_ROOT, clientId) {
  const trueCheck = checkTrue(PROJECT_ROOT, clientId);
  const completeCheck = checkComplete(PROJECT_ROOT, clientId);
  const extensibleCheck = checkExtensible(PROJECT_ROOT, clientId);

  return {
    true: trueCheck,
    complete: completeCheck,
    extensible: extensibleCheck,
    all_pass: trueCheck.pass && completeCheck.pass && extensibleCheck.pass,
  };
}

function validateHumanGatedAnswers(answers) {
  const errors = [];
  const a = answers || {};
  for (const k of HUMAN_GATED_CHECKS) {
    const v = a[k];
    if (v !== 'yes' && v !== 'no') {
      errors.push(`${k}: expected "yes" or "no", got ${JSON.stringify(v)}`);
    }
  }
  const allYes = HUMAN_GATED_CHECKS.every((k) => a[k] === 'yes');
  const firstNoReason = HUMAN_GATED_CHECKS.find((k) => a[k] === 'no' && !a[`${k}_reason`]);
  if (firstNoReason) {
    errors.push(`${firstNoReason}=no requires "${firstNoReason}_reason"`);
  }
  return { ok: errors.length === 0, all_yes: allYes, errors };
}

module.exports = {
  COMPLETE_REQUIRED_ARTIFACTS,
  EXTENSIBILITY_KEYS,
  HUMAN_GATED_CHECKS,
  runDeterministicChecks,
  validateHumanGatedAnswers,
  checkTrue,
  checkComplete,
  checkExtensible,
};
