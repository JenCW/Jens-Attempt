/**
 * Submit Questionnaire Response
 *
 * Receives a prospect's filled-out questionnaire from the public form on
 * brandedflow.com/intake/<slug> and:
 *
 *   1. Emails Jennifer a notification with a readable summary.
 *   2. (Future) Writes the prospect to Airtable Prospects table.
 *   3. (Future) Writes the full answer payload to Airtable Questionnaire Responses table.
 *
 * Until Jen approves the new Airtable tables, steps 2 and 3 are scaffolded
 * but no-op. Email goes out either way so she always knows when someone submitted.
 *
 * Called by the Next.js route handler at
 * `marketing-site/app/api/intake/submit/route.ts` (canonical site at repo root).
 */

const sendEmailNotification = require("./send-email-notification");

const NOTIFY_EMAIL_DEFAULT = "jen@brandedflow.com";

function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatAnswerHtml(answer) {
  if (!answer) return "<em>(no answer)</em>";
  switch (answer.type) {
    case "text":
    case "textarea": {
      const v = (answer.value || "").trim();
      if (!v) return "<em>(blank)</em>";
      return escapeHtml(v).replace(/\n/g, "<br>");
    }
    case "radio": {
      const parts = [];
      if (answer.value) parts.push(escapeHtml(answer.value));
      if (answer.other) parts.push(`other: ${escapeHtml(answer.other)}`);
      return parts.length ? parts.join(" • ") : "<em>(none picked)</em>";
    }
    case "checkbox": {
      const parts = [];
      if (Array.isArray(answer.values) && answer.values.length) {
        parts.push(answer.values.map(escapeHtml).join(", "));
      }
      if (answer.other) parts.push(`other: ${escapeHtml(answer.other)}`);
      return parts.length ? parts.join(" • ") : "<em>(none picked)</em>";
    }
    default:
      return `<em>(unknown answer type: ${escapeHtml(answer.type)})</em>`;
  }
}

function formatAnswerText(answer) {
  if (!answer) return "(no answer)";
  switch (answer.type) {
    case "text":
    case "textarea":
      return (answer.value || "").trim() || "(blank)";
    case "radio": {
      const parts = [];
      if (answer.value) parts.push(answer.value);
      if (answer.other) parts.push(`other: ${answer.other}`);
      return parts.length ? parts.join(" • ") : "(none picked)";
    }
    case "checkbox": {
      const parts = [];
      if (Array.isArray(answer.values) && answer.values.length) {
        parts.push(answer.values.join(", "));
      }
      if (answer.other) parts.push(`other: ${answer.other}`);
      return parts.length ? parts.join(" • ") : "(none picked)";
    }
    default:
      return `(unknown type: ${answer.type})`;
  }
}

function buildEmailHtml({
  recipient,
  slug,
  answers,
  submittedAt,
  durationMinutes,
}) {
  const rows = Object.entries(answers || {})
    .map(
      ([qId, ans]) =>
        `<tr>
           <td style="vertical-align:top;padding:8px 12px 8px 0;font-family:ui-monospace,monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:rgba(28,28,26,.48);white-space:nowrap;">${escapeHtml(qId)}</td>
           <td style="vertical-align:top;padding:8px 0;font-family:Poppins,sans-serif;font-size:14px;color:#1C1C1A;">${formatAnswerHtml(ans)}</td>
         </tr>`,
    )
    .join("\n");

  return `<!doctype html>
<html><body style="margin:0;background:#FAFAF8;padding:32px;font-family:Poppins,sans-serif;color:#1C1C1A;">
  <div style="max-width:680px;margin:0 auto;background:#FFFFFF;padding:32px 36px;border:1px solid rgba(28,28,26,.10);">
    <p style="font-family:ui-monospace,monospace;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#094856;margin:0 0 12px;">Questionnaire received</p>
    <h1 style="font-weight:400;font-size:28px;letter-spacing:-.02em;margin:0 0 8px;">${escapeHtml(recipient?.name || "Unknown")} filled out the form.</h1>
    <p style="margin:0 0 4px;color:rgba(28,28,26,.72);font-size:14px;">${escapeHtml(recipient?.role || "")}${recipient?.industry ? " • " + escapeHtml(recipient.industry) : ""}</p>
    <p style="margin:0 0 24px;color:rgba(28,28,26,.48);font-size:13px;">${escapeHtml(slug)} • submitted ${escapeHtml(submittedAt)} ${durationMinutes ? "• took ~" + durationMinutes + " min" : ""}</p>
    <table style="width:100%;border-collapse:collapse;border-top:1px solid rgba(28,28,26,.10);">
      ${rows}
    </table>
    <p style="margin-top:32px;font-size:12px;color:rgba(28,28,26,.48);font-family:ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;">— branded+flow</p>
  </div>
</body></html>`;
}

function buildEmailText({ recipient, slug, answers, submittedAt }) {
  const lines = [
    `${recipient?.name || "Unknown"} filled out the questionnaire.`,
    `Role: ${recipient?.role || ""}`,
    `Industry: ${recipient?.industry || ""}`,
    `Slug: ${slug}`,
    `Submitted: ${submittedAt}`,
    "",
    "─── Answers ───",
    "",
  ];
  for (const [qId, ans] of Object.entries(answers || {})) {
    lines.push(`[${qId}]`);
    lines.push(formatAnswerText(ans));
    lines.push("");
  }
  return lines.join("\n");
}

module.exports = {
  description:
    "Receives a prospect questionnaire submission from the public intake form. Emails Jen a notification with the answers; will write to Airtable Prospects + Questionnaire Responses tables once those tables are approved.",

  params: {
    slug: {
      type: "string",
      required: true,
      description: 'Questionnaire slug (e.g., "steve-7k2m").',
    },
    recipient: {
      type: "object",
      required: true,
      description:
        "Recipient meta from the questionnaire config: { name, email, role, industry }.",
    },
    answers: {
      type: "object",
      required: true,
      description:
        "Map of question id → answer object (text, textarea, radio, or checkbox shape).",
    },
    startedAt: {
      type: "string",
      required: false,
      description: "ISO timestamp when the form was opened.",
    },
    submittedAt: {
      type: "string",
      required: false,
      description: "ISO timestamp when the form was submitted.",
    },
    questionnaire_title: {
      type: "string",
      required: false,
      description: "Title of the questionnaire for context in the email.",
    },
    notify_email: {
      type: "string",
      required: false,
      description:
        "Where to send the notification. Defaults to SUBMIT_NOTIFY_EMAIL env var, then jen@brandedflow.com.",
    },
  },

  async execute(params, context) {
    const {
      slug,
      recipient,
      answers,
      startedAt,
      submittedAt = new Date().toISOString(),
    } = params;

    if (!slug || !recipient || !answers) {
      return { ok: false, error: "slug, recipient, and answers are required" };
    }

    const notifyEmail =
      params.notify_email ||
      process.env.SUBMIT_NOTIFY_EMAIL ||
      NOTIFY_EMAIL_DEFAULT;

    const durationMinutes =
      startedAt && submittedAt
        ? Math.max(
            1,
            Math.round((new Date(submittedAt) - new Date(startedAt)) / 60000),
          )
        : null;

    const emailContext = {
      recipient,
      slug,
      answers,
      submittedAt,
      durationMinutes,
    };
    const subject = `${recipient.name || "A prospect"} filled out the questionnaire`;
    const bodyHtml = buildEmailHtml(emailContext);
    const bodyText = buildEmailText(emailContext);

    let emailResult = { ok: false, error: "not attempted" };
    try {
      emailResult = await sendEmailNotification.execute(
        {
          to: notifyEmail,
          subject,
          body_html: bodyHtml,
          body_text: bodyText,
          from_name: "branded+flow intake",
        },
        context,
      );
    } catch (err) {
      emailResult = { ok: false, error: err.message };
    }

    // TODO (Chunk 1.5b — pending Jen's yes on Airtable):
    //   1. Upsert recipient into master base "Prospects" table.
    //   2. Insert one row in "Questionnaire Responses" table with linked record id.
    // Until then, Airtable side is no-op. The email above is the canonical notification path.

    return {
      ok: true,
      slug,
      recipient: recipient.name,
      answers_count: Object.keys(answers).length,
      email: emailResult,
      airtable_pending_approval: true,
      submittedAt,
    };
  },
};
