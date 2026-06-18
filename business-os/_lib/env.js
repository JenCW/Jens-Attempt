/**
 * Env loader for business-os department agents.
 *
 * Single source of truth for env-var fallback chains and default values.
 * Callers declare which slots they need; module resolves the actual
 * process.env keys and reports anything still missing.
 *
 * Usage:
 *   const { loadEnv } = require('../_lib/env');
 *   const { values, missing } = loadEnv({
 *     required: ['airtableToken', 'airtableBase'],
 *     optional: ['stripeKey'],
 *   });
 *   if (missing.length) {
 *     applyMissingEnv(report, missing, 'Finance');
 *     return writeStatus(OUTPUT_PATH, report, 'finance');
 *   }
 *   const { airtableToken, airtableBase, stripeKey } = values;
 */

const SLOTS = {
  airtableToken: {
    keys: ['AIRTABLE_BROAD_PERSONAL_ACCESS_TOKEN', 'AIRTABLE_API_KEY'],
    label: 'AIRTABLE_BROAD_PERSONAL_ACCESS_TOKEN (or AIRTABLE_API_KEY)',
  },
  airtableBase: {
    keys: ['AIRTABLE_MASTER_BASE_ID'],
    default: 'appYXzdeB0MUlwqFN',
  },
  stripeKey: { keys: ['STRIPE_SECRET_KEY'] },
  renderApi: {
    keys: ['RENDER_API', 'NEW_CURSOR_VSC_MANUS_RENDER_API'],
    label: 'RENDER_API (or NEW_CURSOR_VSC_MANUS_RENDER_API)',
  },
  bfApiKey: { keys: ['BF_API_KEY'] },
  bfMemoryUrl: {
    keys: ['BF_MEMORY_API_URL'],
    default: 'https://bf-context-stream.onrender.com',
  },

  // n8n
  n8nApiKey: {
    keys: ['N8N_API_KEY', 'MANUS_N8N_API_KEY'],
    label: 'N8N_API_KEY (or MANUS_N8N_API_KEY)',
  },
  n8nUrl: {
    keys: ['N8N_URL'],
    default: 'https://n8n-automation-r6iy.onrender.com',
  },

  // hub + mcp
  hubApiUrl: {
    keys: ['HUB_API_URL'],
    default: 'https://brandedflow-hub-api.onrender.com',
  },
  mcpUrl: {
    keys: ['MCP_URL'],
    default: 'https://brandedflow.onrender.com',
  },
  mcpApiKey: { keys: ['MCP_API_KEY'] },

  // Retell
  retellKey: { keys: ['RETELL_API_KEY'] },
  retellAgent: { keys: ['RETELL_VOICE_AGENT_ID'] },

  // Outlook / Azure Graph
  azureTenant: { keys: ['AZURE_TENANT_ID'] },
  azureClient: { keys: ['AZURE_CLIENT_ID'] },
  azureSecret: { keys: ['AZURE_CLIENT_SECRET'] },
  outlookMailbox: {
    keys: ['OUTLOOK_MAILBOX'],
    default: 'jen@brandedandflow.com',
  },

  // Anthropic
  anthropicKey: { keys: ['ANTHROPIC_API_KEY'] },

  // Twilio
  twilioSid: { keys: ['TWILIO_ACCOUNT_SID'] },
  twilioAuth: { keys: ['TWILIO_AUTH_TOKEN'] },

  // Sales — Instantly + Apify + sales-agent-api
  instantlyKey: {
    keys: ['INSTANTLY_API_KEY', 'INSTANTLY_API_TOKEN'],
    label: 'INSTANTLY_API_KEY (or INSTANTLY_API_TOKEN)',
  },
  instantlyWorkspace: {
    keys: ['INSTANTLY_WORKSPACE_ID', 'INSTANTLY_WORKSPACE'],
    label: 'INSTANTLY_WORKSPACE_ID (or INSTANTLY_WORKSPACE)',
  },
  instantlyCampaign: { keys: ['INSTANTLY_CAMPAIGN_ID'] },
  apifyToken: { keys: ['APIFY_API_TOKEN'] },
  salesAgentApiUrl: {
    keys: ['SALES_AGENT_API_URL'],
    default: 'https://sales-agent-api-usdl.onrender.com',
  },
};

function resolve(slot) {
  const def = SLOTS[slot];
  if (!def) throw new Error(`Unknown env slot: ${slot}`);
  for (const k of def.keys) {
    const v = process.env[k];
    if (v && String(v).trim() !== '') return v;
  }
  return def.default;
}

function labelFor(slot) {
  const def = SLOTS[slot];
  return def.label || def.keys.join(' (or ') + (def.keys.length > 1 ? ')' : '');
}

function loadEnv({ required = [], optional = [] } = {}) {
  const values = {};
  for (const slot of [...required, ...optional]) {
    values[slot] = resolve(slot);
  }
  const missing = required.filter((slot) => values[slot] === undefined).map(labelFor);
  return { values, missing };
}

module.exports = { loadEnv, SLOTS };
