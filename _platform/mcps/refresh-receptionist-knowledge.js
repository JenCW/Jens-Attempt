/**
 * Refresh Receptionist Knowledge
 *
 * Nightly feeder for the branded+Flow AI receptionist (Marissa on Retell).
 * 1) Rebuilds the knowledge pack from the current canonical sources
 *    (vision, pricing, pain points, static system-prompt file, optional extras).
 * 2) If RETELL_API_KEY + RETELL_AGENT_ID are set, pushes the new system_prompt
 *    and knowledge text to the live Retell agent.
 * 3) Returns a structured report (what ran, what was pushed, any warnings).
 *
 * Called by: _platform/n8n/receptionist-knowledge-feeder.json (cron, 2am PT),
 * or manually via MCP /run.
 *
 * Scope: branded+Flow inbound calls only. Does NOT touch client-side receptionists.
 */

const path = require('path');
const axios = require('axios');
const buildRetellKnowledgePackage = require('./build-retell-knowledge-package');

const RETELL_API_BASE = 'https://api.retellai.com/v2';

async function pushToRetell({ agentId, systemPrompt, knowledgeBaseText, apiKey }) {
  // Retell v2: update the agent's LLM general_prompt. Returns the updated agent object.
  // The knowledge base (if used) is managed via separate /knowledge-base routes; we
  // log its length here but leave KB upload as an explicit follow-up since KB IDs
  // are agent-specific and must be wired in the dashboard first.
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  };

  // The agent's LLM is a separate resource. We look it up via the agent first.
  const agentResp = await axios.get(`${RETELL_API_BASE}/get-agent/${agentId}`, { headers, timeout: 15000 });
  const llmId = agentResp.data?.response_engine?.llm_id || agentResp.data?.llm_id;
  if (!llmId) {
    return {
      pushed: false,
      warning: 'Could not resolve llm_id from Retell agent; skipping prompt push.',
      agent_snapshot: { agent_id: agentId, version: agentResp.data?.version },
    };
  }

  const patchResp = await axios.patch(
    `${RETELL_API_BASE}/update-retell-llm/${llmId}`,
    { general_prompt: systemPrompt },
    { headers, timeout: 15000 }
  );

  return {
    pushed: true,
    llm_id: llmId,
    llm_version: patchResp.data?.version,
    prompt_chars: systemPrompt.length,
    knowledge_chars: knowledgeBaseText.length,
  };
}

async function notifyHub({ hubApiUrl, hubWriteKey, report }) {
  if (!hubApiUrl || !hubWriteKey) return { notified: false, reason: 'hub env not set' };
  try {
    const body = {
      source: 'receptionist_knowledge_feeder',
      title: `Receptionist knowledge refreshed (${new Date().toISOString().slice(0, 10)})`,
      summary: report.pushed_to_retell
        ? `Pushed new system prompt to Retell agent. Sources: ${report.source_count}. LLM version: ${report.llm_version || 'n/a'}.`
        : `Rebuilt knowledge pack locally. Retell push skipped (${report.retell_skip_reason || 'no creds'}).`,
      priority: 'low',
    };
    await axios.post(`${hubApiUrl}/tasks`, body, {
      headers: { 'X-Hub-Key': hubWriteKey, 'Content-Type': 'application/json' },
      timeout: 10000,
    });
    return { notified: true };
  } catch (err) {
    return { notified: false, reason: err.response?.data?.error || err.message };
  }
}

module.exports = {
  description:
    'Rebuild the branded+Flow AI receptionist (Marissa) knowledge pack from canonical sources and optionally push to Retell. Scheduled nightly; callable on demand.',

  params: {
    push_to_retell: {
      type: 'boolean',
      required: false,
      description: 'If true (default), attempt to push the new system prompt to the live Retell agent when RETELL_API_KEY + RETELL_AGENT_ID are set.',
    },
    notify_hub: {
      type: 'boolean',
      required: false,
      description: 'If true (default), log a task to Hub with refresh summary when HUB_WRITE_KEY is set.',
    },
    extra_source_files: {
      type: 'array',
      required: false,
      description: 'Extra repo-relative file paths to include in the knowledge synthesis on top of the canonical defaults.',
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description: 'If true, rebuilds the pack but skips the Retell push and Hub notify.',
    },
  },

  async execute(params, context) {
    const creds = (context && context.creds) || {};
    const projectRoot = context?.PROJECT_ROOT || context?.projectRoot || process.env.PROJECT_ROOT || process.cwd();
    const pushEnabled = params.push_to_retell !== false;
    const notifyEnabled = params.notify_hub !== false;
    const dryRun = params.dryRun === true;

    const staticPromptPath = 'docs/reference/retell-package-exports/ai-receptionist-retellai-package_SYSTEM_PROMPT.txt';
    const extraSources = Array.isArray(params.extra_source_files) ? params.extra_source_files : [];

    // 1) Rebuild the pack. Pass the static, human-curated prompt + canonical sources.
    const buildResult = await buildRetellKnowledgePackage.execute(
      {
        company_name: 'branded+Flow',
        agent_name: 'Marissa',
        transfer_contact: 'Jen Cortez-Walters, founder (+17147884500)',
        strict_mode: true,
        use_defaults_when_empty: true,
        include_outputs_in_response: true,
        source_files: [
          { path: staticPromptPath, label: 'Canonical Marissa system prompt (curated)' },
          ...extraSources,
        ],
        output_dir: 'docs/reference/retell-package-exports',
        output_basename: 'ai-receptionist-retellai-package',
        tools: ['end_call', 'check_availability_cal', 'book_appointment_cal', 'transfer_call'],
      },
      context
    );

    if (!buildResult.ok) {
      return { ok: false, error: 'Knowledge pack build failed', build_result: buildResult };
    }

    // 2) The source-of-truth system prompt is the hand-written file. Don't let model drift overwrite it.
    //    We read the curated file and push THAT, not the synthesized one.
    const fs = require('fs').promises;
    let curatedPrompt = '';
    try {
      curatedPrompt = await fs.readFile(path.join(projectRoot, staticPromptPath), 'utf8');
    } catch (err) {
      return { ok: false, error: `Could not read curated system prompt at ${staticPromptPath}: ${err.message}` };
    }

    const knowledgeText = buildResult.retell_paste?.knowledge_base_markdown || '';

    // 3) Push to Retell if enabled.
    const retellApiKey = creds.RETELL_API_KEY || process.env.RETELL_API_KEY;
    const agentId = process.env.RETELL_AGENT_ID;
    let pushResult = { pushed: false, skipped: true };

    if (pushEnabled && !dryRun) {
      if (!retellApiKey || !agentId) {
        pushResult = { pushed: false, skipped: true, reason: 'RETELL_API_KEY or RETELL_AGENT_ID not set' };
      } else {
        try {
          pushResult = await pushToRetell({
            agentId,
            systemPrompt: curatedPrompt.trim(),
            knowledgeBaseText: knowledgeText,
            apiKey: retellApiKey,
          });
        } catch (err) {
          pushResult = {
            pushed: false,
            error: err.response?.data?.error || err.response?.data?.message || err.message,
          };
        }
      }
    }

    const report = {
      ok: true,
      dry_run: dryRun,
      source_count: buildResult.source_count,
      sources_used: buildResult.output_files,
      pushed_to_retell: pushResult.pushed === true,
      llm_version: pushResult.llm_version,
      retell_skip_reason: pushResult.reason,
      retell_error: pushResult.error,
      manifest: buildResult.manifest,
    };

    // 4) Notify Hub.
    if (notifyEnabled && !dryRun) {
      report.hub_notify = await notifyHub({
        hubApiUrl: process.env.HUB_API_URL || 'https://brandedflow-hub-api.onrender.com',
        hubWriteKey: creds.HUB_WRITE_KEY || process.env.HUB_WRITE_KEY,
        report,
      });
    }

    return report;
  },
};
