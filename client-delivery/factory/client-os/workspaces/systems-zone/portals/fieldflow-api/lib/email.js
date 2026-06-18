import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.RESEND_FROM_EMAIL || "jen@brandedandflow.com";
const APP_URL = (process.env.PUBLIC_APP_URL || "https://fieldflow.brandedandflow.com").replace(/\/$/, "");

/**
 * Email alert to super when a dispatch has no confirmation after 2 hours.
 */
export async function sendNoConfirmAlert({ to, superName, dispatchId, projectName, pendingTrades }) {
  const link = `${APP_URL}/super/dispatches/${dispatchId}`;
  await resend.emails.send({
    from: FROM,
    to,
    subject: `⚠️ 2 hr — no confirmation on ${projectName}`,
    html: `
<body style="font-family:Helvetica,Arial,sans-serif;background:#fff;padding:40px 20px;color:#0a0a0a;">
  <p style="margin:0 0 8px;font-size:13px;letter-spacing:0.1em;text-transform:uppercase;color:#888;">FieldFlow alert</p>
  <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:26px;font-weight:400;">Still waiting on ${pendingTrades.length} trade${pendingTrades.length === 1 ? "" : "s"}</h1>
  <p style="margin:0 0 8px;font-size:14px;color:#555;">Hey ${superName || "Super"},</p>
  <p style="margin:0 0 16px;font-size:14px;color:#555;">A dispatch on <strong>${projectName}</strong> has been out for 2 hours with no response from:</p>
  <ul style="font-size:14px;color:#333;line-height:1.8;padding-left:20px;">
    ${pendingTrades.map((t) => `<li>${t}</li>`).join("")}
  </ul>
  <a href="${link}" style="display:inline-block;margin-top:16px;padding:12px 24px;background:#0a0a0a;color:#fff;text-decoration:none;font-size:13px;">Check dispatch</a>
</body>`,
  });
}

/**
 * Generic test email — used from seed/test endpoints.
 */
export async function sendTestEmail(to, subject, body) {
  return resend.emails.send({ from: FROM, to, subject, html: body });
}
