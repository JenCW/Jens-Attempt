const fs = require('fs-extra');
const path = require('path');

const {
  ensureProfile,
  ensureStandardClientFolders,
  getClientDir,
  requireClientId,
} = require('./_lib/client');

module.exports = {
  description: 'Processes minimum client intake: ensures folders/profile, writes intake data to disk, updates profile fields',

  params: {
    client_name: {
      type: 'string',
      required: true,
      description: 'Client name in lowercase-kebab-case',
    },
    source: {
      type: 'string',
      required: false,
      description: 'Source of the intake (manual, airtable, form, etc.)',
    },
    intake_data: {
      type: 'object',
      required: true,
      description: 'Arbitrary intake payload captured from forms',
    },
  },

  async execute(params, { PROJECT_ROOT }) {
    const clientId = requireClientId(params);
    const intakeData = params.intake_data;
    if (!intakeData || typeof intakeData !== 'object') {
      throw new Error('intake_data is required and must be an object');
    }

    await ensureStandardClientFolders(PROJECT_ROOT, clientId);

    const clientDir = getClientDir(PROJECT_ROOT, clientId);
    const intakeDir = path.join(clientDir, '02_intake');
    await fs.ensureDir(intakeDir);

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const intakePath = path.join(intakeDir, `intake_${timestamp}.json`);
    await fs.writeJson(
      intakePath,
      {
        client_name: clientId,
        source: params.source || 'manual',
        captured_at: new Date().toISOString(),
        intake_data: intakeData,
      },
      { spaces: 2 }
    );

    const patch = {
      client_name: clientId,
      business_name: intakeData.business_name || intakeData.businessName || undefined,
      contact_email: intakeData.contact_email || intakeData.contactEmail || undefined,
      industry: intakeData.industry || undefined,
      status: 'intake_created',
      intake: {
        last_intake_path: path.relative(PROJECT_ROOT, intakePath),
      },
      variations: {
        design_style: intakeData.design_style || undefined,
      },
      tools: {
        crm: intakeData.crm || undefined,
        email: intakeData.email || undefined,
        calendar: intakeData.calendar || undefined,
        other_tools: intakeData.other_tools || undefined,
      },
    };

    const { profile, profilePath } = await ensureProfile(PROJECT_ROOT, clientId, patch);

    return {
      success: true,
      client_name: clientId,
      intake_path: intakePath,
      profile_path: profilePath,
      profile,
    };
  },
};

