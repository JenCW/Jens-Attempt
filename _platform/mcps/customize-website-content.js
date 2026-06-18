/**
 * Customize Website Content
 *
 * Replaces branded+flow placeholder tokens in a client's website files with
 * real client content. Walks the client's website folder (04_website by default)
 * and updates .html, .css, and .js files in place.
 *
 * Token format: {{TOKEN_NAME}} — case-insensitive match.
 *
 * Tokens automatically resolved from client-profile.json + caller-supplied overrides:
 *   {{BUSINESS_NAME}}, {{TAGLINE}}, {{PHONE}}, {{EMAIL}}, {{ADDRESS}},
 *   {{INDUSTRY}}, {{SERVICES}}, {{BRAND_COLORS}}, {{BRAND_TONE}},
 *   {{CLIENT_ID}}, {{YEAR}}
 *
 * Used by: build-client-website.md (Phase 3, Step 1)
 */

const fs = require('fs-extra');
const path = require('path');
const {
  getClientDir,
  readProfile,
  requireClientId,
} = require('./_lib/client');

const REPLACEABLE_EXTENSIONS = new Set(['.html', '.css', '.js', '.json', '.txt', '.md']);

// Walk directory recursively, collect files matching extensions
async function collectFiles(dir, extensions) {
  const results = [];
  if (!await fs.pathExists(dir)) return results;
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      // Skip node_modules and hidden directories
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
      results.push(...await collectFiles(full, extensions));
    } else if (entry.isFile() && extensions.has(path.extname(entry.name).toLowerCase())) {
      results.push(full);
    }
  }
  return results;
}

// Apply all replacements to a string; returns { content, count }
function applyReplacements(content, replacements) {
  let result = content;
  let count = 0;
  for (const [token, value] of Object.entries(replacements)) {
    if (!value) continue;
    const pattern = new RegExp(`\\{\\{${token}\\}\\}`, 'gi');
    const before = result;
    result = result.replace(pattern, value);
    if (result !== before) count++;
  }
  return { content: result, count };
}

// Build the default replacements map from profile + caller overrides
function buildReplacements(profile, overrides = {}) {
  const year = String(new Date().getFullYear());
  const base = {
    BUSINESS_NAME: profile?.business_name || '',
    CLIENT_ID: profile?.client_name || '',
    EMAIL: profile?.contact_email || '',
    PHONE: profile?.contact?.phone || '',
    ADDRESS: profile?.contact?.address || '',
    INDUSTRY: profile?.industry || '',
    TAGLINE: profile?.variations?.tagline || '',
    SERVICES: profile?.variations?.services || '',
    BRAND_COLORS: profile?.variations?.brand_colors || '',
    BRAND_TONE: profile?.variations?.brand_tone || '',
    DESIGN_STYLE: profile?.variations?.design_style || '',
    YEAR: year,
  };
  // Caller overrides win
  return { ...base, ...overrides };
}

module.exports = {
  description:
    'Replaces {{TOKEN}} placeholders in a client\'s website folder with real client content ' +
    'sourced from client-profile.json. Walks 04_website/ by default. Idempotent — re-run safely.',

  params: {
    client_name: {
      type: 'string',
      required: true,
      description: 'Client ID in lowercase-kebab-case',
    },
    website_subdir: {
      type: 'string',
      required: false,
      description:
        'Subfolder within the client directory that contains the website files. ' +
        'Defaults to "04_website".',
    },
    replacements: {
      type: 'object',
      required: false,
      description:
        'Additional token→value pairs to apply (e.g. { "GA_ID": "G-XXXXXXXXXX" }). ' +
        'These are merged with profile-derived tokens; caller values win.',
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description:
        'If true, scans files and reports what would be replaced without writing anything.',
    },
  },

  async execute(params, { PROJECT_ROOT } = {}) {
    let clientId;
    try { clientId = requireClientId(params); }
    catch (e) { return { ok: false, error: e.message }; }
    const clientDir = getClientDir(PROJECT_ROOT, clientId);
    const websiteSubdir = params.website_subdir || '04_website';
    const websiteDir = path.join(clientDir, websiteSubdir);

    if (!await fs.pathExists(clientDir)) {
      return {
        ok: false,
        error:
          `Client folder not found for "${clientId}" under canonical roots: ` +
          'foundation/clients (with legacy fallback roots)',
      };
    }

    if (!await fs.pathExists(websiteDir)) {
      return {
        ok: false,
        error: `Website folder not found: ${websiteSubdir} for "${clientId}" under canonical roots ` +
               '(foundation/clients with legacy fallback roots). ' +
               'Run create-client-folder first, then add website files.',
      };
    }

    const profile = await readProfile(PROJECT_ROOT, clientId);
    if (!profile) {
      return {
        ok: false,
        error: `No client-profile.json found for "${clientId}". Run create-client-folder first.`,
      };
    }

    const replacements = buildReplacements(profile, params.replacements || {});

    const files = await collectFiles(websiteDir, REPLACEABLE_EXTENSIONS);

    if (params.dryRun) {
      const preview = [];
      for (const file of files) {
        const content = await fs.readFile(file, 'utf8');
        const { count } = applyReplacements(content, replacements);
        if (count > 0) preview.push({ file: path.relative(PROJECT_ROOT, file), replacements: count });
      }
      return {
        ok: true,
        dryRun: true,
        client_name: clientId,
        files_scanned: files.length,
        files_with_replacements: preview.length,
        preview,
        tokens_available: Object.keys(replacements),
      };
    }

    const updated = [];
    const skipped = [];

    for (const file of files) {
      const original = await fs.readFile(file, 'utf8');
      const { content, count } = applyReplacements(original, replacements);
      if (count > 0) {
        await fs.writeFile(file, content, 'utf8');
        updated.push({ file: path.relative(PROJECT_ROOT, file), replacements: count });
      } else {
        skipped.push(path.relative(PROJECT_ROOT, file));
      }
    }

    return {
      ok: true,
      client_name: clientId,
      website_dir: path.relative(PROJECT_ROOT, websiteDir),
      files_scanned: files.length,
      files_updated: updated.length,
      files_skipped: skipped.length,
      updated,
    };
  },
};
