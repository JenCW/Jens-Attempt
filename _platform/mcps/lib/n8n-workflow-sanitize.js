/**
 * Strip fields n8n REST API rejects on POST/PUT /workflows.
 */

function stripReadOnlyWorkflowFields(workflow) {
  delete workflow.active;
  delete workflow.id;
  delete workflow.createdAt;
  delete workflow.updatedAt;
  delete workflow.tags;
  delete workflow.triggerCount;
  delete workflow.versionId;
  delete workflow.pinData;
  delete workflow.meta;
  delete workflow.staticData;

  if (workflow.settings && typeof workflow.settings === 'object') {
    const allowed = new Set([
      'executionOrder',
      'saveManualExecutions',
      'saveDataErrorExecution',
      'saveDataSuccessExecution',
      'saveExecutionProgress',
      'executionTimeout',
      'errorWorkflow',
      'timezone',
    ]);
    const next = {};
    for (const k of Object.keys(workflow.settings)) {
      if (allowed.has(k)) next[k] = workflow.settings[k];
    }
    if (Object.keys(next).length > 0) {
      workflow.settings = next;
    } else {
      delete workflow.settings;
    }
  }
}

module.exports = { stripReadOnlyWorkflowFields };
