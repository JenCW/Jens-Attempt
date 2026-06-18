/**
 * Send SMS Notification
 *
 * Generic Twilio SMS sender. Used for:
 * - L.6 Hot Lead SMS Alert (immediate notification to client)
 * - Any other SMS touchpoint in the nurture flow
 *
 * Replaces Enzo-hardcoded SMS logic in the n8n qualification workflow.
 * Client SMS number comes from client-profile.json or direct param.
 */

const axios = require('axios');
const { readProfile } = require('./_lib/client');

module.exports = {
  description: 'Send an SMS via Twilio. Used for hot lead alerts and nurture touchpoints. Client phone number is pulled from client-profile.json if not provided directly.',

  params: {
    to: {
      type: 'string',
      required: false,
      description: 'Recipient phone number in E.164 format (e.g., "+17145551234"). If omitted, uses client_id to look up phone from client profile.',
    },
    client_id: {
      type: 'string',
      required: false,
      description: 'Client ID. Used to look up the client notification phone number from client-profile.json when "to" is not provided.',
    },
    message: {
      type: 'string',
      required: true,
      description: 'SMS message body. Keep under 160 characters to avoid multi-part messages.',
    },
    from: {
      type: 'string',
      required: false,
      description: 'Twilio sender number (E.164). Defaults to TWILIO_PHONE_NUMBER env var.',
    },
  },

  async execute(params, context) {
    const creds = (context && context.creds) || {};
    const { client_id, message } = params;
    const projectRoot = context?.PROJECT_ROOT || context?.projectRoot || process.env.PROJECT_ROOT || process.cwd();

    const accountSid = creds.TWILIO_ACCOUNT_SID || process.env.TWILIO_ACCOUNT_SID;
    const authToken = creds.TWILIO_AUTH_TOKEN || process.env.TWILIO_AUTH_TOKEN;
    const defaultFrom = process.env.TWILIO_PHONE_NUMBER || process.env.TWILIO_FROM_PHONE;

    if (!accountSid || !authToken) {
      return { ok: false, error: 'TWILIO_ACCOUNT_SID or TWILIO_AUTH_TOKEN not set' };
    }

    // Resolve recipient number
    let to = params.to;
    if (!to && client_id) {
      const profile = await readProfile(projectRoot, client_id);
      to = profile?.notification_phone || profile?.contact?.phone || null;
    }

    if (!to) {
      return { ok: false, error: 'No recipient phone number: provide "to" param or a client_id with a phone in client-profile.json' };
    }

    if (!message) {
      return { ok: false, error: 'message param is required' };
    }

    const from = params.from || defaultFrom;
    if (!from) {
      return { ok: false, error: 'No sender number: provide "from" param or set TWILIO_PHONE_NUMBER env var' };
    }

    // Twilio Messages API — form-encoded POST
    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const body = new URLSearchParams({ To: to, From: from, Body: message });

    try {
      const response = await axios.post(twilioUrl, body.toString(), {
        auth: { username: accountSid, password: authToken },
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        timeout: 10000,
      });

      const sid = response.data?.sid;
      const status = response.data?.status;

      console.log(`[send-sms-notification] Sent to ${to}: ${sid} (${status})`);

      return {
        ok: true,
        sid,
        status,
        to,
        from,
        message_length: message.length,
      };
    } catch (err) {
      const twilioError = err.response?.data?.message || err.message;
      console.error('[send-sms-notification] Twilio error:', twilioError);
      return { ok: false, error: twilioError, to, from };
    }
  },
};
