import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";
const TIMEOUT_MS = Number(process.env.ANTHROPIC_TIMEOUT_MS || 5000);

/**
 * Ask Claude which trades should receive this note.
 * If Claude fails or times out, returns a fallback that pre-selects ALL project trades
 * so the super can still dispatch immediately.
 *
 * Returns: {
 *   suggested_trade_ids: string[],
 *   cleaned_text: string,
 *   urgency: 'today' | 'this_week' | 'fyi',
 *   homeowner_visible: boolean,
 *   fallback_used: boolean,
 *   reason?: string
 * }
 */
export async function routeNote({ rawText, projectName, trades }) {
  const tradeList = trades.map((t) => ({
    id: t.id,
    name: t.name,
    category: t.trade_category || "",
  }));

  const fallback = () => ({
    suggested_trade_ids: tradeList.map((t) => t.id),
    cleaned_text: rawText,
    urgency: "this_week",
    homeowner_visible: false,
    fallback_used: true,
    reason: "AI unavailable — all project trades pre-selected so you can pick.",
  });

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    const systemPrompt = `You are a dispatch assistant for a custom home builder's job-site superintendent.
The super dictates a note about something that needs to happen on the site.
Your job: decide which trades on this project should get the message.

Respond ONLY with a JSON object matching this exact shape (no markdown, no prose):
{
  "suggested_trade_ids": ["<trade id>", ...],
  "cleaned_text": "<polished version of the note — fix grammar, keep meaning, address the trade(s)>",
  "urgency": "today" | "this_week" | "fyi",
  "homeowner_visible": true | false
}

Rules:
- Only pick trade IDs that exist in the provided list.
- Pick zero trades only if the note is purely informational to nobody (then return []).
- homeowner_visible = true only if this is something a homeowner would want to see on their progress page (milestone, visible change, scheduling update). false for internal coordination.
- urgency "today" = must happen today; "this_week" = within a few days; "fyi" = no deadline.
- Keep cleaned_text short, direct, and addressed to the trade.`;

    const userPrompt = `Project: ${projectName}

Trades on this project:
${JSON.stringify(tradeList, null, 2)}

Super's note:
"""
${rawText}
"""`;

    const resp = await anthropic.messages.create(
      {
        model: MODEL,
        max_tokens: 600,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      },
      { signal: controller.signal }
    );
    clearTimeout(timer);

    const text = resp.content
      .filter((c) => c.type === "text")
      .map((c) => c.text)
      .join("")
      .trim();

    const parsed = JSON.parse(text);

    const validIds = new Set(tradeList.map((t) => t.id));
    const suggested_trade_ids = (parsed.suggested_trade_ids || []).filter((id) => validIds.has(id));

    return {
      suggested_trade_ids,
      cleaned_text: parsed.cleaned_text || rawText,
      urgency: ["today", "this_week", "fyi"].includes(parsed.urgency) ? parsed.urgency : "this_week",
      homeowner_visible: !!parsed.homeowner_visible,
      fallback_used: false,
    };
  } catch (err) {
    console.warn(`[ai-routing] fallback triggered: ${err?.message || err}`);
    return fallback();
  }
}
