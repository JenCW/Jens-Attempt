import type { Context } from "@netlify/functions";

export default async (req: Request, _context: Context) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  if (req.method !== "POST") {
    return Response.json({ ok: false, error: "POST only" }, { status: 405 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return Response.json({ ok: false, error: "ANTHROPIC_API_KEY not configured" }, { status: 500 });
  }

  let body: { market?: string; notes?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const { market, notes } = body;
  if (!market || typeof market !== "string" || !market.trim()) {
    return Response.json({ ok: false, error: "market (non-empty string) is required" }, { status: 400 });
  }

  const systemPrompt = `You are a business strategist building a discovery questionnaire for a potential client.

Generate EXACTLY 42-48 questions tailored to the "${market.trim()}" industry. These questions extract: who their ideal customer is, what makes them different, who they compete with, lead/referral strategies, AI opportunities, brand voice, market position, growth potential, and adjacent opportunities.

CRITICAL RULES FOR QUESTION TYPES:
- At least HALF the questions must be "choice" (multiple choice) — these are fast to answer and keep momentum
- Use "choice" for: budget ranges, team size, years in business, service areas, pain points, what they've tried, how they get clients, tech they use, business model type, client volume, market segments
- Each "choice" question should have 4-6 options plus an "Other — tell us" option
- Reserve "open" (free text) for questions that TRULY need a personal story or unique perspective — aim for 13-18 open questions
- The open questions that matter most: what makes them different, a project they're proud of, what competitors do wrong, their one-liner identity. These earn the essay format. Everything else should be clickable.
- Also support "scale" type: { "type": "scale", "options": ["1", "2", "3", "4", "5"], "scaleLabels": ["Not at all", "Extremely"] } — use for satisfaction, confidence, readiness ratings

Tone: direct, conversational — like sitting across from them with a coffee. No corporate speak.

${notes ? `Additional context from the operator: ${notes}` : ""}

Return ONLY valid JSON:
{
  "sections": [
    {
      "title": "Section Title",
      "questions": [
        { "id": 1, "text": "Question", "type": "open" },
        { "id": 2, "text": "Question", "type": "choice", "options": ["A", "B", "C", "Other — tell us"] },
        { "id": 3, "text": "How ready are you for this?", "type": "scale", "options": ["1","2","3","4","5"], "scaleLabels": ["Not at all", "Completely"] }
      ]
    }
  ]
}

Group into 8-10 sections. Keep each section to 4-6 questions — never more than 6 per section. This will be shown as a step-by-step wizard, one section at a time. More sections with fewer questions each is better than fewer sections with many questions.`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 4096,
        system: systemPrompt,
        messages: [{ role: "user", content: `Generate the discovery questionnaire for the ${market.trim()} industry.` }],
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      return Response.json({ ok: false, error: `Anthropic ${res.status}: ${err}` }, { status: 502 });
    }

    const data = await res.json();
    const raw = data.content?.[0]?.text || "";

    let parsed;
    try {
      const cleaned = raw.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch ? jsonMatch[0] : cleaned);
    } catch {
      return Response.json({ ok: false, error: "Failed to parse questionnaire from Claude", raw }, { status: 502 });
    }

    const totalQuestions = parsed.sections?.reduce(
      (sum: number, s: { questions?: unknown[] }) => sum + (s.questions?.length || 0),
      0
    ) || 0;

    let recordId: string | null = null;
    const airtableKey = process.env.AIRTABLE_API_KEY;
    if (airtableKey) {
      try {
        const atRes = await fetch("https://api.airtable.com/v0/appYXzdeB0MUlwqFN/tbloircAyTUAz9RcH", {
          method: "POST",
          headers: { Authorization: `Bearer ${airtableKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            records: [{
              fields: {
                "Title": `${market.trim()} — Discovery`,
                "Market": market.trim(),
                "Questions JSON": JSON.stringify(parsed.sections || []),
                "Status": "Draft",
              },
            }],
          }),
        });
        if (atRes.ok) {
          const atData = await atRes.json();
          recordId = atData.records?.[0]?.id || null;
        }
      } catch { /* Airtable save is best-effort */ }
    }

    return Response.json({
      ok: true,
      market: market.trim(),
      totalQuestions,
      sections: parsed.sections || [],
      recordId,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Generation failed";
    return Response.json({ ok: false, error: msg }, { status: 500 });
  }
};
