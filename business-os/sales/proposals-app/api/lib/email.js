import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = process.env.RESEND_FROM_EMAIL || "jennifer@brandedandflow.com";
const JENNIFER = process.env.JENNIFER_NOTIFY_EMAIL || FROM;
const APP_URL = (process.env.PUBLIC_APP_URL || "https://proposals.brandedandflow.com").replace(/\/$/, "");

export async function sendDocumentLink(doc) {
  const docLabel = doc.type === "contract" ? "Contract" : "Proposal";
  const link = `${APP_URL}/p/${doc.slug}`;

  await resend.emails.send({
    from: FROM,
    to: doc.client_email,
    subject: `${docLabel} from branded+flow — ${doc.title}`,
    html: `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin:0;padding:0;background:#ffffff;font-family:'Inter',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
    <tr><td align="center" style="padding:60px 20px;">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
        <tr><td style="padding-bottom:48px;border-bottom:1px solid #e5e5e5;">
          <p style="margin:0;font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#888;font-weight:600;">branded+flow</p>
        </td></tr>
        <tr><td style="padding:48px 0 32px;">
          <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:32px;font-weight:400;color:#0a0a0a;line-height:1.2;">${doc.title}</h1>
          <p style="margin:0 0 8px;font-size:15px;color:#555;line-height:1.6;">Hi ${doc.client_name},</p>
          <p style="margin:0 0 32px;font-size:15px;color:#555;line-height:1.6;">
            Your ${docLabel.toLowerCase()} is ready. Click the button below to review it.
          </p>
          <a href="${link}" style="display:inline-block;padding:14px 32px;background:#0a0a0a;color:#ffffff;text-decoration:none;font-size:14px;letter-spacing:0.05em;font-weight:500;">
            Review ${docLabel}
          </a>
        </td></tr>
        <tr><td style="padding-top:32px;border-top:1px solid #e5e5e5;">
          <p style="margin:0;font-size:12px;color:#999;line-height:1.6;">
            If the button above doesn't work, copy and paste this link:<br>
            <a href="${link}" style="color:#555;">${link}</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
}

export async function notifyJenniferSigned(doc) {
  const link = `${APP_URL}/p/${doc.slug}`;
  const docLabel = doc.type === "contract" ? "Contract" : "Proposal";

  await resend.emails.send({
    from: FROM,
    to: JENNIFER,
    subject: `✓ ${docLabel} signed — ${doc.client_name} (${doc.client_company || doc.client_email})`,
    html: `
<body style="font-family:Helvetica,Arial,sans-serif;background:#fff;padding:40px 20px;color:#0a0a0a;">
  <h2 style="font-size:18px;font-weight:600;margin:0 0 16px;">${docLabel} signed</h2>
  <p style="margin:0 0 8px;font-size:14px;color:#555;"><strong>Client:</strong> ${doc.client_name}${doc.client_company ? ` — ${doc.client_company}` : ""}</p>
  <p style="margin:0 0 8px;font-size:14px;color:#555;"><strong>Document:</strong> ${doc.title}</p>
  <p style="margin:0 0 24px;font-size:14px;color:#555;"><strong>Signed at:</strong> ${new Date().toLocaleString()}</p>
  <a href="${link}" style="display:inline-block;padding:12px 24px;background:#0a0a0a;color:#fff;text-decoration:none;font-size:13px;">View document</a>
</body>`,
  });
}

export async function notifyJenniferPaid(doc) {
  const depositFormatted = `$${(doc.deposit_amount / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
  const link = `${APP_URL}/p/${doc.slug}`;

  await resend.emails.send({
    from: FROM,
    to: JENNIFER,
    subject: `💰 Deposit received — ${doc.client_name} — ${depositFormatted}`,
    html: `
<body style="font-family:Helvetica,Arial,sans-serif;background:#fff;padding:40px 20px;color:#0a0a0a;">
  <h2 style="font-size:18px;font-weight:600;margin:0 0 16px;">Deposit received</h2>
  <p style="margin:0 0 8px;font-size:14px;color:#555;"><strong>Client:</strong> ${doc.client_name}${doc.client_company ? ` — ${doc.client_company}` : ""}</p>
  <p style="margin:0 0 8px;font-size:14px;color:#555;"><strong>Amount:</strong> ${depositFormatted}</p>
  <p style="margin:0 0 8px;font-size:14px;color:#555;"><strong>Document:</strong> ${doc.title}</p>
  <p style="margin:0 0 24px;font-size:14px;color:#555;"><strong>Paid at:</strong> ${new Date().toLocaleString()}</p>
  <a href="${link}" style="display:inline-block;padding:12px 24px;background:#0a0a0a;color:#fff;text-decoration:none;font-size:13px;">View document</a>
</body>`,
  });
}
