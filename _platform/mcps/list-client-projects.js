/**
 * List Client Projects
 * 
 * Returns all projects for a specific client from Airtable.
 * Used by Client Portal API to show project status and milestones.
 */

module.exports = {
  description: "List all projects for a client",
  params: {
    client_id: { type: "string", required: true, description: "Client ID" },
  },
  async execute(params, context) {
    const { client_id } = params;
    const { airtable } = context;

    if (!client_id) {
      return { success: false, error: "client_id is required" };
    }

    try {
      const base = airtable.base(process.env.AIRTABLE_MASTER_BASE_ID);
      const records = await base("Projects")
        .select({
          filterByFormula: `{client_id} = "${client_id}"`,
          sort: [{ field: "start_date", direction: "desc" }],
        })
        .all();

      const projects = records.map((record) => ({
        id: record.id,
        project_id: record.get("project_id"),
        project_name: record.get("project_name"),
        project_type: record.get("project_type"),
        status: record.get("status"),
        start_date: record.get("start_date"),
        end_date: record.get("end_date"),
        budget: record.get("budget"),
        notes: record.get("notes"),
        milestones: record.get("milestones") || [],
        progress: record.get("progress") || 0,
      }));

      return {
        success: true,
        data: projects,
        count: projects.length,
      };
    } catch (error) {
      console.error("list-client-projects error:", error);
      return {
        success: false,
        error: error.message || "Failed to list projects",
      };
    }
  },
};
