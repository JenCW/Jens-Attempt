/**
 * Extract Client Info
 *
 * Reads intake and brand files from a client folder and returns structured data:
 * business name, services, contact info, brand colors, tagline, tone.
 *
 * Reads from first existing root in this order:
 *   clients/{client_name}/...
 *   legacy clients/{client_name}/...
 *   clients/{client_name}/...
 * Files:
 *   01_intake/*.{txt,md}
 *   02_brand/*.{txt,md}
 *   client-profile.json (as fallback/supplement)
 *
 * Used by: build-client-website.md (Phase 1, Step 6)
 */

const fs = require('fs-extra');
const path = require('path');
const {
  getClientDir,
  readProfile,
  requireClientId,
} = require('./_lib/client');

// Pattern-match key: value lines from free-form text files
function extractKeyValues(text) {
  const result = {};
  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^([A-Za-z][A-Za-z0-9 _/-]{1,40})\s*[:：]\s*(.+)$/);
    if (match) {
      const key = match[1].trim().toLowerCase().replace(/\s+/g, '_');
      const value = match[2].trim();
      if (key && value) result[key] = value;
    }
  }
  return result;
}

// Read all .txt and .md files from a directory (non-recursive)
async function readTextFiles(dir) {
  const files = {};
  if (!await fs.pathExists(dir)) return files;
  const entries = await fs.readdir(dir);
  for (const entry of entries) {
    if (!/\.(txt|md)$/i.test(entry)) continue;
    const filePath = path.join(dir, entry);
    const stat = await fs.stat(filePath);
    if (!stat.isFile()) continue;
    files[entry] = await fs.readFile(filePath, 'utf8');
  }
  return files;
}

// Merge extracted key-value maps, later entries win
function mergeExtracted(...maps) {
  return Object.assign({}, ...maps);
}

module.exports = {
  description:
    'Reads intake and brand files from a client folder and returns structured client info ' +
    '(business name, services, contact, brand colors, tagline, tone). Supplements with client-profile.json.',

  params: {
    client_name: {
      type: 'string',
      required: true,
      description: 'Client ID in lowercase-kebab-case',
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description: 'If true, lists the files that would be read without parsing them.',
    },
  },

  async execute(params, { PROJECT_ROOT } = {}) {
    let clientId;
    try { clientId = requireClientId(params); }
    catch (e) { return { ok: false, error: e.message }; }
    const clientDir = getClientDir(PROJECT_ROOT, clientId);

    if (!await fs.pathExists(clientDir)) {
      return { ok: false, error: `Client folder not found: ${clientDir}` };
    }

    const intakeDir = path.join(clientDir, '01_intake');
    const brandDir = path.join(clientDir, '02_brand');

    if (params.dryRun) {
      const intakeFiles = await fs.pathExists(intakeDir) ? await fs.readdir(intakeDir) : [];
      const brandFiles = await fs.pathExists(brandDir) ? await fs.readdir(brandDir) : [];
      return {
        ok: true,
        dryRun: true,
        client_name: clientId,
        would_read: {
          intake: intakeFiles.filter((f) => /\.(txt|md)$/i.test(f)),
          brand: brandFiles.filter((f) => /\.(txt|md)$/i.test(f)),
          profile: 'client-profile.json',
        },
      };
    }

    const [intakeFiles, brandFiles] = await Promise.all([
      readTextFiles(intakeDir),
      readTextFiles(brandDir),
    ]);

    const profile = await readProfile(PROJECT_ROOT, clientId);

    // Extract key-value pairs from all files
    const intakeKV = mergeExtracted(...Object.values(intakeFiles).map(extractKeyValues));
    const brandKV = mergeExtracted(...Object.values(brandFiles).map(extractKeyValues));

    // Build structured info — profile fields take precedence for identity fields
    const info = {
      business_name:
        profile?.business_name ||
        intakeKV.business_name ||
        intakeKV.company_name ||
        intakeKV.name ||
        null,
      contact_email:
        profile?.contact_email || intakeKV.email || intakeKV.contact_email || null,
      contact_phone:
        profile?.contact?.phone || intakeKV.phone || intakeKV.contact_phone || null,
      contact_address:
        intakeKV.address || intakeKV.location || null,
      industry: profile?.industry || intakeKV.industry || null,
      tagline: intakeKV.tagline || intakeKV.slogan || brandKV.tagline || brandKV.slogan || null,
      services: intakeKV.services || intakeKV.offerings || null,
      target_market: intakeKV.target_market || intakeKV.target_audience || intakeKV.audience || null,
      brand_colors: brandKV.brand_colors || brandKV.colors || brandKV.color_palette || null,
      brand_tone: brandKV.brand_tone || brandKV.tone || brandKV.voice || null,
      design_style:
        profile?.variations?.design_style || brandKV.design_style || brandKV.style || null,
      // Raw key-values for use in customize-website-content replacements
      _intake_kv: intakeKV,
      _brand_kv: brandKV,
    };

    return {
      ok: true,
      client_name: clientId,
      files_read: {
        intake: Object.keys(intakeFiles),
        brand: Object.keys(brandFiles),
      },
      info,
    };
  },
};
