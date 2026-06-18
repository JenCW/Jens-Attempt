/**
 * Qualify Lead with Claude
 *
 * Replaces rule-based lead scoring in n8n with Claude-powered qualification.
 * Evaluates lead signals and returns a tier (hot/medium/cold) with reasoning.
 *
 * Called by: n8n after L.4 MCP Lead Router writes lead to Airtable
 * Returns to: n8n, which routes to the correct nurture flow based on tier
 */

const axios = require('axios');
const { readProfile } = require('./_lib/client');

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_MODEL = 'claude-haiku-4-5-20251001'; // Fast + cheap for qualification

// Build the scoring prompt — uses client niche context if available
function buildQualificationPrompt(lead, profile) {
  const niche = profile?.niche || 'general business';
  const hotCriteria = profile?.qualification?.hot_criteria || [
    'Has defined budget',
    'Clear project timeline within 90 days',
    'Specific project scope described',
    'Decision maker or influencer',
  ];
  const coldCriteria = profile?.qualification?.cold_criteria || [
    'No budget mentioned or clearly out of range',
    'No timeline or vague future interest',
    'Browsing/researching only',
    'Missing contact information',
  ];

  return `You are a lead qualification specialist for ${niche} businesses. Evaluate this incoming lead and classify it as HOT, MEDIUM, or COLD.

HOT criteria (any 2+ = hot):
${hotCriteria.map(c => `- ${c}`).join('\n')}

COLD criteria (any 1 = cold unless overridden by hot signal):
${coldCriteria.map(c => `- ${c}`).join('\n')}

MEDIUM = doesn't clearly meet hot or cold thresholds.

LEAD DATA:
Name: ${lead.name || 'Unknown'}
Email: ${lead.email || 'Not provided'}
Phone: ${lead.phone || 'Not provided'}
Project Type: ${lead.project_type || lead.projectType || 'Not specified'}
Budget Range: ${lead.budget_range || lead.budget || 'Not specified'}
Timeline: ${lead.timeline || 'Not specified'}
Source: ${lead.source || lead.utm_source || 'Direct'}
Notes / Message: ${lead.notes || lead.message || lead.description || 'None'}
${lead.location ? `Location: ${lead.location}` : ''}

Respond with ONLY valid JSON in this exact format:
{
  "tier": "hot" | "medium" | "cold",
  "score": <integer 0-100>,
  "reasoning": "<one or two sentences explaining the classification>",
  "signals": ["<positive signal 1>", "<positive signal 2>"],
  "flags": ["<concern or missing info 1>"]
}`;
}

module.exports = {
  description: 'Qualify an incoming lead using Claude. Returns tier (hot/medium/cold), score, reasoning, and signals. Replaces rule-based n8n scoring.',

  params: {
    client_id: {
      type: 'string',
      required: true,
      description: 'Client ID (e.g., "enzo-mortgages"). Used to load niche-specific scoring criteria from client profile.',
    },
    lead: {
      type: 'object',
      required: true,
      description: 'Lead data object. Expected fields: name, email, phone, project_type, budget_range, timeline, source, notes.',
    },
    lead_id: {
      type: 'string',
      required: false,
      description: 'Airtable record ID of the lead (for logging / traceability).',
    },
  },

  async execute(params, context) {
    const creds = (context && context.creds) || {};
    const { client_id, lead, lead_id } = params;
    const projectRoot = context?.PROJECT_ROOT || context?.projectRoot || process.env.PROJECT_ROOT || process.cwd();
    const apiKey = creds.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      return {
        ok: false,
        error: 'ANTHROPIC_API_KEY not set in environment',
        tier: 'medium', // Safe fallback — don't block pipeline
        score: 50,
        reasoning: 'Claude qualification unavailable — API key missing. Defaulting to medium for manual review.',
        signals: [],
        flags: ['qualification_unavailable'],
      };
    }

    if (!lead || typeof lead !== 'object') {
      return { ok: false, error: 'lead param must be an object' };
    }

    // Load client profile for niche-specific criteria
    const profile = await readProfile(projectRoot, client_id);

    const prompt = buildQualificationPrompt(lead, profile);

    let claudeResponse;
    try {
      const response = await axios.post(
        ANTHROPIC_API_URL,
        {
          model: ANTHROPIC_MODEL,
          max_tokens: 512,
          messages: [{ role: 'user', content: prompt }],
        },
        {
          headers: {
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'content-type': 'application/json',
          },
          timeout: 15000,
        }
      );

      const text = response.data?.content?.[0]?.text || '';

      // Extract JSON from response (Claude sometimes wraps in markdown)
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error(`Claude returned non-JSON: ${text.slice(0, 200)}`);
      }

      claudeResponse = JSON.parse(jsonMatch[0]);
    } catch (err) {
      console.error('[qualify-lead-with-claude] Claude API error:', err.message);
      return {
        ok: false,
        error: err.message,
        tier: 'medium', // Safe fallback
        score: 50,
        reasoning: 'Claude qualification failed — defaulting to medium for manual review.',
        signals: [],
        flags: ['qualification_error'],
      };
    }

    // Validate tier
    const validTiers = ['hot', 'medium', 'cold'];
    const tier = validTiers.includes(claudeResponse.tier?.toLowerCase())
      ? claudeResponse.tier.toLowerCase()
      : 'medium';

    return {
      ok: true,
      lead_id: lead_id || null,
      client_id,
      tier,
      score: claudeResponse.score ?? 50,
      reasoning: claudeResponse.reasoning || '',
      signals: claudeResponse.signals || [],
      flags: claudeResponse.flags || [],
      model_used: ANTHROPIC_MODEL,
    };
  },
};
