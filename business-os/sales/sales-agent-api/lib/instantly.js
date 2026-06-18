/**
 * Instantly API client — adds approved leads into a configured Instantly
 * campaign for sending.
 *
 * Why Instantly:
 *   Cold-outreach deliverability is a different problem than transactional
 *   email. Instantly handles warmup, throttling, sequence sending, open + reply
 *   tracking, and bounce management. SendGrid does not.
 *
 * Model:
 *   - Jen builds + warms a campaign in Instantly with subject/body templates
 *     using custom variables (e.g. {{personalizationPoint}}).
 *   - This API adds an approved lead into that campaign with the lead's
 *     personalization variables.
 *   - Instantly schedules the actual send per its sequence + warmup rules.
 *
 * Env required:
 *   INSTANTLY_API_KEY — bearer token from app.instantly.ai > Settings > API
 *   INSTANTLY_CAMPAIGN_ID — UUID of the campaign to add leads to
 *
 * Reference: https://developer.instantly.ai
 */

const BASE = 'https://api.instantly.ai/api/v2';

function authHeaders() {
  const key = process.env.INSTANTLY_API_KEY;
  if (!key) throw new Error('INSTANTLY_API_KEY not set');
  return {
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
  };
}

/**
 * Add a single lead to the configured Instantly campaign.
 * Returns { ok, instantlyId } on success.
 */
export async function addLeadToCampaign(lead, campaignId = process.env.INSTANTLY_CAMPAIGN_ID) {
  if (!campaignId) throw new Error('INSTANTLY_CAMPAIGN_ID not set');
  if (!lead.contactEmail) throw new Error('lead.contactEmail required');

  const [firstName, ...rest] = (lead.contactName || '').trim().split(/\s+/);
  const lastName = rest.join(' ');

  const payload = {
    campaign: campaignId,
    email: lead.contactEmail,
    first_name: firstName || '',
    last_name: lastName || '',
    company_name: lead.businessName || '',
    custom_variables: {
      city: lead.city || '',
      personalizationPoint: lead.personalizationPoint || '',
      subject: lead.subject || '',
      body: lead.body || '',
    },
    skip_if_in_workspace: true,
  };

  const res = await fetch(`${BASE}/leads`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Instantly add-lead failed (${res.status}): ${JSON.stringify(json).slice(0, 300)}`);
  }
  return { ok: true, instantlyId: json?.id || json?.lead_id || null, raw: json };
}

/**
 * List campaigns — used by /channels to surface available campaigns when
 * INSTANTLY_CAMPAIGN_ID is unset, so Jen can pick one.
 */
export async function listCampaigns() {
  const res = await fetch(`${BASE}/campaigns`, { headers: authHeaders() });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Instantly list-campaigns failed (${res.status})`);
  }
  return Array.isArray(json) ? json : json?.items || [];
}

/**
 * Health check — pings the campaigns endpoint to confirm the key works.
 */
export async function pingInstantly() {
  try {
    await listCampaigns();
    return { connected: true };
  } catch (err) {
    return { connected: false, reason: String(err) };
  }
}
