const Airtable = require('airtable');

module.exports = {
  description: 'Add client to Airtable Clients table after successful onboarding',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID in lowercase-kebab-case (e.g., "dental-bunny")',
    },
    business_name: {
      type: 'string',
      required: true,
      description: 'Business display name',
    },
    contact_name: {
      type: 'string',
      required: false,
      description: 'Primary contact name',
    },
    contact_email: {
      type: 'string',
      required: true,
      description: 'Primary contact email',
    },
    contact_phone: {
      type: 'string',
      required: false,
      description: 'Contact phone number',
    },
    industry: {
      type: 'string',
      required: false,
      description: 'Industry (Real Estate, Healthcare, Food & Beverage, Professional Services, Other)',
    },
    package_type: {
      type: 'string',
      required: false,
      description: 'Package type (Sprint, Monthly, Annual)',
    },
    notes: {
      type: 'string',
      required: false,
      description: 'Additional notes about client',
    },
  },

  async execute(params, context) {
    const creds = (context && context.creds) || {};
    const AIRTABLE_API_KEY =
      creds.AIRTABLE_API_KEY || (context && context.AIRTABLE_API_KEY) || process.env.AIRTABLE_API_KEY;
    const AIRTABLE_MASTER_BASE_ID = (context && context.AIRTABLE_MASTER_BASE_ID) || process.env.AIRTABLE_MASTER_BASE_ID;
    if (!AIRTABLE_API_KEY || !AIRTABLE_MASTER_BASE_ID) {
      throw new Error('Missing Airtable credentials (AIRTABLE_API_KEY or AIRTABLE_MASTER_BASE_ID)');
    }

    // Initialize Airtable
    const base = new Airtable({ apiKey: AIRTABLE_API_KEY }).base(AIRTABLE_MASTER_BASE_ID);

    try {
      // Create record in Clients table
      const records = await base('Clients').create([
        {
          fields: {
            client_id: params.client_id,
            business_name: params.business_name,
            contact_name: params.contact_name || '',
            contact_email: params.contact_email,
            contact_phone: params.contact_phone || '',
            industry: params.industry || 'Other',
            package_type: params.package_type || 'Monthly',
            status: 'Onboarding',
            onboarded_date: new Date().toISOString().split('T')[0],
            portal_access: false, // Will be set to true after portal account is created
            notes: params.notes || '',
          },
        },
      ]);

      const record = records[0];

      return {
        success: true,
        message: 'Client added to Airtable Clients table',
        airtable_record_id: record.id,
        client_id: params.client_id,
        fields: record.fields,
      };
    } catch (error) {
      console.error('Error adding client to Airtable:', error);
      
      // Check if client already exists
      if (error.message && error.message.includes('duplicate')) {
        return {
          success: false,
          error: 'Client already exists in Airtable',
          client_id: params.client_id,
        };
      }

      throw new Error(`Failed to add client to Airtable: ${error.message}`);
    }
  },
};
