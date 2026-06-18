// Client data — Meridian Custom Homes demo client
// Builder-facing demo. Replace with MCP server integration once live.

export const mockClientData = {
  id: "meridian-custom-homes",
  client_name: "meridian-custom-homes",
  company_name: "Meridian Custom Homes",
  business_name: "Meridian Custom Homes",
  contact_name: "Marcus",
  contact_email: "marcus@meridiancustomhomes.com",
  contact_phone: "+17145550192",
  package_type: "foundation",
  pricing: {
    setup_fee: 9500,
    managed_monthly: 1500
  },
  automations: {
    active: [
      "website_cleanup",
      "lead_capture_forms",
      "first_contact_ai",
      "lead_qualification",
      "lead_enrichment",
      "lead_confirmation",
      "backend_routing",
      "client_portal",
      "multi_channel_followup",
      "ai_call_handling",
      "forms_crm_followup",
      "ongoing_optimization",
      "brand_cleanup",
      "content_creation",
      "content_calendar",
      "performance_analytics",
      "marketing_automations",
      "monthly_strategy"
    ],
    custom: []
  },
  client_specific_ids: {
    airtable_base_id: null,
    airtable_table_name: "Leads"
  },
  target_completion_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  services: ["Brand & Website", "Lead Capture", "Referral Nurture", "AI Follow-Up"]
};

// Mock user data
export const mockUserData = {
  id: "1",
  full_name: "Marcus Webb",
  email: "marcus@meridiancustomhomes.com",
  role: "client"
};
