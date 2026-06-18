/**
 * Send Email Notification
 *
 * Generic SMTP email sender using nodemailer (already in MCP server dependencies).
 * Used for:
 * - 2.1 Client Welcome Email
 * - L.7 Email Drip Enrollment notification
 * - L.9 Cal.com Booking Link Delivery
 * - System notifications to Jennifer or clients
 *
 * For full drip sequence management (sequences with timing, unsubscribes, tracking),
 * wire this through an ESP (email service provider) like SendGrid, Mailgun, or Resend.
 * This tool handles single-send transactional emails.
 */

const nodemailer = require('nodemailer');
const axios = require('axios');
const { readProfile } = require('./_lib/client');

// Simple template substitution: replaces {{variable}} with values from data object
function applyTemplate(template, data) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => data[key] ?? '');
}

module.exports = {
  description: 'Send a transactional email via Resend (preferred) or SMTP (nodemailer fallback). Supports plain text, HTML, and simple {{variable}} template substitution. For drip sequences, use this as a single-send building block.',

  params: {
    to: {
      type: 'string',
      required: true,
      description: 'Recipient email address.',
    },
    subject: {
      type: 'string',
      required: true,
      description: 'Email subject line. Supports {{variable}} substitution if template_data is provided.',
    },
    body_html: {
      type: 'string',
      required: false,
      description: 'HTML email body. Supports {{variable}} substitution. Use this or body_text (or both).',
    },
    body_text: {
      type: 'string',
      required: false,
      description: 'Plain text fallback body. Supports {{variable}} substitution.',
    },
    template_data: {
      type: 'object',
      required: false,
      description: 'Key-value pairs for {{variable}} substitution in subject and body.',
    },
    from_name: {
      type: 'string',
      required: false,
      description: 'Sender display name. Defaults to client business_name from profile, or "branded+flow".',
    },
    from_email: {
      type: 'string',
      required: false,
      description: 'Sender email address. Defaults to EMAIL_FROM env var.',
    },
    client_id: {
      type: 'string',
      required: false,
      description: 'Client ID. If provided, loads client profile to set sender name and reply-to.',
    },
    reply_to: {
      type: 'string',
      required: false,
      description: 'Reply-to email address. Defaults to client notification email or sender email.',
    },
  },

  async execute(params, context) {
    const creds = (context && context.creds) || {};
    const { to, client_id, template_data = {} } = params;
    const projectRoot = context?.PROJECT_ROOT || context?.projectRoot || process.env.PROJECT_ROOT || process.cwd();

    if (!to) return { ok: false, error: 'to param is required' };
    if (!params.body_html && !params.body_text) {
      return { ok: false, error: 'body_html or body_text is required' };
    }

    const resendApiKey = creds.RESEND_API_KEY || process.env.RESEND_API_KEY;
    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = creds.SMTP_USER || process.env.SMTP_USER;
    const smtpPass = creds.SMTP_PASS || process.env.SMTP_PASS;

    const hasResend = Boolean(resendApiKey);
    const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass);

    if (!hasResend && !hasSmtp) {
      return {
        ok: false,
        error: 'No email transport configured. Set RESEND_API_KEY (preferred) or SMTP_HOST + SMTP_USER + SMTP_PASS.',
      };
    }

    // Load client profile for sender context
    let profile = null;
    if (client_id) {
      profile = await readProfile(projectRoot, client_id);
    }

    const fromName = params.from_name || profile?.business_name || 'branded+flow';
    const fromEmail =
      params.from_email ||
      process.env.RESEND_FROM_EMAIL ||
      process.env.EMAIL_FROM ||
      smtpUser ||
      'jen@brandedandflow.com';
    const replyTo = params.reply_to || profile?.notification_email || fromEmail;
    const fromAddress = `"${fromName}" <${fromEmail}>`;

    // Apply template substitution
    const subject = applyTemplate(params.subject, template_data);
    const bodyHtml = params.body_html ? applyTemplate(params.body_html, template_data) : undefined;
    const bodyText = params.body_text ? applyTemplate(params.body_text, template_data) : undefined;

    // Prefer Resend when available.
    if (hasResend) {
      try {
        const response = await axios.post(
          'https://api.resend.com/emails',
          {
            from: fromAddress,
            to: [to],
            reply_to: replyTo,
            subject,
            ...(bodyHtml ? { html: bodyHtml } : {}),
            ...(bodyText ? { text: bodyText } : {}),
          },
          {
            headers: { Authorization: `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
            timeout: 10000,
          },
        );
        const messageId = response.data?.id || null;
        console.log(`[send-email-notification] Sent to ${to} via Resend: ${messageId}`);
        return {
          ok: true,
          transport: 'resend',
          message_id: messageId,
          to,
          subject,
          from: fromAddress,
        };
      } catch (err) {
        const msg = err.response?.data?.message || err.message;
        console.error('[send-email-notification] Resend error:', msg);
        return { ok: false, error: `Resend send failed: ${msg}`, to, subject };
      }
    }

    // SMTP fallback.
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user: smtpUser, pass: smtpPass },
    });

    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to,
        subject,
        replyTo,
        ...(bodyHtml ? { html: bodyHtml } : {}),
        ...(bodyText ? { text: bodyText } : {}),
      });

      console.log(`[send-email-notification] Sent to ${to} via SMTP: ${info.messageId}`);

      return {
        ok: true,
        transport: 'smtp',
        message_id: info.messageId,
        to,
        subject,
        from: fromAddress,
      };
    } catch (err) {
      console.error('[send-email-notification] SMTP error:', err.message);
      return { ok: false, error: err.message, to, subject };
    }
  },
};
