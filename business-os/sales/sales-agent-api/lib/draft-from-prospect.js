/**
 * Draft-From-Prospect — manual Jen-initiated outreach draft.
 *
 * Jen pastes a prospect description (name, company, website, whatever she
 * knows) and Claude drafts a single short outreach email tailored to that
 * prospect. Jumps the queue just like Marketing's /inputs/text.
 *
 * Mirrors draft-from-source.js from marketing-agent-api.
 */

import Anthropic from '@anthropic-ai/sdk';
import { loadSalesPlaybooks } from './playbooks.js';

async function buildPrompt(prospectText, icp) {
  const playbooks = await loadSalesPlaybooks();
  const emailPlaybook = playbooks.email
    ? `\n\nCold email playbook:\n${playbooks.email}`
    : '';
  const linkedinPlaybook = playbooks.linkedin
    ? `\n\nLinkedIn outreach playbook:\n${playbooks.linkedin}`
    : '';

  return `You are the branded+Flow Sales Agent. Jen Cortez-Walters is the founder. branded+Flow builds an AI front office for small, owner-led residential remodelers in Southern California (kitchen & bath, design-build, whole-home renovation, ADU specialists) — every call answered 24/7, the inbox triaged into one daily list, every lead followed up before it goes cold, Google presence kept alive, all on one dashboard.

Current ICP:
${JSON.stringify(icp, null, 2)}

Prospect info pasted by Jen:
"""
${prospectText}
"""

Draft one short cold outreach email and one LinkedIn outreach set for this prospect.

Rules (strict):
- Short: under 90 words in the body.
- Specific: reference one concrete thing from the pasted info.
- One idea, one CTA.
- No fake familiarity, no hype, no urgency, no "just checking in".
- Plain language. Async-friendly. CTA is a reply or a 15-minute call.
- Sign off as Jen.
- LinkedIn connection note must not pitch.
- LinkedIn DM must be shorter than email.

Use these playbooks as constraints.${emailPlaybook}${linkedinPlaybook}

Return valid JSON only:
{
  "businessName": "...",
  "contactName": "...",
  "contactEmail": "...",
  "personalizationPoint": "The specific thing the email references.",
  "subject": "...",
  "body": "...",
  "linkedinConnectNote": "...",
  "linkedinDm": "...",
  "linkedinFollowUp": "..."
}

If the pasted info is too thin to personalize safely, return:
{ "error": "insufficient info to personalize", "neededFields": [...] }`;
}

export async function draftFromProspect({ prospectText, icp }) {
  if (!prospectText || String(prospectText).trim().length < 30) {
    throw new Error('prospect text too short (min 30 chars)');
  }

  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const prompt = await buildPrompt(prospectText, icp);

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1500,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = message.content[0].type === 'text' ? message.content[0].text : '{}';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Could not parse draft response');

  const parsed = JSON.parse(jsonMatch[0]);
  if (parsed.error) {
    const err = new Error(parsed.error);
    err.neededFields = parsed.neededFields || [];
    throw err;
  }

  return parsed;
}
