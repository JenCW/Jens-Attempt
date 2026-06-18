/**
 * Trigger Retell AI Call
 *
 * L.8 — Retell AI Follow-Up Call
 * Triggers an outbound voice call to a lead via Retell AI.
 * Used in the nurture sequence after a lead has been in email drip
 * or at a specific touchpoint in the flow.
 *
 * The Retell agent is pre-configured with a script per client.
 * Lead context (name, project type) is passed as dynamic variables
 * so the voice agent can personalize the conversation.
 */

const axios = require('axios');
const { readProfile } = require('./_lib/client');

const RETELL_API_BASE = 'https://api.retellai.com/v2';

module.exports = {
  description: 'Trigger an outbound Retell AI voice call to a lead. Passes lead context as dynamic variables to personalize the AI conversation.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID. Used to load the Retell agent ID and from-number from client-profile.json.',
    },
    to_number: {
      type: 'string',
      required: true,
      description: 'Lead phone number to call in E.164 format (e.g., "+17145551234").',
    },
    lead_context: {
      type: 'object',
      required: false,
      description: 'Lead data passed as Retell dynamic variables. Recommended: { lead_name, project_type, budget_range, lead_source }.',
    },
    agent_id: {
      type: 'string',
      required: false,
      description: 'Override the Retell agent ID. Defaults to the agent_id in client-profile.json retell config.',
    },
    from_number: {
      type: 'string',
      required: false,
      description: 'Twilio/Retell phone number to call from. Defaults to profile retell.from_number or RETELL_FROM_NUMBER env var.',
    },
  },

  async execute(params, context) {
    const creds = (context && context.creds) || {};
    const { client_id, to_number, lead_context = {} } = params;
    const projectRoot = context?.PROJECT_ROOT || context?.projectRoot || process.env.PROJECT_ROOT || process.cwd();
    const retellApiKey = creds.RETELL_API_KEY || process.env.RETELL_API_KEY;

    if (!retellApiKey) {
      return { ok: false, error: 'RETELL_API_KEY not set in environment' };
    }

    if (!to_number) {
      return { ok: false, error: 'to_number is required' };
    }

    // Load client profile for Retell config
    const profile = await readProfile(projectRoot, client_id);
    if (!profile) {
      return { ok: false, error: `Client profile not found for: ${client_id}` };
    }

    const retellConfig = profile?.retell || {};
    const agentId = params.agent_id || retellConfig.agent_id || process.env.RETELL_AGENT_ID;
    const fromNumber = params.from_number || retellConfig.from_number || process.env.RETELL_FROM_NUMBER;

    if (!agentId) {
      return {
        ok: false,
        error: 'No Retell agent ID found. Set agent_id in client-profile.json retell config or pass as param.',
      };
    }

    if (!fromNumber) {
      return {
        ok: false,
        error: 'No from_number found. Set retell.from_number in client-profile.json or RETELL_FROM_NUMBER env var.',
      };
    }

    // Build dynamic variables — available to the Retell LLM during the call
    const dynamicVariables = {
      lead_name: lead_context.name || lead_context.lead_name || 'there',
      project_type: lead_context.project_type || 'your project',
      budget_range: lead_context.budget_range || '',
      lead_source: lead_context.source || lead_context.lead_source || '',
      business_name: profile.business_name || '',
      ...lead_context, // Pass through any additional context
    };

    try {
      const response = await axios.post(
        `${RETELL_API_BASE}/create-phone-call`,
        {
          agent_id: agentId,
          // Workaround: some Retell accounts require explicit override_agent_id
          // even when agent_id is provided, otherwise API may return
          // "No outbound agent id set up for phone number."
          override_agent_id: agentId,
          from_number: fromNumber,
          to_number,
          retell_llm_dynamic_variables: dynamicVariables,
          metadata: {
            client_id,
            lead_name: dynamicVariables.lead_name,
            project_type: dynamicVariables.project_type,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${retellApiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        }
      );

      const callId = response.data?.call_id;
      const callStatus = response.data?.call_status;

      console.log(`[trigger-retell-call] Call initiated: ${callId} → ${to_number} (${callStatus})`);

      return {
        ok: true,
        call_id: callId,
        call_status: callStatus,
        to_number,
        from_number: fromNumber,
        agent_id: agentId,
        client_id,
      };
    } catch (err) {
      const retellError = err.response?.data?.message || err.response?.data?.error || err.message;
      console.error('[trigger-retell-call] Retell API error:', retellError);
      return {
        ok: false,
        error: retellError,
        to_number,
        client_id,
      };
    }
  },
};
