/**
 * Fetch and Triage Inbox — Outlook (primary) + Gmail (legacy)
 *
 * Phase A: read-only inbox intelligence.
 * - Outlook primary: fetches unread messages, classifies as urgent/action/fyi/noise
 * - Gmail legacy:    fetches unread messages, surfaces urgent only (rest = noise)
 *
 * NO archive / move / delete. Safe to run at any time.
 *
 * Required env vars (set on MCP server in Render):
 *   Outlook: OUTLOOK_CLIENT_ID, OUTLOOK_CLIENT_SECRET, OUTLOOK_TENANT_ID, OUTLOOK_MAILBOX
 *   Gmail:   GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN, GMAIL_USER
 *
 * Auth model:
 *   Outlook → client_credentials flow (application permissions on Graph API)
 *   Gmail   → refresh_token flow (offline access OAuth2)
 */

const axios = require('axios');

/* ─────────────────────────────────────────────
   Classification (rule-based, Phase A)
───────────────────────────────────────────── */

const NOISE_SENDER = /noreply|no-reply|donotreply|do-not-reply|unsubscribe|newsletter@|notifications?@|alerts?@|billing@|payments?@|updates?@|info@mailer|mailchimp|sendgrid|constantcontact|klaviyo|hubspot|@mail\.instagram\.com|@facebookmail\.com|@mail\.pinterest\.com|@discover\.pinterest\.com|@explore\.pinterest\.com|@mail\.twitter\.com|@t\.co|@discoursemail\.com|businessprofile-noreply@google\.com|@luma-mail\.com|@e\.segment\.com|@user\.luma|close_friend|posts-recaps|follow-suggestions|@info\.n8n\.io|@user\.luma-mail|@mail\.apollo\.io|@mail\.replit\.com|@aiconference\.com|@moveworks\.com|hi@creativefabrica\.com/i;
const NOISE_BODY   = /unsubscribe|newsletter|weekly digest|monthly digest|account statement|payment receipt|order confirmation|shipping notification|automated message|you are receiving this|manage preferences|email preferences/i;
const URGENT_BODY  = /\burgent\b|asap|immediately|time.?sensitive|\bdeadline\b|critical|emergency|due today|overdue|final notice|action required|account suspended|payment failed|payment unsuccessful|payment was unsuccessful|failed payment|service disruption|breach|legal|lawsuit/i;
const ACTION_BODY  = /please review|approval needed|your approval|please confirm|can you\b|could you\b|follow.?up|response needed|awaiting your|pending your|requesting your|your input needed|need your response|please advise/i;

/**
 * Returns: 'urgent' | 'action' | 'fyi' | 'noise'
 * gmailOnly = true → only 'urgent' surfaces; everything else → 'noise'
 */
function classifyEmail(subject, fromEmail, bodyPreview, gmailOnly) {
  const subj = (subject || '').toLowerCase();
  const body = (bodyPreview || '').toLowerCase();
  const from = (fromEmail || '').toLowerCase();
  const combined = `${subj} ${body}`;

  if (NOISE_SENDER.test(from) || NOISE_BODY.test(combined)) return 'noise';
  if (URGENT_BODY.test(combined)) return 'urgent';
  if (gmailOnly) return 'noise'; // Gmail: only urgent breaks through
  if (ACTION_BODY.test(combined)) return 'action';
  return 'fyi';
}

/* ─────────────────────────────────────────────
   Outlook helpers (Microsoft Graph)
───────────────────────────────────────────── */

async function getOutlookToken(tenantId, clientId, clientSecret) {
  const url = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`;
  const body = new URLSearchParams({
    grant_type:    'client_credentials',
    client_id:     clientId,
    client_secret: clientSecret,
    scope:         'https://graph.microsoft.com/.default',
  });
  const res = await axios.post(url, body.toString(), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    timeout: 12000,
  });
  return res.data.access_token;
}

async function fetchOutlookMessages(mailbox, accessToken, top) {
  const url = `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(mailbox)}/messages`;
  const res = await axios.get(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    params: {
      $top:     top,
      $select:  'id,subject,from,receivedDateTime,isRead,bodyPreview',
      $filter:  'isRead eq false',
      $orderby: 'receivedDateTime desc',
    },
    timeout: 15000,
  });
  return res.data.value || [];
}

function normalizeOutlook(msg) {
  return {
    id:          msg.id,
    subject:     msg.subject || '(no subject)',
    from:        msg.from?.emailAddress?.address || msg.from?.emailAddress?.name || 'unknown',
    receivedAt:  msg.receivedDateTime || null,
    bodyPreview: msg.bodyPreview || '',
    mailbox:     'outlook',
  };
}

/* ─────────────────────────────────────────────
   Gmail helpers (OAuth2 refresh token)
───────────────────────────────────────────── */

async function getGmailToken(clientId, clientSecret, refreshToken) {
  const res = await axios.post('https://oauth2.googleapis.com/token', {
    client_id:     clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type:    'refresh_token',
  }, { timeout: 12000 });
  return res.data.access_token;
}

async function fetchGmailMessages(user, accessToken, maxResults) {
  // Step 1: list unread message IDs
  const listRes = await axios.get(
    `https://gmail.googleapis.com/gmail/v1/users/${encodeURIComponent(user)}/messages`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      params:  { maxResults, q: 'is:unread' },
      timeout: 15000,
    }
  );
  const msgs = listRes.data.messages || [];

  // Step 2: fetch metadata for each (parallel, capped at maxResults)
  const details = await Promise.all(
    msgs.slice(0, maxResults).map(async (m) => {
      try {
        const r = await axios.get(
          `https://gmail.googleapis.com/gmail/v1/users/${encodeURIComponent(user)}/messages/${m.id}`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
            params:  { format: 'metadata', metadataHeaders: ['Subject', 'From', 'Date'] },
            timeout: 10000,
          }
        );
        const hdrs  = r.data.payload?.headers || [];
        const get   = (name) => hdrs.find(h => h.name.toLowerCase() === name.toLowerCase())?.value || '';
        const from  = get('From');
        // Extract bare email from "Display Name <email@domain>" format
        const fromEmail = (from.match(/<([^>]+)>/) || [])[1] || from;
        return {
          id:          m.id,
          subject:     get('Subject') || '(no subject)',
          from:        fromEmail,
          receivedAt:  get('Date') || null,
          bodyPreview: r.data.snippet || '',
          mailbox:     'gmail',
        };
      } catch {
        return null;
      }
    })
  );
  return details.filter(Boolean);
}

/* ─────────────────────────────────────────────
   Signal builder
───────────────────────────────────────────── */

function buildSignal(counts, outlookOk, gmailOk) {
  if (!outlookOk && !gmailOk) {
    return {
      signal:         'Both mailboxes unreachable — inbox intelligence unavailable',
      severity:       'warning',
      requiredAction: 'Check OUTLOOK_* and GMAIL_* credentials in Render env',
    };
  }
  if (!outlookOk) {
    return {
      signal:         'Outlook unreachable — Gmail partial coverage only',
      severity:       'warning',
      requiredAction: 'Check OUTLOOK_CLIENT_ID / OUTLOOK_CLIENT_SECRET / OUTLOOK_TENANT_ID in Render env',
    };
  }
  const { urgent, action } = counts;
  if (urgent > 0) {
    return {
      signal:         `${urgent} urgent email${urgent > 1 ? 's' : ''} require${urgent === 1 ? 's' : ''} immediate attention`,
      severity:       'action',
      requiredAction: `Reply to ${urgent} urgent email${urgent > 1 ? 's' : ''} today`,
    };
  }
  if (action > 0) {
    return {
      signal:         `${action} email${action > 1 ? 's' : ''} need a reply or decision`,
      severity:       'warning',
      requiredAction: `Review and respond to ${action} action-needed email${action > 1 ? 's' : ''}`,
    };
  }
  return {
    signal:         `Inbox clear — ${counts.total} unread, no urgent items`,
    severity:       'info',
    requiredAction: 'No action needed',
  };
}

/* ─────────────────────────────────────────────
   MCP module export
───────────────────────────────────────────── */

module.exports = {
  description: 'Read-only inbox triage. Fetches unread emails from Outlook (primary) and Gmail (legacy, urgent-only). Classifies as urgent/action/fyi/noise using rule-based detection. Returns signal, severity, requiredAction, counts, and per-mailbox breakdown. No mutations — Phase A.',

  params: {
    top_outlook: {
      type:        'number',
      required:    false,
      description: 'Max Outlook messages to fetch (default 25).',
    },
    top_gmail: {
      type:        'number',
      required:    false,
      description: 'Max Gmail messages to fetch (default 20).',
    },
  },

  async execute(params = {}, context) {
    const creds = (context && context.creds) || {};
    const topOutlook = Number(params.top_outlook) || 25;
    const topGmail   = Number(params.top_gmail)   || 20;

    const OUTLOOK_CLIENT_ID     = creds.AZURE_CLIENT_ID     || process.env.OUTLOOK_CLIENT_ID     || process.env.AZURE_CLIENT_ID;
    const OUTLOOK_CLIENT_SECRET = creds.AZURE_CLIENT_SECRET || process.env.OUTLOOK_CLIENT_SECRET || process.env.AZURE_CLIENT_SECRET;
    const OUTLOOK_TENANT_ID     = creds.AZURE_TENANT_ID     || process.env.OUTLOOK_TENANT_ID     || process.env.AZURE_TENANT_ID;
    const OUTLOOK_MAILBOX       = process.env.OUTLOOK_MAILBOX;

    const GMAIL_CLIENT_ID       = creds.GMAIL_CLIENT_ID     || process.env.GMAIL_CLIENT_ID     || process.env['GOOGLE_OAUTH_2.0_CLIENT_ID'];
    const GMAIL_CLIENT_SECRET   = creds.GMAIL_CLIENT_SECRET || process.env.GMAIL_CLIENT_SECRET || process.env['GOOGLE_OAUTH_2.0_CLIENT_SECRET'];
    const GMAIL_REFRESH_TOKEN   = creds.GMAIL_REFRESH_TOKEN || process.env.GMAIL_REFRESH_TOKEN;
    const GMAIL_USER            = process.env.GMAIL_USER;

    const missingOutlook = [
      !OUTLOOK_CLIENT_ID     && 'OUTLOOK_CLIENT_ID (or AZURE_CLIENT_ID)',
      !OUTLOOK_CLIENT_SECRET && 'OUTLOOK_CLIENT_SECRET (or AZURE_CLIENT_SECRET)',
      !OUTLOOK_TENANT_ID     && 'OUTLOOK_TENANT_ID (or AZURE_TENANT_ID)',
      !OUTLOOK_MAILBOX       && 'OUTLOOK_MAILBOX',
    ].filter(Boolean);

    const missingGmail = [
      !GMAIL_CLIENT_ID      && 'GMAIL_CLIENT_ID (or GOOGLE_OAUTH_2.0_CLIENT_ID)',
      !GMAIL_CLIENT_SECRET  && 'GMAIL_CLIENT_SECRET (or GOOGLE_OAUTH_2.0_CLIENT_SECRET)',
      !GMAIL_REFRESH_TOKEN  && 'GMAIL_REFRESH_TOKEN',
      !GMAIL_USER           && 'GMAIL_USER',
    ].filter(Boolean);

    /* ── Outlook ── */
    let outlookMsgs  = [];
    let outlookOk    = false;
    let outlookError = null;

    if (missingOutlook.length === 0) {
      try {
        const token = await getOutlookToken(OUTLOOK_TENANT_ID, OUTLOOK_CLIENT_ID, OUTLOOK_CLIENT_SECRET);
        const raw   = await fetchOutlookMessages(OUTLOOK_MAILBOX, token, topOutlook);
        outlookMsgs = raw.map(normalizeOutlook);
        outlookOk   = true;
      } catch (err) {
        outlookError = err.response?.data?.error?.message || err.message;
        console.error('[fetch-and-triage-outlook-inbox] Outlook error:', outlookError);
      }
    } else {
      outlookError = `Missing env: ${missingOutlook.join(', ')}`;
      console.warn('[fetch-and-triage-outlook-inbox] Outlook skipped —', outlookError);
    }

    /* ── Gmail ── */
    let gmailMsgs  = [];
    let gmailOk    = false;
    let gmailError = null;

    if (missingGmail.length === 0) {
      try {
        const token = await getGmailToken(GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN);
        gmailMsgs   = await fetchGmailMessages(GMAIL_USER, token, topGmail);
        gmailOk     = true;
      } catch (err) {
        gmailError = err.response?.data?.error?.message || err.message;
        console.error('[fetch-and-triage-outlook-inbox] Gmail error:', gmailError);
      }
    } else {
      gmailError = `Missing env: ${missingGmail.join(', ')}`;
      console.warn('[fetch-and-triage-outlook-inbox] Gmail skipped —', gmailError);
    }

    /* ── Classify ── */
    const byMailbox = {
      outlook: { urgent: [], action: [], fyi: [], noise: [] },
      gmail:   { urgent: [], noise: [] },
    };

    for (const msg of outlookMsgs) {
      const cat = classifyEmail(msg.subject, msg.from, msg.bodyPreview, false);
      byMailbox.outlook[cat].push({
        id:         msg.id,
        subject:    msg.subject,
        from:       msg.from,
        receivedAt: msg.receivedAt,
        category:   cat,
      });
    }

    for (const msg of gmailMsgs) {
      const cat    = classifyEmail(msg.subject, msg.from, msg.bodyPreview, true);
      const bucket = cat === 'urgent' ? 'urgent' : 'noise';
      byMailbox.gmail[bucket].push({
        id:         msg.id,
        subject:    msg.subject,
        from:       msg.from,
        receivedAt: msg.receivedAt,
        category:   bucket,
      });
    }

    /* ── Counts ── */
    const counts = {
      total:  outlookMsgs.length + gmailMsgs.length,
      urgent: byMailbox.outlook.urgent.length + byMailbox.gmail.urgent.length,
      action: byMailbox.outlook.action.length,
      fyi:    byMailbox.outlook.fyi.length,
      noise:  byMailbox.outlook.noise.length + byMailbox.gmail.noise.length,
    };

    /* ── Signal ── */
    const { signal, severity, requiredAction } = buildSignal(counts, outlookOk, gmailOk);

    return {
      ok: true,
      signal,
      severity,
      requiredAction,
      counts,
      byMailbox,
      sourceStatus: {
        outlook: outlookOk ? 'connected' : 'error',
        gmail:   gmailOk   ? 'connected' : 'error',
      },
      errors: {
        outlook: outlookError || null,
        gmail:   gmailError   || null,
      },
      fetchedAt: new Date().toISOString(),
    };
  },
};
