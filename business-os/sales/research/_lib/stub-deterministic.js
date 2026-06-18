// Shared helpers — initiation research modules (deterministic stubs, no external APIs).
'use strict';

function djb2(str) {
  let hash = 5381;
  const s = String(str);
  for (let i = 0; i < s.length; i += 1) {
    hash = ((hash << 5) + hash) ^ s.charCodeAt(i);
  }
  return hash >>> 0;
}

function pick(seed, arr) {
  return arr[seed % arr.length];
}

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

function projectRootDefault(projectRoot) {
  const path = require('path');
  // _lib -> research -> sales -> business-os -> repo root
  return projectRoot ? path.resolve(projectRoot) : path.resolve(__dirname, '..', '..', '..', '..');
}

function assertTargetUnderClient(projectRootResolved, clientId, absoluteTarget) {
  const path = require('path');
  const absoluteClientRoot = path.normalize(path.join(projectRootResolved, 'clients', clientId));
  const normalizedFile = path.normalize(absoluteTarget);
  if (!normalizedFile.startsWith(absoluteClientRoot + path.sep) && normalizedFile !== absoluteClientRoot) {
    throw new Error('target path escapes clients/{client_id}/');
  }
}

module.exports = {
  djb2,
  pick,
  isNonEmptyString,
  isPlainObject,
  isSafeClientId,
  projectRootDefault,
  assertTargetUnderClient,
};
