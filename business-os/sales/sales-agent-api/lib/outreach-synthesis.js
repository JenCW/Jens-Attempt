/**
 * Outreach Synthesis — the heart of the daily pipeline pulse.
 *
 * Given a set of freshly discovered prospects and the current ICP, Claude
 * qualifies each, picks the strongest candidates, and drafts one short
 * outreach email per candidate. Output feeds the approval queue.
 *
 * Mirrors synthesis.js from marketing-agent-api, adapted for sales.
 */

import Anthropic from '@anthropic-ai/sdk';
import { loadSalesPlaybooks } from './playbooks.js';

const MAX_CANDIDATES = 5;

async function buildPrompt(prospects, icp) {
  const playbooks = await loadSalesPlaybooks();
  const emailPlaybook = playbooks.email
    ? `\n\nCold email playbook:\n${playbooks.email}`
    : '';
  const linkedinPlaybook = playbooks.linkedin
    ? `\n\nLinkedIn outreach playbook:\n${playbooks.linkedin}`
    : '';

  return `You are the branded+Flow Sales Agent. Jen Cortez-Walters is the founder. branded+Flow builds an AI front office for small, owner-led residential remodelers in Southern California — kitchen & bath, design-build, whole-home renovation, and ADU specialists (NOT production/tract/spec builders, national franchises, pure new-construction custom builders, commercial-only, or single-trade shops). The offer: every call answered 24/7, the inbox triaged into one daily list, every lead followed up before it goes cold, Google presence kept alive, all on one dashboard.

Current ICP:
${JSON.stringify(icp, null, 2)}

Raw prospects discovered today (Apify Google Maps):
${JSON.stringify(prospects, null, 2)}

Your job:
1. Score each prospect against the ICP (0–10). Consider: fit with target market, apparent size, geographic proximity, signs of project activity, and visible weakness in brand/follow-up/systems.
2. Drop anything scoring below 6, anything without any contact info, and anything that looks like a franchise/national chain.
3. For up to ${MAX_CANDIDATES} of the top-scoring remaining prospects, draft one short cold outreach email.
4. For those same prospects, draft one LinkedIn connection note, one first DM, and one short follow-up DM.
4. If nothing qualifies, return skip=true with a reason.

Outreach rules (strict):
- Short: under 90 words in the body.
- Specific: reference one concrete thing about the prospect or market.
- One idea, one CTA.
- No fake familiarity, no hype, no urgency, no "just checking in".
- Plain language. Async-friendly. The CTA is a reply or a 15-minute call, never a hard sell.
- Sign off as Jen.
- LinkedIn connection notes must not pitch. They should open the door.
- LinkedIn first DMs should be shorter than email.

Use these playbooks as constraints.${emailPlaybook}${linkedinPlaybook}

Return valid JSON only:
{
  "skip": false,
  "reason": null,
  "candidates": [
    {
      "businessName": "...",
      "contactEmail": "...",
      "score": 8,
      "rationale": "One sentence on why this prospect fits.",
      "personalizationPoint": "The specific thing the email references.",
      "emailSubject": "...",
      "emailBody": "...",
      "linkedinConnectNote": "...",
      "linkedinDm": "...",
      "linkedinFollowUp": "..."
    }
  ]
}

If skipping the whole batch: { "skip": true, "reason": "...", "candidates": [] }`;
}

export async function synthesizeOutreachPack(prospects, icp) {
  if (!Array.isArray(prospects) || prospects.length === 0) {
    return { skip: true, reason: 'No prospects to synthesize', candidates: [] };
  }

  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const prompt = await buildPrompt(prospects, icp);

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 3000,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = message.content[0].type === 'text' ? message.content[0].text : '{}';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return { skip: true, reason: 'Could not parse synthesis response', candidates: [] };
  }

  try {
    const parsed = JSON.parse(jsonMatch[0]);
    return {
      skip: !!parsed.skip,
      reason: parsed.reason || null,
      candidates: Array.isArray(parsed.candidates) ? parsed.candidates : [],
    };
  } catch {
    return { skip: true, reason: 'Invalid JSON in synthesis response', candidates: [] };
  }
}
