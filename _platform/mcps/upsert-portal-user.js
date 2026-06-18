/**
 * Upsert Portal User
 *
 * Creates or updates a user in the Portal Users table (Airtable master base).
 * Used when a user signs up or confirms via Netlify Identity so their info
 * is in the client's Airtable base for the portal.
 */

module.exports = {
  description: "Create or update a portal user in Airtable Portal Users table",
  params: {
    email: { type: "string", required: true, description: "User email address" },
    name: { type: "string", required: false, description: "User full name" },
    client_id: { type: "string", required: false, description: "Client ID (assign later in Airtable if omitted)" },
    role: { type: "string", required: false, description: "Role: client, admin, viewer" },
    is_active: { type: "boolean", required: false, description: "Whether user has portal access" },
  },
  async execute(params, context) {
    const { email, name, client_id, role, is_active } = params;
    const { airtable } = context;

    if (!email) {
      return { success: false, error: "email is required" };
    }

    const emailLower = email.toLowerCase().trim();

    try {
      const base = airtable.base(process.env.AIRTABLE_MASTER_BASE_ID);

      // Check for existing record
      const existing = await base("Portal Users")
        .select({
          filterByFormula: `LOWER({email}) = LOWER("${emailLower}")`,
          maxRecords: 1,
        })
        .firstPage();

      const fields = {
        email: emailLower,
        name: name || emailLower.split("@")[0] || "Portal User",
        role: role || "client",
        is_active: is_active !== false,
      };
      if (client_id) fields.client_id = client_id;

      if (existing.length > 0) {
        const record = existing[0];
        await base("Portal Users").update(record.id, { fields });
        return {
          success: true,
          action: "updated",
          id: record.id,
          data: { ...fields, id: record.id },
        };
      }

      const created = await base("Portal Users").create([{ fields }]);
      const newRecord = created[0];
      return {
        success: true,
        action: "created",
        id: newRecord.id,
        data: { ...fields, id: newRecord.id },
      };
    } catch (error) {
      console.error("upsert-portal-user error:", error);
      return {
        success: false,
        error: error.message || "Failed to upsert portal user",
      };
    }
  },
};
