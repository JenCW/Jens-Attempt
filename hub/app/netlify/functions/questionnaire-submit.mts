import type { Context } from "@netlify/functions";

const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY!;
const BASE_ID = "appYXzdeB0MUlwqFN";
const TABLE_ID = "tbloircAyTUAz9RcH";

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

  let body: { recordId?: string; responses?: Record<string, string> };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const { recordId, responses } = body;
  if (!recordId || !responses) {
    return Response.json({ ok: false, error: "recordId and responses required" }, { status: 400 });
  }

  try {
    const res = await fetch(`https://api.airtable.com/v0/${BASE_ID}/${TABLE_ID}/${recordId}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${AIRTABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fields: {
          "Responses JSON": JSON.stringify(responses, null, 2),
          "Status": "Completed",
          "Submitted At": new Date().toISOString(),
        },
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      return Response.json({ ok: false, error: `Airtable ${res.status}: ${err}` }, { status: 502 });
    }

    return Response.json({ ok: true, recordId, submittedAt: new Date().toISOString() });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Submit failed";
    return Response.json({ ok: false, error: msg }, { status: 500 });
  }
};
