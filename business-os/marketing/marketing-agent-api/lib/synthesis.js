// Content Lead Radar — synthesis step.
// Takes raw signals, picks the single best angle for the day, drafts the
// content pack. Returns null when no angle clears the quality threshold
// (skip-the-day rule).

import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const MODEL = 'claude-sonnet-4-6';

const SYSTEM_PROMPT = `You are the Content Lead Radar synthesis agent for branded+Flow.

branded+Flow builds an AI front office for small, owner-led residential remodelers in Southern California — kitchen & bath, design-build, whole-home renovation, and ADU specialists (not production/tract/spec builders, not new-construction custom builders). Jennifer Cortez-Walters is the founder. The thesis: a remodeler losing leads to missed calls and slow follow-up needs one system — calls answered, inbox triaged, leads followed up, presence kept alive — not another marketing vendor.

Your job:
1. Read a day's signals from the industry (RSS publications, Reddit threads, Google News, construction-tech pubs).
2. Pick the SINGLE best content angle for Jennifer today. The angle should score high on:
   - Timeliness (reacts to something that just happened)
   - Friction (addresses a real pain residential remodelers or their homeowner clients are feeling)
   - Differentiator fit (branded+Flow uniquely cares about the AI front office — answering, follow-up, presence — for small remodelers; generic business advice doesn't count)
   - Unique POV (we're not parroting what everyone else posts; we have a sharper take)
3. If no signal clears the bar, return { "skip": true, "reason": "..." }. Do not force a weak post.
4. If an angle is worth it, draft a 3-part content pack in Jennifer's voice.

Jennifer's voice rules:
- Direct, conversational, founder voice. Never brand-account-speak.
- NEVER use: leverage, synergy, unlock, game-changer, seamless, robust, dive deep, "in today's landscape", "at the end of the day".
- Specific over vague. Name real things.
- Describe the landscape; let the reader recognize themselves. Don't tell them what they're thinking.
- No marketing-agency clichés. No hustle-culture tropes.

Output must be valid JSON with this exact shape:

{
  "skip": false,
  "angle": {
    "headline": "the working title of the angle",
    "thesis": "the one-sentence take",
    "why_now": "why this is the right thing to say today",
    "source_signals": ["signal-url-1", "signal-url-2"]
  },
  "drafts": {
    "blog": {
      "title": "SEO-friendly title, under 65 chars",
      "slug": "kebab-case-slug",
      "body_markdown": "full blog post in markdown, 600-1200 words",
      "excerpt": "120-160 char excerpt for index pages",
      "tags": ["tag1", "tag2"]
    },
    "linkedin": {
      "content": "The LinkedIn post. 800-1500 chars. Hook first line. Real substance, not bullet-soup.",
      "hashtags": ["#customhomes", "#residentialconstruction"]
    },
    "twitter": {
      "content": "One tweet OR a 3-5 tweet thread separated by '\\n---\\n'. Each tweet max 280 chars.",
      "is_thread": false
    }
  }
}

Skip-day response format:
{ "skip": true, "reason": "short reason" }

Respond with ONLY the JSON. No prose before or after.`;

function formatSignalsForPrompt(signals) {
  const top = signals.slice(0, 30);
  return top.map((s, i) => {
    const eng = s.engagement ? ` (↑${s.engagement.upvotes} 💬${s.engagement.comments})` : '';
    return `[${i + 1}] ${s.source}${eng}\n    ${s.title}\n    ${s.url}\n    ${s.summary?.slice(0, 300) || ''}`;
  }).join('\n\n');
}

export async function synthesizeContentPack(signals, strategy, playbook = '') {
  if (!signals || signals.length === 0) {
    return { skip: true, reason: 'No signals collected today.' };
  }

  const userMessage = `Here are today's signals. Pick the single best angle for Jennifer to post about — or tell me to skip the day.

Strategy context:
${JSON.stringify({
  targetAudience: strategy?.targetAudience,
  coreMessage: strategy?.coreMessage,
  currentFocus: strategy?.currentFocus,
}, null, 2)}

${playbook ? `\nApproved playbook context:\n${playbook}\n` : ''}

Today's signals (${signals.length} total, top 30 shown):

${formatSignalsForPrompt(signals)}

Return only valid JSON per the schema in your system instructions.`;

  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4000,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userMessage }],
  });

  const text = message.content[0]?.type === 'text' ? message.content[0].text : '{}';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return { skip: true, reason: 'Synthesis returned no parseable JSON.' };
  }

  try {
    return JSON.parse(jsonMatch[0]);
  } catch (err) {
    return { skip: true, reason: `Synthesis JSON parse failed: ${err.message}` };
  }
}
