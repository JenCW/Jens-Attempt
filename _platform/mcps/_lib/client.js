const fs = require('fs-extra');
const path = require('path');

function getClientRootCandidates(PROJECT_ROOT) {
  return [
    path.join(PROJECT_ROOT, 'foundation', 'clients'),
    path.join(PROJECT_ROOT, 'clients'),
  ];
}

function getClientRoot(PROJECT_ROOT) {
  const candidates = getClientRootCandidates(PROJECT_ROOT);
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  // Prefer the canonical migrated path when creating new records.
  return candidates[0];
}

function normalizeClientId(input) {
  if (!input || typeof input !== 'string') return null;
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || null;
}

function requireClientId(params) {
  const raw = params?.client_id || params?.client_name || params?.client || null;
  const clientId = normalizeClientId(raw);
  if (!clientId) {
    throw new Error('client_name (or client_id) is required (lowercase-kebab-case preferred)');
  }
  return clientId;
}

function getClientDir(PROJECT_ROOT, clientId) {
  return path.join(getClientRoot(PROJECT_ROOT), clientId);
}

function getProfilePath(PROJECT_ROOT, clientId) {
  return path.join(getClientDir(PROJECT_ROOT, clientId), 'client-profile.json');
}

function mergeDeep(target, source) {
  if (!source || typeof source !== 'object') return target;
  for (const [key, value] of Object.entries(source)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      if (!target[key] || typeof target[key] !== 'object' || Array.isArray(target[key])) {
        target[key] = {};
      }
      mergeDeep(target[key], value);
    } else if (value !== undefined) {
      target[key] = value;
    }
  }
  return target;
}

async function readProfile(PROJECT_ROOT, clientId) {
  const profilePath = getProfilePath(PROJECT_ROOT, clientId);
  if (!await fs.pathExists(profilePath)) return null;
  const txt = await fs.readFile(profilePath, 'utf8');
  try {
    return JSON.parse(txt);
  } catch (error) {
    throw new Error(`Invalid JSON in client profile: ${profilePath}`);
  }
}

async function writeProfile(PROJECT_ROOT, clientId, profile) {
  const profilePath = getProfilePath(PROJECT_ROOT, clientId);
  await fs.ensureDir(path.dirname(profilePath));
  await fs.writeJson(profilePath, profile, { spaces: 2 });
  return profilePath;
}

function defaultProfile(clientId) {
  return {
    client_name: clientId,
    business_name: null,
    contact_email: null,
    industry: null,
    status: 'intake_created',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    client_specific_ids: {
      airtable_base_id: null,
      airtable_table_name: 'Leads',
      base44_portal_id: null,
      base44_portal_url: null,
    },
    automations: {
      lead_intake: {
        enabled: true,
      },
      notifications: {
        enabled: true,
      },
    },
  };
}

async function ensureClientFolder(PROJECT_ROOT, clientId) {
  const clientDir = getClientDir(PROJECT_ROOT, clientId);
  const exists = await fs.pathExists(clientDir);
  if (!exists) {
    await fs.ensureDir(clientDir);
  }
  return { clientDir, existed: exists };
}

async function ensureStandardClientFolders(PROJECT_ROOT, clientId) {
  const { clientDir, existed } = await ensureClientFolder(PROJECT_ROOT, clientId);

  const folders = [
    '01_admin',
    '02_intake',
    '02_brand',
    '03_brand_assets',
    '04_website',
    '05_forms',
    '05_deliverables',
    '06_automations',
    '07_delivery',
    '99_archive',
  ];

  for (const folder of folders) {
    await fs.ensureDir(path.join(clientDir, folder));
  }

  return { clientDir, existed, folders };
}

async function ensureProfile(PROJECT_ROOT, clientId, patch = null) {
  const existing = await readProfile(PROJECT_ROOT, clientId);
  const profile = existing || defaultProfile(clientId);
  if (patch) mergeDeep(profile, patch);
  profile.updated_at = new Date().toISOString();
  const profilePath = await writeProfile(PROJECT_ROOT, clientId, profile);
  return { profile, profilePath, created: !existing };
}

module.exports = {
  defaultProfile,
  ensureProfile,
  ensureStandardClientFolders,
  getClientDir,
  getClientRoot,
  getClientRootCandidates,
  getProfilePath,
  normalizeClientId,
  readProfile,
  requireClientId,
  writeProfile,
};
