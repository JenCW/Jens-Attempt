/**
 * Retell → MCP HTTP webhooks (optional n8n bypass).
 * POST /webhooks/retell/end-of-call-report
 *
 * Security: set RETELL_WEBHOOK_SECRET on Render; in Retell webhook config add header
 *   X-Retell-Webhook-Secret: <same value>
 * If unset, endpoint is open (not recommended in production).
 */

const axios = require('axios');

function validateRetellWebhook(req, res, next) {
  const secret = (process.env.RETELL_WEBHOOK_SECRET || '').trim();
  if (!secret) {
    console.error('[retell-webhook] RETELL_WEBHOOK_SECRET not set — refusing request');
    return res.status(503).json({ ok: false, error: 'Webhook not configured' });
  }
  const header =
    req.headers['x-retell-webhook-secret'] ||
    req.headers['x-retell-webhook-secret'.toLowerCase()] ||
    req.headers['x-webhook-secret'];
  const q = req.query && req.query.secret ? String(req.query.secret) : '';
  if (header === secret || q === secret) return next();
  return res.status(401).json({ ok: false, error: 'Invalid webhook secret' });
}

function normalizeCallAnalyzed(payload) {
  const analysis = payload.call_analysis || payload.analysis || payload.post_call_analysis || {};
  const custom = payload.custom_analysis || analysis.custom || {};
  const getBool = (value) => {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') return value.toLowerCase() === 'true';
    return false;
  };
  return {
    event: payload.event || 'call_analyzed',
    call_id: payload.call_id || payload.call?.id || '',
    call_type: payload.call_type || payload.direction || 'unknown',
    started_at: payload.started_at || payload.call_start || null,
    ended_at: payload.ended_at || payload.call_end || null,
    recording_url: payload.recording_url || payload.recording?.url || null,
    transcript: payload.transcript || payload.call_transcript || '',
    summary: analysis.summary || payload.summary || '',
    customer_name: custom.name || analysis.name || payload.name || '',
    customer_email: custom.email || analysis.email || payload.email || '',
    customer_phone: payload.from_number || payload.caller || '',
    client_id: custom.client_id || analysis.client_id || payload.client_id || '',
    appointment_booked: getBool(custom.appointment_booked ?? analysis.appointment_booked),
    curious: getBool(custom.curious ?? analysis.curious),
    not_interested: getBool(custom.not_interested ?? analysis.not_interested),
    reached_voicemail: getBool(custom.reached_voicemail ?? analysis.reached_voicemail),
    had_error: getBool(custom.had_error ?? analysis.had_error),
    booking_details: custom.booking_details || analysis.booking_details || '',
  };
}

function prioritizeOutcome(r) {
  if (r.reached_voicemail) return 'voicemail';
  if (r.appointment_booked) return 'appointment_booked';
  if (r.curious) return 'curious';
  if (r.not_interested) return 'not_interested';
  if (r.had_error) return 'error';
  return 'unknown';
}

/**
 * @param {import('express').Express} app
 * @param {{ automations: Record<string, { execute: Function }>, buildAutomationContext: (automationName: string, caller: string) => Promise<object> }} deps
 */
function registerRetellWebhookRoutes(app, deps) {
  const { automations, buildAutomationContext } = deps;

  app.post('/webhooks/retell/end-of-call-report', validateRetellWebhook, async (req, res) => {
    try {
      const raw = req.body || {};
      let payload = raw;
      if (raw.body && typeof raw.body === 'object') {
        const b = raw.body;
        if (b.call_analysis != null || b.call_id != null || b.event != null) payload = b;
      }
      const event = String(payload.event || raw.event || raw.headers?.event || '');

      if (event !== 'call_analyzed') {
        return res.status(200).json({
          ok: true,
          ignored: true,
          reason: 'event_not_call_analyzed',
        });
      }

      const record = normalizeCallAnalyzed(payload);
      const prioritized_outcome = prioritizeOutcome(record);

      const hubBase = (
        process.env.HUB_API_URL || 'https://brandedflow-hub-api.onrender.com'
      ).replace(/\/$/, '');
      const hubKey = (process.env.HUB_WRITE_KEY || '').trim();
      const notifyTo = (process.env.HUB_NOTIFY_SMS_TO || '').trim();

      const tasks = [];

      if (hubKey) {
        tasks.push(
          axios
            .post(
              `${hubBase}/inbox/tasks`,
              {
                title: `Call ${record.customer_phone || 'unknown'} — ${String(record.summary || 'No summary').slice(0, 220)}`,
                source: 'retell_call',
                priority: record.appointment_booked ? 'high' : 'medium',
                tags: ['phone', 'retell'],
              },
              {
                headers: {
                  'Content-Type': 'application/json',
                  'X-Hub-Key': hubKey,
                },
                timeout: 15000,
                validateStatus: () => true,
              }
            )
            .catch((e) => {
              console.error('[retell-webhook] Hub task failed:', e.message);
              return null;
            })
        );
      } else {
        console.warn('[retell-webhook] HUB_WRITE_KEY not set — skipping Hub task');
      }

      if (notifyTo && automations['send-sms-notification']) {
        const msg = (
          `Call: ${record.customer_phone || '?'} — ${String(record.summary || '').slice(0, 120)}`
        ).trim();
        const ctx = await buildAutomationContext('send-sms-notification', 'mcp:retell-webhook');
        tasks.push(
          automations['send-sms-notification']
            .execute({ to: notifyTo, message: msg || 'Call completed (no summary).' }, ctx)
            .catch((e) => {
              console.error('[retell-webhook] SMS failed:', e.message);
              return null;
            })
        );
      }

      // CRM + lead pipeline writeback (Airtable):
      // Updates Airtable lead Status so Hub KPI reporting updates automatically.
      const crmAutomation = automations['upsert-lead-from-retell-call'];
      if (crmAutomation && (record.customer_email || record.customer_phone)) {
        const ctx = await buildAutomationContext('upsert-lead-from-retell-call', 'mcp:retell-webhook');
        tasks.push(
          crmAutomation
            .execute(
              {
                client_id: record.client_id || '',
                caller_email: record.customer_email || '',
                caller_phone: record.customer_phone || '',
                call_id: record.call_id || '',
                call_summary: record.summary || '',
                customer_name: record.customer_name || '',
                appointment_booked: record.appointment_booked,
                curious: record.curious,
                not_interested: record.not_interested,
                reached_voicemail: record.reached_voicemail,
                had_error: record.had_error,
                booking_details: record.booking_details || '',
              },
              ctx
            )
            .catch((e) => {
              // Do not block the endpoint if CRM upsert fails; hub task already written.
              console.error('[retell-webhook] CRM upsert failed:', e.message);
              return null;
            })
        );
      }

      await Promise.all(tasks);

      return res.status(200).json({
        ok: true,
        accepted: true,
        event: 'call_analyzed',
        call_id: record.call_id || null,
        prioritized_outcome,
      });
    } catch (e) {
      console.error('[retell-webhook] end-of-call-report error:', e);
      return res.status(500).json({ ok: false, error: e.message || 'internal error' });
    }
  });
}

module.exports = { registerRetellWebhookRoutes, validateRetellWebhook };
