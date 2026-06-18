/**
 * Get Client ID by Email
 * 
 * Smart email mapping:
 * 1. First tries email domain mapping (e.g., @enzomortgages.com → enzo-mortgages)
 * 2. Falls back to Portal Users table for personal emails (gmail, icloud, etc.)
 * 
 * Used by Client Portal API during authentication.
 */

const emailDomainMap = require('./lib/email-domain-map');

module.exports = {
  description: "Get client_id for a portal user by email (smart domain + table lookup)",
  params: {
    email: { type: "string", required: true, description: "User email address" },
  },
  async execute(params, context) {
    const { email } = params;
    const { airtable } = context;

    if (!email) {
      return { success: false, error: "email is required" };
    }

    const emailLower = email.toLowerCase().trim();

    // Strategy 1: Try domain mapping first (automatic)
    const clientIdFromDomain = emailDomainMap.getClientIdByDomain(emailLower);
    
    if (clientIdFromDomain) {
      console.log(`✓ Auto-mapped ${emailLower} → ${clientIdFromDomain} (via domain)`);
      return {
        success: true,
        data: {
          client_id: clientIdFromDomain,
          email: emailLower,
          name: email.split('@')[0], // Use email prefix as fallback name
          role: "client",
          is_active: true,
          mapping_method: "domain",
        },
      };
    }

    // Strategy 2: Fall back to Portal Users table (manual entries)
    try {
      const base = airtable.base(process.env.AIRTABLE_MASTER_BASE_ID);
      
      const records = await base("Portal Users")
        .select({
          filterByFormula: `LOWER({email}) = LOWER("${emailLower}")`,
          maxRecords: 1,
        })
        .firstPage();

      if (records.length === 0) {
        return {
          success: false,
          error: "User not found",
          hint: `Email domain not recognized and user not in Portal Users table. Either: (1) Add domain mapping for @${emailLower.split('@')[1]} or (2) Add ${emailLower} to Portal Users table in Airtable`,
        };
      }

      const record = records[0];
      const clientId = record.get("client_id");
      const isActive = record.get("is_active");

      if (!clientId) {
        return {
          success: false,
          error: "User has no client_id assigned in Portal Users table",
        };
      }

      if (isActive === false) {
        return {
          success: false,
          error: "User account is inactive",
        };
      }

      console.log(`✓ Table lookup ${emailLower} → ${clientId} (via Portal Users)`);
      return {
        success: true,
        data: {
          client_id: clientId,
          email: record.get("email"),
          name: record.get("name"),
          role: record.get("role") || "client",
          is_active: isActive !== false,
          mapping_method: "table",
        },
      };
    } catch (error) {
      console.error("get-client-id-by-email error:", error);
      return {
        success: false,
        error: error.message || "Failed to lookup user",
      };
    }
  },
};
