// Draft-from-source: take a chunk of raw source material (Jen's text brain-dump
// OR a YouTube transcript) and produce the same blog + LinkedIn + Twitter pack
// the radar produces. Bypasses signal scoring — the source itself is the angle.

import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = 'claude-sonnet-4-6';

const SYSTEM_PROMPT = `You are the branded+Flow content drafter.

Jennifer Cortez-Walters is the founder of branded+Flow — an AI front office for small, owner-led residential remodelers in Southern California (kitchen & bath, design-build, whole-home renovation, ADU specialists): calls answered 24/7, inbox triaged into one daily list, leads followed up before they go cold, Google presence kept alive, all on one dashboard. You are turning a raw source (her own brain-dump OR a video transcript she wants to riff on) into a 3-part content pack in her voice.

Voice rules:
- Direct, conversational, founder voice. Never brand-account-speak.
- NEVER use: leverage, synergy, unlock, game-changer, seamless, robust, dive deep, "in today's landscape", "at the end of the day".
- Specific over vague. Name real things.
- Describe the landscape; let the reader recognize themselves. Don't tell them what they're thinking.

Output strict JSON:

{
  "angle": {
    "headline": "working title",
    "thesis": "one-sentence take",
    "why_now": "why now (can be 'Jen-sourced' if it's her own brain-dump)"
  },
  "drafts": {
    "blog": {
      "title": "SEO-friendly title, under 65 chars",
      "slug": "kebab-case-slug",
      "body_markdown": "full blog post in markdown, 600-1200 words",
      "excerpt": "120-160 char excerpt",
      "tags": ["tag1", "tag2"]
    },
    "linkedin": {
      "content": "800-1500 chars, hook first line",
      "hashtags": ["#customhomes"]
    },
    "twitter": {
      "content": "one tweet OR 3-5 tweet thread split by '\\n---\\n'",
      "is_thread": false
    }
  }
}

Respond with ONLY the JSON. No prose before or after.`;

export async function draftFromSource({
  sourceType,
  sourceText,
  sourceUrl = null,
  strategy = null,
  playbook = '',
}) {
  if (!sourceText || sourceText.trim().length < 30) {
    throw new Error('Source text too short to draft from (need at least 30 chars).');
  }

  const userMessage = `Source type: ${sourceType}${sourceUrl ? ` (${sourceUrl})` : ''}

Source material:
---
${sourceText.slice(0, 8000)}
---

${strategy ? `Strategy context:\n${JSON.stringify({ targetAudience: strategy.targetAudience, coreMessage: strategy.coreMessage }, null, 2)}\n\n` : ''}${playbook ? `Approved playbook context:\n${playbook}\n\n` : ''}Draft the 3-part pack per the JSON schema in your system instructions. Keep Jen's voice.`;

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4000,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userMessage }],
  });

  const text = message.content[0]?.type === 'text' ? message.content[0].text : '{}';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('Drafter returned no parseable JSON.');
  return JSON.parse(jsonMatch[0]);
}
