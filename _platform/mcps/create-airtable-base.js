const fs = require('fs-extra');
const path = require('path');

const {
  ensureProfile,
  ensureStandardClientFolders,
  getClientDir,
  readProfile,
  requireClientId,
} = require('./_lib/client');

module.exports = {
  description: 'Registers (and documents) a client Airtable base; broad for any client via client-profile.json',

  params: {
    client_name: {
      type: 'string',
      required: true,
      description: 'Client name in lowercase-kebab-case',
    },
    airtable_base_id: {
      type: 'string',
      required: false,
      description: 'If provided, saves to client profile',
    },
    airtable_table_name: {
      type: 'string',
      required: false,
      description: 'If provided, saves to client profile (default: Leads)',
    },
  },

  async execute(params, { PROJECT_ROOT }) {
    const clientId = requireClientId(params);
    await ensureStandardClientFolders(PROJECT_ROOT, clientId);

    const existing = await readProfile(PROJECT_ROOT, clientId);
    const currentBaseId = existing?.client_specific_ids?.airtable_base_id || null;

    // Airtable does not reliably support base creation via standard API; treat this as registration + docs.
    const baseId = params.airtable_base_id || currentBaseId;
    const tableName = params.airtable_table_name || existing?.client_specific_ids?.airtable_table_name || 'Leads';

    const clientDir = getClientDir(PROJECT_ROOT, clientId);
    const docsDir = path.join(clientDir, '06_automations');
    await fs.ensureDir(docsDir);

    const instructionsPath = path.join(docsDir, 'AIRTABLE_SETUP.md');
    if (!await fs.pathExists(instructionsPath)) {
      await fs.writeFile(
        instructionsPath,
        `# Airtable Setup

Client: ${clientId}

## What to do
- Create (or select) the client's Airtable Base
- Copy the Base ID (looks like \`appXXXXXXXXXXXXXX\`)
- Ensure a table exists (default: \`Leads\`)
- Add the Base ID + table name to \`client-profile.json\` for \`${clientId}\` under canonical client roots
  (\`foundation/clients\` with legacy fallback) under:
  - \`client_specific_ids.airtable_base_id\`
  - \`client_specific_ids.airtable_table_name\`

## Why this MCP exists
This tool keeps all client-specific IDs centralized in the client profile so the same automations work for any client.
`,
        'utf8'
      );
    }

    if (!baseId) {
      await ensureProfile(PROJECT_ROOT, clientId, {
        client_specific_ids: {
          airtable_base_id: null,
          airtable_table_name: tableName,
        },
      });

      return {
        success: true,
        skipped: true,
        reason: 'Airtable base creation is not automated; set airtable_base_id in client profile',
        instructions_path: instructionsPath,
      };
    }

    const { profile, profilePath } = await ensureProfile(PROJECT_ROOT, clientId, {
      client_specific_ids: {
        airtable_base_id: baseId,
        airtable_table_name: tableName,
      },
    });

    return {
      success: true,
      client_name: clientId,
      airtable_base_id: baseId,
      airtable_table_name: tableName,
      profile_path: profilePath,
      profile,
      instructions_path: instructionsPath,
    };
  },
};
