// Client onboarding - creates client profile and Airtable entry
import { Client } from '@/entities/all';

export async function setupNewClient(params) {
  const clientData = params.client_data || params;

  try {
    // Generate client_id from company name
    const client_id = clientData.company_name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    // Determine setup fee and monthly based on package
    let setup_fee, monthly_fee;
    if (clientData.package_type === 'brand') {
      setup_fee = clientData.brand_setup_fee || 3000;
      monthly_fee = clientData.care_plan_monthly || 0;
    } else if (clientData.package_type === 'automate') {
      setup_fee = clientData.automate_setup_fee || 5000;
      monthly_fee = clientData.care_plan_monthly || 0;
    } else { // nurture
      setup_fee = clientData.nurture_setup_fee || 12500;
      monthly_fee = clientData.managed_monthly || 1297;
    }

    // Build client profile structure
    const clientProfile = {
      client_name: client_id,
      business_name: clientData.company_name,
      package_type: clientData.package_type,
      pricing: {
        setup_fee: setup_fee,
        managed_monthly: monthly_fee
      },
      client_specific_ids: {
        airtable_base_id: "", // Will be set up later
        airtable_table_name: "Leads"
      },
      notification_contacts: {
        email: clientData.email,
        phone: clientData.phone,
        from_email: clientData.email,
        from_name: clientData.company_name
      },
      automations: {
        active: clientData.services || [],
        custom: clientData.custom_automations || []
      },
      lead_processing: {
        conversions: {
          type: clientData.industry || "generic",
          fields: []
        },
        qualification: {
          enabled: false,
          note: "Will be configured based on industry"
        }
      },
      updated_at: new Date().toISOString()
    };

    // Create client in Airtable via MCP
    const airtableData = {
      client_id: client_id,
      business_name: clientData.company_name,
      contact_name: clientData.contact_name,
      contact_email: clientData.email,
      contact_phone: clientData.phone,
      industry: clientData.industry,
      package_type: clientData.package_type,
      notes: `Setup: $${setup_fee}, Monthly: $${monthly_fee}`
    };

    const createResult = await Client.create(airtableData);

    // TODO: Save clientProfile to file system or database
    // For now, we'll return it for manual creation

    return {
      data: {
        success: true,
        client: createResult,
        client_profile: clientProfile,
        message: `Client ${clientData.company_name} created. Profile ready for deployment.`,
        next_steps: [
          `Create file: clients/${client_id}/client-profile.json`,
          `Set up Airtable base for ${clientData.company_name}`,
          `Configure industry-specific lead processing`
        ]
      },
    };
  } catch (error) {
    console.error('Setup error:', error);
    return {
      data: {
        success: false,
        error: error.message || 'Failed to create client',
      },
    };
  }
}
