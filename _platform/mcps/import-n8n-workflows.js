#!/usr/bin/env node

/**
 * Import or update n8n workflows via MCP
 *
 * Automates create (POST) and full replace update (PUT) using server-stored credentials.
 * No need to manually set N8N_URL and N8N_API_KEY — uses server config.
 *
 * Create (POST) — no workflow ids:
 * {
 *   "automation": "import-n8n-workflows",
 *   "params": {
 *     "client": "enzo-mortgages",
 *     "workflow_files": ["setup-new-client-project.json"]
 *   }
 * }
 *
 * Update in place (PUT) — map files to existing n8n workflow ids:
 * {
 *   "automation": "import-n8n-workflows",
 *   "params": {
 *     "workflow_files": ["client-onboarding-workflow.json", "complete-lead-capture-pipeline.json"],
 *     "updates": [
 *       { "fileName": "client-onboarding-workflow.json", "workflowId": "42" },
 *       { "fileName": "complete-lead-capture-pipeline.json", "workflowId": "43" }
 *     ]
 *   }
 * }
 *
 * Single-file update shortcut (exactly one file in workflow_files):
 * {
 *   "automation": "import-n8n-workflows",
 *   "params": {
 *     "workflow_files": ["setup-new-client-project.json"],
 *     "workflow_id": "17"
 *   }
 * }
 */

const path = require('path');
const fs = require('fs');
const axios = require('axios');
const { stripReadOnlyWorkflowFields } = require('./lib/n8n-workflow-sanitize');

function buildWorkflowIdByFileName(params) {
  const { workflow_files, updates, workflow_id } = params;
  const map = new Map();

  if (Array.isArray(updates)) {
    for (const entry of updates) {
      if (!entry || typeof entry !== 'object') {
        continue;
      }
      const { fileName, workflowId } = entry;
      if (fileName && workflowId != null && String(workflowId).trim() !== '') {
        map.set(fileName, String(workflowId).trim());
      }
    }
  }

  if (
    Array.isArray(workflow_files) &&
    workflow_files.length === 1 &&
    workflow_id != null &&
    String(workflow_id).trim() !== ''
  ) {
    map.set(workflow_files[0], String(workflow_id).trim());
  }

  return map;
}

function mergeUpdateFileNames(workflowsToImport, updates) {
  if (!Array.isArray(updates) || updates.length === 0) {
    return workflowsToImport;
  }
  const seen = new Set(workflowsToImport);
  const merged = [...workflowsToImport];
  for (const entry of updates) {
    const name = entry && entry.fileName;
    if (name && !seen.has(name)) {
      seen.add(name);
      merged.push(name);
    }
  }
  return merged;
}

module.exports = {
  description: 'Import n8n workflows automatically using server-stored credentials',

  async execute(params = {}, context = {}) {
    const creds = (context && context.creds) || {};
    const { client = 'enzo-mortgages', workflow_files = null, updates = null, workflow_id = null } = params;
    const { PROJECT_ROOT } = context;

    // Get n8n credentials from environment (set in MCP server .env)
    const n8nUrl = process.env.N8N_URL;
    const n8nApiKey = creds.N8N_API_KEY || process.env.N8N_API_KEY;

    if (!n8nUrl || !n8nApiKey) {
      return {
        success: false,
        error: 'Missing n8n credentials',
        message: 'N8N_URL and N8N_API_KEY must be set in the MCP server environment',
        help:
          'Add these to _platform/mcp-server/.env locally, or to Render env for the MCP service:\n' +
          'N8N_URL=https://your-instance.app.n8n.cloud\n' +
          'N8N_API_KEY=your-api-key-here',
      };
    }

    // Set environment variables for the import script
    process.env.N8N_URL = n8nUrl;
    process.env.N8N_API_KEY = n8nApiKey;

    try {
      // Determine which folders may contain workflow JSONs.
      // Shared workflows live at _platform/n8n/. Phase-owned workflows live in their
      // workspace folder, e.g. client-delivery-factory/workspaces/onboarding/n8n/.
      const workflowDirCandidates = [
        path.join(PROJECT_ROOT, '4-automate', 'n8n'),
        path.join(PROJECT_ROOT, '4-automate', 'n8n', 'n8n'), // legacy nested path
        path.join(PROJECT_ROOT, 'automations', 'workflows', 'n8n'), // legacy path
      ];
      const workspacesN8nRoot = path.join(PROJECT_ROOT, 'client-delivery-factory', 'workspaces');
      if (fs.existsSync(workspacesN8nRoot)) {
        for (const entry of fs.readdirSync(workspacesN8nRoot, { withFileTypes: true })) {
          if (!entry.isDirectory() || entry.name.startsWith('_') || entry.name.startsWith('.')) continue;
          const wsN8n = path.join(workspacesN8nRoot, entry.name, 'n8n');
          if (fs.existsSync(wsN8n)) workflowDirCandidates.push(wsN8n);
        }
      }
      // Keep workflowsDir for legacy log output; per-file resolution happens below.
      const workflowsDir =
        workflowDirCandidates.find((candidate) => fs.existsSync(candidate)) || workflowDirCandidates[0];

      function resolveWorkflowPath(fileName) {
        for (const dir of workflowDirCandidates) {
          const p = path.join(dir, fileName);
          if (fs.existsSync(p)) return p;
        }
        return path.join(workflowsDir, fileName); // fallback for error reporting
      }

      let workflowsToImport;
      if (workflow_files && Array.isArray(workflow_files) && workflow_files.length > 0) {
        workflowsToImport = workflow_files;
      } else {
        // Default: import only the in-use workflows
        workflowsToImport = [
          'setup-new-client-project.json',
          'client-onboarding-workflow.json',
          'complete-lead-capture-pipeline.json',
        ];
      }

      workflowsToImport = mergeUpdateFileNames(workflowsToImport, updates);

      const workflowIdByFileName = buildWorkflowIdByFileName({
        workflow_files,
        updates,
        workflow_id,
      });

      const axiosJsonHeaders = {
        'X-N8N-API-KEY': n8nApiKey,
        'Content-Type': 'application/json',
      };

      // Import workflows using n8n API
      const results = [];

      for (const fileName of workflowsToImport) {
        const filePath = resolveWorkflowPath(fileName);
        const existingWorkflowId = workflowIdByFileName.get(fileName);

        if (!fs.existsSync(filePath)) {
          results.push({
            fileName,
            success: false,
            error: 'File not found',
            skipped: true,
            workflowId: existingWorkflowId || null,
            operation: existingWorkflowId ? 'update' : 'create',
          });
          continue;
        }

        try {
          const workflowJson = fs.readFileSync(filePath, 'utf8');
          const workflow = JSON.parse(workflowJson);

          stripReadOnlyWorkflowFields(workflow);

          let response;
          let operation;

          if (existingWorkflowId) {
            operation = 'update';
            response = await axios.put(
              `${n8nUrl}/api/v1/workflows/${encodeURIComponent(existingWorkflowId)}`,
              workflow,
              { headers: axiosJsonHeaders },
            );
          } else {
            operation = 'create';
            response = await axios.post(`${n8nUrl}/api/v1/workflows`, workflow, {
              headers: axiosJsonHeaders,
            });
          }

          const returnedId = response.data && response.data.id != null ? String(response.data.id) : null;

          results.push({
            fileName,
            success: true,
            workflowId: returnedId || existingWorkflowId || null,
            workflowName: (response.data && response.data.name) || workflow.name,
            message: operation === 'update' ? 'Updated successfully' : 'Imported successfully',
            operation,
          });

          await new Promise((resolve) => setTimeout(resolve, 500));
        } catch (error) {
          const operation = existingWorkflowId ? 'update' : 'create';

          if (!existingWorkflowId && error.response && error.response.status === 409) {
            results.push({
              fileName,
              success: false,
              error: 'Workflow already exists',
              skipped: true,
              workflowId: null,
              operation: 'create',
            });
          } else {
            const errorMessage = error.response
              ? `${error.response.status}: ${JSON.stringify(error.response.data)}`
              : error.message;

            results.push({
              fileName,
              success: false,
              error: errorMessage,
              workflowId: existingWorkflowId || null,
              operation,
            });
          }
        }
      }

      const successful = results.filter((r) => r.success).length;
      const failed = results.filter((r) => !r.success && !r.skipped).length;
      const skipped = results.filter((r) => r.skipped || (r.error && r.error.includes('already exists'))).length;
      const created = results.filter((r) => r.success && r.operation === 'create').length;
      const updated = results.filter((r) => r.success && r.operation === 'update').length;

      return {
        success: true,
        summary: {
          total: results.length,
          successful,
          failed,
          skipped,
          created,
          updated,
        },
        results: results.map((r) => ({
          fileName: r.fileName,
          status: r.success ? (r.operation === 'update' ? 'updated' : 'imported') : r.skipped ? 'skipped' : 'failed',
          workflowId: r.workflowId || null,
          workflowName: r.workflowName || r.fileName,
          operation: r.operation || null,
          error: r.error || null,
        })),
        message: `Imported ${created} workflow(s), updated ${updated}, ${skipped} skipped, ${failed} failed`,
        next_steps: [
          'Open n8n and review imported workflows',
          'Configure credentials (Airtable, Resend, Twilio)',
          'Update environment variables in workflow nodes',
          'Test workflows with sample data',
          'Activate workflows when ready',
        ],
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        stack: error.stack,
      };
    }
  },
};
