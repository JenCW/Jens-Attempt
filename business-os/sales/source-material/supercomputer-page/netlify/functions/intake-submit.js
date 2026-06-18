// /.netlify/functions/intake-submit
// Receives the intake form POST from /intake.html.
// Notifies Jen, auto-confirms the buyer. Manual kit generation step lives in Jen's inbox.

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  let body;
  try {
    body = await req.json();
  } catch (e) {
    return jsonResp(400, { error: 'invalid json' });
  }

  const { name, email, industry, icp, offer, session_id, submitted_at } = body || {};
  if (!name || !email || !industry || !icp || !offer) {
    return jsonResp(400, { error: 'missing required fields' });
  }

  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  if (!RESEND_API_KEY) {
    return jsonResp(500, { error: 'server misconfigured: RESEND_API_KEY missing' });
  }

  const ts = submitted_at || new Date().toISOString();

  // 1. Notify Jen + the team inbox
  const teamRes = await sendEmail(RESEND_API_KEY, {
    from: 'Supercomputer Bet <team@brandedandflow.com>',
    to: ['jen@brandedandflow.com', 'team@brandedandflow.com'],
    subject: `BUYER LANDED — ${name} (${industry})`,
    text:
`A buyer just submitted intake on the supercomputer bet.

Name:     ${name}
Email:    ${email}
Industry: ${industry}
ICP:      ${icp}
Offer:    ${offer}
Session:  ${session_id || '(no stripe session id)'}
At:       ${ts}

Generate the kit (list + sequence + phone-agent script + wiring guide) and send to ${email} within 5 minutes.
`,
    html:
`<h2 style="font-family:system-ui;color:#21B9B2;">Buyer landed</h2>
<table style="font-family:system-ui;line-height:1.6;">
<tr><td><strong>Name</strong></td><td>${esc(name)}</td></tr>
<tr><td><strong>Email</strong></td><td><a href="mailto:${esc(email)}">${esc(email)}</a></td></tr>
<tr><td><strong>Industry</strong></td><td>${esc(industry)}</td></tr>
<tr><td><strong>ICP</strong></td><td>${esc(icp)}</td></tr>
<tr><td><strong>Offer</strong></td><td>${esc(offer)}</td></tr>
<tr><td><strong>Stripe session</strong></td><td>${esc(session_id || '(none)')}</td></tr>
<tr><td><strong>Submitted</strong></td><td>${esc(ts)}</td></tr>
</table>
<p>Generate the kit (list + sequence + phone-agent script + wiring guide) and send to ${esc(email)} within 5 minutes.</p>`,
  });

  // 2. Auto-confirm to the buyer
  const buyerRes = await sendEmail(RESEND_API_KEY, {
    from: 'Jen Cortez-Walters <team@brandedandflow.com>',
    to: [email],
    reply_to: 'team@brandedandflow.com',
    subject: 'Got your intake. Your kit is being built.',
    text:
`${name},

I have your intake. Claude is building your kit now: prospect list, outreach sequence, phone-agent script, and the wiring that connects them.

You'll see it in this same inbox in about 5 minutes.

If anything urgent, reply to this email and I'll see it.

— Jen
Founder, branded+flow
team@brandedandflow.com
`,
    html:
`<p>${esc(name)},</p>
<p>I have your intake. Claude is building your kit now: prospect list, outreach sequence, phone-agent script, and the wiring that connects them.</p>
<p>You'll see it in this same inbox in about <strong>5 minutes</strong>.</p>
<p>If anything urgent, reply to this email and I'll see it.</p>
<p>&mdash; Jen<br>Founder, branded+flow<br><a href="mailto:team@brandedandflow.com" style="color:#21B9B2;">team@brandedandflow.com</a></p>`,
  });

  return jsonResp(200, {
    ok: true,
    team_email_id: teamRes?.id || null,
    buyer_email_id: buyerRes?.id || null,
  });
};

function jsonResp(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendEmail(apiKey, payload) {
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'brandedflow-supercomputer/1.0',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      console.error('resend non-ok', res.status, await res.text());
      return null;
    }
    return await res.json();
  } catch (e) {
    console.error('resend send error', e);
    return null;
  }
}
