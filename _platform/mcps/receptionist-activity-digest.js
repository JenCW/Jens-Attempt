/**
 * Receptionist Activity Digest
 *
 * Pulls Marissa's call activity from the Hub tasks API over a time window,
 * formats a plain-English summary, and sends it via SMS and/or email to Jen.
 *
 * Use cases:
 * - Hourly roll-up during business hours (pass window_hours=1, skip_if_empty=true).
 * - Daily digest at 8am PT (pass window_hours=24).
 * - Weekly summary (pass window_hours=168).
 *
 * Scope: branded+Flow inbound receptionist (Marissa) only.
 *
 * Data source: Hub tasks with source='retell_call', written by the end-of-call
 * webhook. Requires HUB_WRITE_KEY to read (Hub API accepts the same key for reads).
 */

const axios = require('axios');

function formatTimeWindow(hours) {
  if (hours === 1) return 'last hour';
  if (hours === 24) return 'last 24 hours';
  if (hours === 168) return 'last 7 days';
  return `last ${hours} hours`;
}

function summarizeCalls(tasks) {
  let booked = 0;
  let messages = 0;
  let transferred = 0;
  let other = 0;
  const highlights = [];

  for (const t of tasks) {
    const outcome = (t.prioritized_outcome || t.outcome || t.title || '').toLowerCase();
    if (outcome.includes('book') || outcome.includes('appointment')) booked += 1;
    else if (outcome.includes('transfer')) transferred += 1;
    else if (outcome.includes('message') || outcome.includes('voicemail')) messages += 1;
    else other += 1;

    const caller = t.caller_name || t.from_number || 'Unknown caller';
    const summary = (t.summary || t.title || '').slice(0, 120);
    if (summary) highlights.push(`• ${caller}: ${summary}`);
  }

  return { booked, messages, transferred, other, highlights };
}

function buildSmsBody({ tasks, windowLabel }) {
  if (tasks.length === 0) return null;
  const s = summarizeCalls(tasks);
  const lines = [];
  lines.push(`Marissa — ${windowLabel}: ${tasks.length} call${tasks.length === 1 ? '' : 's'}.`);
  const parts = [];
  if (s.booked) parts.push(`${s.booked} booked`);
  if (s.messages) parts.push(`${s.messages} message${s.messages === 1 ? '' : 's'}`);
  if (s.transferred) parts.push(`${s.transferred} transferred`);
  if (s.other) parts.push(`${s.other} other`);
  if (parts.length) lines.push(parts.join(' · '));
  if (s.highlights.length) {
    lines.push('');
    lines.push(s.highlights.slice(0, 3).join('\n'));
  }
  return lines.join('\n').slice(0, 1500);
}

function buildEmailBody({ tasks, windowLabel }) {
  if (tasks.length === 0) {
    return `<p>No calls in the ${windowLabel}.</p>`;
  }
  const s = summarizeCalls(tasks);
  const rows = tasks
    .map(t => {
      const when = t.created_at || t.ran_at || '';
      const caller = t.caller_name || t.from_number || 'Unknown';
      const outcome = t.prioritized_outcome || t.outcome || 'other';
      const summary = t.summary || t.title || '';
      return `<tr><td>${when}</td><td>${caller}</td><td>${outcome}</td><td>${summary}</td></tr>`;
    })
    .join('');
  return `
    <h2>Marissa — ${windowLabel}</h2>
    <p><strong>${tasks.length}</strong> call${tasks.length === 1 ? '' : 's'}.
       ${s.booked} booked · ${s.messages} message${s.messages === 1 ? '' : 's'} · ${s.transferred} transferred · ${s.other} other.</p>
    <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse">
      <thead><tr><th>When</th><th>Caller</th><th>Outcome</th><th>Summary</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

async function fetchCallTasks({ hubApiUrl, hubWriteKey, sinceIso }) {
  // Hub /tasks only supports ?date=YYYY-MM-DD. Fetch today + yesterday to cover any
  // window up to ~24h, then filter client-side by source=retell_call and since.
  const sinceMs = new Date(sinceIso).getTime();
  const today = new Date();
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const datesToFetch = [today.toISOString().slice(0, 10), yesterday.toISOString().slice(0, 10)];

  const all = [];
  for (const date of datesToFetch) {
    const url = `${hubApiUrl}/tasks?date=${date}`;
    try {
      const response = await axios.get(url, {
        headers: { 'X-Hub-Key': hubWriteKey },
        timeout: 15000,
      });
      const data = response.data;
      const list = Array.isArray(data) ? data : Array.isArray(data?.tasks) ? data.tasks : [];
      all.push(...list);
    } catch (err) {
      // Continue — partial data better than none for a digest.
    }
  }

  return all
    .filter(t => t && t.source === 'retell_call')
    .filter(t => {
      const ts = t.createdAt || t.created_at || t.ran_at || null;
      if (!ts) return true;
      return new Date(ts).getTime() >= sinceMs;
    });
}

async function sendSms({ context, to, body }) {
  const mcpUrl = process.env.MCP_SERVER_URL || 'https://brandedflow.onrender.com';
  const mcpKey = process.env.MCP_API_KEY;
  if (!mcpKey) return { sent: false, reason: 'MCP_API_KEY not set' };
  try {
    await axios.post(
      `${mcpUrl}/run`,
      { automation: 'send-sms-notification', params: { to, message: body } },
      { headers: { 'X-API-Key': mcpKey, 'Content-Type': 'application/json' }, timeout: 15000 }
    );
    return { sent: true };
  } catch (err) {
    return { sent: false, reason: err.response?.data?.error || err.message };
  }
}

async function sendEmail({ to, subject, html }) {
  const mcpUrl = process.env.MCP_SERVER_URL || 'https://brandedflow.onrender.com';
  const mcpKey = process.env.MCP_API_KEY;
  if (!mcpKey) return { sent: false, reason: 'MCP_API_KEY not set' };
  try {
    await axios.post(
      `${mcpUrl}/run`,
      { automation: 'send-email-notification', params: { to, subject, html } },
      { headers: { 'X-API-Key': mcpKey, 'Content-Type': 'application/json' }, timeout: 15000 }
    );
    return { sent: true };
  } catch (err) {
    return { sent: false, reason: err.response?.data?.error || err.message };
  }
}

module.exports = {
  description:
    'Build and send a receptionist call-activity digest (SMS + email) for a given time window. Use for hourly roll-ups, daily digests, or weekly summaries.',

  params: {
    window_hours: {
      type: 'number',
      required: false,
      description: 'Time window to summarize, in hours. Defaults to 24 (daily digest).',
    },
    skip_if_empty: {
      type: 'boolean',
      required: false,
      description: 'If true, skip sending when no calls occurred in the window. Default false (daily digest sends even if empty; hourly should set this true).',
    },
    sms_to: {
      type: 'string',
      required: false,
      description: 'E.164 number for SMS. Defaults to HUB_NOTIFY_SMS_TO env var.',
    },
    email_to: {
      type: 'string',
      required: false,
      description: 'Email address for digest. Defaults to HUB_NOTIFY_EMAIL_TO env var. If neither SMS nor email target is set, MCP returns a report only.',
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description: 'If true, builds the digest text but does not send.',
    },
  },

  async execute(params, context) {
    const creds = (context && context.creds) || {};
    const windowHours = Number(params.window_hours) || 24;
    const skipIfEmpty = params.skip_if_empty === true;
    const dryRun = params.dryRun === true;
    const smsTo = params.sms_to || process.env.HUB_NOTIFY_SMS_TO;
    const emailTo = params.email_to || process.env.HUB_NOTIFY_EMAIL_TO;

    const hubApiUrl = process.env.HUB_API_URL || 'https://brandedflow-hub-api.onrender.com';
    const hubWriteKey = creds.HUB_WRITE_KEY || process.env.HUB_WRITE_KEY;
    if (!hubWriteKey) {
      return { ok: false, error: 'HUB_WRITE_KEY not set on MCP env; cannot read Hub tasks.' };
    }

    const sinceIso = new Date(Date.now() - windowHours * 60 * 60 * 1000).toISOString();

    let tasks = [];
    try {
      tasks = await fetchCallTasks({ hubApiUrl, hubWriteKey, sinceIso });
    } catch (err) {
      return {
        ok: false,
        error: `Hub fetch failed: ${err.response?.data?.error || err.message}`,
      };
    }

    const windowLabel = formatTimeWindow(windowHours);
    const smsBody = buildSmsBody({ tasks, windowLabel });
    const emailHtml = buildEmailBody({ tasks, windowLabel });

    if (tasks.length === 0 && skipIfEmpty) {
      return {
        ok: true,
        skipped: true,
        reason: 'no_calls_in_window',
        window_hours: windowHours,
      };
    }

    const report = {
      ok: true,
      window_hours: windowHours,
      window_label: windowLabel,
      call_count: tasks.length,
      sms_preview: smsBody,
      email_preview_chars: emailHtml.length,
      sent: {},
    };

    if (dryRun) {
      report.dry_run = true;
      return report;
    }

    if (smsTo && smsBody) {
      report.sent.sms = await sendSms({ context, to: smsTo, body: smsBody });
    } else if (!smsTo) {
      report.sent.sms = { sent: false, reason: 'HUB_NOTIFY_SMS_TO not set' };
    }

    if (emailTo) {
      const subject = tasks.length === 0
        ? `Marissa — no calls in the ${windowLabel}`
        : `Marissa — ${tasks.length} call${tasks.length === 1 ? '' : 's'} in the ${windowLabel}`;
      report.sent.email = await sendEmail({ to: emailTo, subject, html: emailHtml });
    } else {
      report.sent.email = { sent: false, reason: 'HUB_NOTIFY_EMAIL_TO not set' };
    }

    return report;
  },
};
