/**
 * Create Client Folder
 *
 * Creates the standard branded+flow folder structure for a new client.
 * Idempotent — safe to call on existing clients (will not overwrite).
 * Also ensures a minimal client-profile.json exists.
 *
 * Used by: build-client-website.md (Phase 1, Step 3)
 */

const {
  ensureProfile,
  ensureStandardClientFolders,
  getClientDir,
  requireClientId,
} = require('./_lib/client');

const STANDARD_FOLDERS = [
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

module.exports = {
  description:
    'Creates the standard branded+flow folder structure for a client (01_admin through 99_archive) ' +
    'and ensures a minimal client-profile.json exists. Idempotent.',

  params: {
    client_name: {
      type: 'string',
      required: true,
      description: 'Client ID in lowercase-kebab-case (e.g. "dental-bunny")',
    },
    business_name: {
      type: 'string',
      required: false,
      description: 'Display name for the business. Saved to client-profile.json if provided.',
    },
    contact_email: {
      type: 'string',
      required: false,
      description: 'Primary contact email. Saved to client-profile.json if provided.',
    },
    industry: {
      type: 'string',
      required: false,
      description: 'Industry category. Saved to client-profile.json if provided.',
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description: 'If true, validates inputs and returns what would be created without writing anything.',
    },
  },

  async execute(params, { PROJECT_ROOT } = {}) {
    let clientId;
    try { clientId = requireClientId(params); }
    catch (e) { return { ok: false, error: e.message }; }

    if (params.dryRun) {
      const clientDir = getClientDir(PROJECT_ROOT, clientId);
      return {
        ok: true,
        dryRun: true,
        client_name: clientId,
        clientDir,
        folders: STANDARD_FOLDERS.map((f) => require('path').join(clientDir, f)),
        message: 'dryRun: no files written',
      };
    }

    const { clientDir, existed } = await ensureStandardClientFolders(PROJECT_ROOT, clientId);

    const patch = {
      client_name: clientId,
      ...(params.business_name ? { business_name: params.business_name } : {}),
      ...(params.contact_email ? { contact_email: params.contact_email } : {}),
      ...(params.industry ? { industry: params.industry } : {}),
    };

    const { profile, profilePath, created: profileCreated } = await ensureProfile(
      PROJECT_ROOT,
      clientId,
      patch
    );

    return {
      ok: true,
      client_name: clientId,
      clientDir,
      existed,
      folders: STANDARD_FOLDERS,
      profile_created: profileCreated,
      profile_path: profilePath,
      profile,
    };
  },
};
