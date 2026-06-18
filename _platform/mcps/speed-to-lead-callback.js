/**
 * Speed-to-Lead Callback — auto outbound follow-up.
 *
 * When a NEW consented lead lands, Marissa (the branded+Flow receptionist)
 * calls them back within minutes from the official line (+19495065900).
 * This is the Follow-up pillar's speed-to-lead promise.
 *
 * SAFETY — read before enabling:
 * - The live dial is OFF by default. Nothing calls a real person until
 *   SPEED_TO_LEAD_ENABLED === 'true' is set in the environment. Until then
 *   this returns { skipped: 'disabled' } after running every guard, so you
 *   can see what WOULD have happened in the logs without dialing anyone.
 * - Only CONSENTED sources dial (form fills, inbound callers, repliers).
 *   Scraped/Apify lists never dial — that is the no-cold-calls rule in code.
 * - Calls only fire inside the business-hours window (default 8am–6pm PT,
 *   Mon–Sat). Outside the window the lead is skipped (not queued — kept
 *   simple on purpose; a real scheduler is a later upgrade).
 *
 * Wired into dual-write-lead-to-airtable.js: fires after a new lead is
 * written to the master base. Failures here never block lead capture.
 */

const triggerRetellCall = require('./trigger-retell-call');

// The official branded+Flow line + its published outbound agent.
const OFFICIAL_FROM_NUMBER = '+19495065900';

// Consented sources only. Anything not on this list (scraped, apify, unknown)
// is never auto-dialed. Compared case-insensitively against the lead's source.
const CONSENTED_SOURCES = ['website', 'web form', 'webform', 'contact form', 'inbound call', 'inbound', 'reply', 'replied', 'referral'];

function isConsentedSource(source) {
  if (!source) return false;
  const s = String(source).trim().toLowerCase();
  return CONSENTED_SOURCES.some((c) => s.includes(c));
}

/**
 * Business-hours gate. Default window: 8am–6pm Pacific, Mon–Sat.
 * Override with SPEED_TO_LEAD_TZ, SPEED_TO_LEAD_START_HOUR, SPEED_TO_LEAD_END_HOUR.
 * `now` is injectable for testing.
 */
function isWithinBusinessHours(now = new Date(), env = process.env) {
  const tz = env.SPEED_TO_LEAD_TZ || 'America/Los_Angeles';
  const startHour = Number(env.SPEED_TO_LEAD_START_HOUR ?? 8);
  const endHour = Number(env.SPEED_TO_LEAD_END_HOUR ?? 18);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    weekday: 'short',
    hour: 'numeric',
    hour12: false,
  }).formatToParts(now);
  const weekday = parts.find((p) => p.type === 'weekday')?.value;
  let hour = Number(parts.find((p) => p.type === 'hour')?.value);
  if (hour === 24) hour = 0; // some runtimes report midnight as 24
  if (weekday === 'Sun') return false; // Mon–Sat only
  return hour >= startHour && hour < endHour;
}

function normalizePhone(p) {
  const digits = String(p || '').replace(/[^\d+]/g, '');
  if (!digits) return '';
  if (digits.startsWith('+')) return digits;
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  return digits;
}

/**
 * Decide + (maybe) place the callback. All gates evaluated first; the dial
 * only happens at the very end if enabled. Never throws.
 *
 * @param {{phone:string, source:string, name?:string, project_type?:string, client_id?:string}} lead
 * @param {object} [opts] { now, env, dialer } — injectable for tests
 * @returns {Promise<object>} structured outcome
 */
async function maybeCallBack(lead, opts = {}) {
  const env = opts.env || process.env;
  const now = opts.now || new Date();
  const dialer = opts.dialer || triggerRetellCall;

  const phone = normalizePhone(lead && lead.phone);
  const base = { lead_phone: phone || null, source: (lead && lead.source) || null };

  if (!phone) return { ...base, skipped: 'no_phone' };
  if (!isConsentedSource(lead.source)) return { ...base, skipped: 'unconsented_source' };
  if (!isWithinBusinessHours(now, env)) return { ...base, skipped: 'outside_business_hours' };

  // Master safety switch. Everything above ran so the logs show a real lead
  // WOULD have been called — but no dial happens until Jen flips this on.
  if (env.SPEED_TO_LEAD_ENABLED !== 'true') {
    return { ...base, skipped: 'disabled', would_have_called: true };
  }

  const result = await dialer.execute(
    {
      client_id: lead.client_id || 'branded-flow',
      to_number: phone,
      from_number: env.RETELL_FROM_NUMBER || OFFICIAL_FROM_NUMBER,
      agent_id: env.RETELL_VOICE_AGENT_ID || env.RETELL_AGENT_ID,
      lead_context: {
        name: lead.name || '',
        project_type: lead.project_type || '',
        source: lead.source || '',
      },
    },
    { creds: { RETELL_API_KEY: env.RETELL_API_KEY }, PROJECT_ROOT: env.PROJECT_ROOT }
  );

  return { ...base, dialed: !!(result && result.ok), call: result };
}

module.exports = {
  description:
    'Speed-to-lead: auto outbound callback to a new consented lead via Marissa. Live dial gated behind SPEED_TO_LEAD_ENABLED=true; consented-source + business-hours guards always apply.',
  params: {
    phone: { type: 'string', required: true, description: 'Lead phone (any format).' },
    source: { type: 'string', required: true, description: 'Lead source — only consented sources dial.' },
    name: { type: 'string', required: false, description: 'Lead name for personalization.' },
    project_type: { type: 'string', required: false, description: 'Project type for personalization.' },
    client_id: { type: 'string', required: false, description: 'Defaults to branded-flow (Jen = customer zero).' },
  },
  async execute(params, context) {
    return maybeCallBack(params, { env: { ...process.env, ...(context && context.creds) } });
  },
  // exported for tests + the dual-write hook
  maybeCallBack,
  isConsentedSource,
  isWithinBusinessHours,
  normalizePhone,
};
