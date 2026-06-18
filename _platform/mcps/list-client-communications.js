/**
 * List Client Communications
 * 
 * Returns all communications (emails, calls, meetings, notes) for a specific client.
 * Used by Client Portal API to show communication history.
 */

module.exports = {
  description: "List all communications for a client",
  params: {
    client_id: { type: "string", required: true, description: "Client ID" },
    limit: { type: "number", required: false, description: "Max records to return" },
  },
  async execute(params, context) {
    const { client_id, limit } = params;
    const { airtable } = context;

    if (!client_id) {
      return { success: false, error: "client_id is required" };
    }

    try {
      const base = airtable.base(process.env.AIRTABLE_MASTER_BASE_ID);
      
      const selectOptions = {
        filterByFormula: `{client_id} = "${client_id}"`,
        sort: [{ field: "date", direction: "desc" }],
      };

      if (limit) {
        selectOptions.maxRecords = limit;
      }

      const records = await base("Communications")
        .select(selectOptions)
        .all();

      const communications = records.map((record) => ({
        id: record.id,
        communication_id: record.get("communication_id"),
        type: record.get("type"), // e.g., "Email", "Call", "Meeting", "Note"
        subject: record.get("subject"),
        summary: record.get("summary"),
        date: record.get("date"),
        direction: record.get("direction"), // "Inbound" or "Outbound"
        contact: record.get("contact"),
        tags: record.get("tags") || [],
        project_id: record.get("project_id"),
        attachments: record.get("attachments") || [],
      }));

      return {
        success: true,
        data: communications,
        count: communications.length,
      };
    } catch (error) {
      console.error("list-client-communications error:", error);
      return {
        success: false,
        error: error.message || "Failed to list communications",
      };
    }
  },
};
