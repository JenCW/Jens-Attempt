/**
 * List Client Deliverables
 * 
 * Returns all deliverables (files, content, reports) for a specific client.
 * Used by Client Portal API to show client assets and downloads.
 */

module.exports = {
  description: "List all deliverables for a client",
  params: {
    client_id: { type: "string", required: true, description: "Client ID" },
    type: { type: "string", required: false, description: "Filter by deliverable type" },
  },
  async execute(params, context) {
    const { client_id, type } = params;
    const { airtable } = context;

    if (!client_id) {
      return { success: false, error: "client_id is required" };
    }

    try {
      const base = airtable.base(process.env.AIRTABLE_MASTER_BASE_ID);
      
      let filterFormula = `{client_id} = "${client_id}"`;
      if (type) {
        filterFormula = `AND({client_id} = "${client_id}", {type} = "${type}")`;
      }

      const records = await base("Deliverables")
        .select({
          filterByFormula: filterFormula,
          sort: [{ field: "created_date", direction: "desc" }],
        })
        .all();

      const deliverables = records.map((record) => ({
        id: record.id,
        deliverable_id: record.get("deliverable_id"),
        name: record.get("name"),
        type: record.get("type"), // e.g., "Brand Guide", "Logo", "Website", "Report"
        description: record.get("description"),
        file_url: record.get("file_url"),
        file_type: record.get("file_type"),
        created_date: record.get("created_date"),
        updated_date: record.get("updated_date"),
        status: record.get("status"), // e.g., "Draft", "Final", "Approved"
        project_id: record.get("project_id"),
        tags: record.get("tags") || [],
      }));

      return {
        success: true,
        data: deliverables,
        count: deliverables.length,
      };
    } catch (error) {
      console.error("list-client-deliverables error:", error);
      return {
        success: false,
        error: error.message || "Failed to list deliverables",
      };
    }
  },
};
