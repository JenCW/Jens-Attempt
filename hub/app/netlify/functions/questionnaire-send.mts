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

  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    return Response.json({ ok: false, error: "RESEND_API_KEY not configured" }, { status: 500 });
  }

  let body: { to?: string; leadName?: string; market?: string; recordId?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const { to, leadName, market, recordId } = body;
  if (!to || typeof to !== "string" || !to.includes("@")) {
    return Response.json({ ok: false, error: "Valid email address required" }, { status: 400 });
  }
  if (!recordId) {
    return Response.json({ ok: false, error: "recordId required (generate questionnaire first)" }, { status: 400 });
  }

  const fromEmail = process.env.RESEND_FROM_EMAIL || "jen@brandedandflow.com";
  const greeting = leadName ? `Hi ${leadName},` : "Hi,";
  const formUrl = `https://hub.brandedandflow.com/.netlify/functions/questionnaire-form?id=${recordId}`;

  const html = `
<div style="font-family: 'Poppins', -apple-system, BlinkMacSystemFont, sans-serif; max-width: 600px; margin: 0 auto; background: #141414; color: rgba(255,255,255,.9); border-radius: 12px; overflow: hidden;">

  <div style="padding: 40px 32px 32px; text-align: center; border-bottom: 1px solid rgba(255,255,255,.08);">
    <div style="font-size: 24px; font-weight: 700; letter-spacing: -0.02em;">
      branded<span style="color: #2BE9D9;">+</span>flow
    </div>
    <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em; color: rgba(255,255,255,.4); margin-top: 6px;">
      Discovery Questionnaire
    </div>
  </div>

  <div style="padding: 36px 32px;">
    <p style="margin: 0 0 16px; font-size: 16px; color: rgba(255,255,255,.85);">${greeting}</p>

    <p style="margin: 0 0 16px; font-size: 15px; color: rgba(255,255,255,.7); line-height: 1.7;">
      Before I build anything for you, I need to understand your business at a level most people skip. I put together a set of questions designed to find the one thing that matters most — <strong style="color: rgba(255,255,255,.95);">what makes you different from everyone else in your space.</strong>
    </p>

    <p style="margin: 0 0 16px; font-size: 15px; color: rgba(255,255,255,.7); line-height: 1.7;">
      That differentiator is the foundation of everything — your brand, your website, your lead flow, your referrals. Without it, you're just another option. With it, you're the obvious choice.
    </p>

    <p style="margin: 0 0 16px; font-size: 15px; color: rgba(255,255,255,.7); line-height: 1.7;">
      <strong style="color: rgba(255,255,255,.95);">Block about an hour.</strong> Grab a coffee or something stronger. Find somewhere quiet — no interruptions. The better your answers, the better what I build for you.
    </p>

    <p style="margin: 0 0 28px; font-size: 15px; color: rgba(255,255,255,.7); line-height: 1.7;">
      Be honest, not polished. Real names, real stories, real opinions. The marketing version doesn't help me — the beer version does.
    </p>

    <div style="text-align: center; padding: 8px 0 16px;">
      <a href="${formUrl}" style="display: inline-block; padding: 16px 40px; font-family: inherit; font-size: 16px; font-weight: 600; text-decoration: none; color: #0E0E0E; background: linear-gradient(135deg, #21B9B2, #2BE9D9); border-radius: 8px; letter-spacing: 0.02em;">
        Start Questionnaire
      </a>
    </div>

    <p style="margin: 24px 0 0; font-size: 13px; color: rgba(255,255,255,.35); text-align: center;">
      The link opens a form you can fill out at your own pace.
    </p>
  </div>

  <div style="padding: 24px 32px; border-top: 1px solid rgba(255,255,255,.06); text-align: center;">
    <p style="margin: 0; font-size: 14px; color: rgba(255,255,255,.6);">— Jen</p>
    <p style="margin: 4px 0 0; font-size: 12px; color: rgba(255,255,255,.3);">branded+flow</p>
  </div>

</div>`;

  try {
    if (AIRTABLE_API_KEY) {
      await fetch(`https://api.airtable.com/v0/${BASE_ID}/${TABLE_ID}/${recordId}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${AIRTABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          fields: { "Lead Name": leadName || "", "Lead Email": to, "Status": "Sent" },
        }),
      }).catch(() => {});
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${resendKey}`,
      },
      body: JSON.stringify({
        from: `"branded+flow" <${fromEmail}>`,
        to: [to],
        subject: `${leadName ? leadName + ", " : ""}a few questions before we start — branded+flow`,
        html,
        reply_to: fromEmail,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      return Response.json(
        { ok: false, error: data.message || `Resend ${res.status}`, detail: data },
        { status: 502 },
      );
    }

    return Response.json({
      ok: true,
      emailId: data.id,
      to,
      formUrl,
      sentAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Send failed";
    return Response.json({ ok: false, error: msg }, { status: 500 });
  }
};
