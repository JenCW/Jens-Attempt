const AIRTABLE_BASE = process.env.AIRTABLE_MASTER_BASE_ID || 'appYXzdeB0MUlwqFN';
const AIRTABLE_LEADS_TABLE = process.env.AIRTABLE_LEADS_TABLE_ID || 'tblgBfPe1cOgwnQHr';
const SOURCE_OPTIONS = new Set(['Paid Ads', 'Contact Form', 'Website']);

function getAirtableToken() {
  return process.env.AIRTABLE_BROAD_PERSONAL_ACCESS_TOKEN || process.env.AIRTABLE_API_KEY || '';
}

function splitName(fullName = '') {
  const cleaned = String(fullName).trim();
  if (!cleaned) return { firstName: '', lastName: '' };
  const [firstName, ...rest] = cleaned.split(/\s+/);
  return { firstName, lastName: rest.join(' ') };
}

export function getAirtableWriteStatus() {
  return {
    enabled: !!getAirtableToken(),
    baseId: AIRTABLE_BASE,
    tableId: AIRTABLE_LEADS_TABLE,
  };
}

function mapSourceForAirtable(rawSource = '') {
  const source = String(rawSource || '')
    .replace(/^"+|"+$/g, '')
    .trim()
    .toLowerCase();

  if (source.includes('paid') || source.includes('ads') || source.includes('ad')) {
    return 'Paid Ads';
  }
  if (source.includes('contact') || source.includes('form')) {
    return 'Contact Form';
  }
  if (source.includes('website') || source.includes('web') || source.includes('apify')) {
    return 'Website';
  }
  return 'Website';
}

export async function createAirtableLeadRecord(lead) {
  const token = getAirtableToken();
  if (!token) {
    throw new Error('Airtable credentials not configured');
  }

  const { firstName, lastName } = splitName(lead.contactName);
  const fallbackName = String(lead.businessName || '').trim() || 'Lead';
  const mappedSource = mapSourceForAirtable(lead.source || 'Sales Agent API');
  const sourceValue = SOURCE_OPTIONS.has(mappedSource) ? mappedSource : 'Website';
  const res = await fetch(`https://api.airtable.com/v0/${AIRTABLE_BASE}/${AIRTABLE_LEADS_TABLE}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fields: {
        'First Name': firstName || fallbackName,
        'Last Name': lastName || '',
        'Email': lead.contactEmail || '',
        'Phone': lead.contactPhone || '',
        'City': lead.city || '',
        'State': 'CA',
        'Source': sourceValue,
        'Status': 'New',
        'Created Date': new Date().toISOString(),
        'Quality Assessment':
          lead.score_rationale || lead.rationale || `Score ${lead.score_total ?? lead.score_base ?? 'n/a'}`,
        'Raw Data': JSON.stringify({
          businessName: lead.businessName,
          firebase_prospect_id: lead.firebase_prospect_id || null,
          score_base: lead.score_base ?? null,
          score_ai: lead.score_ai ?? null,
          score_total: lead.score_total ?? null,
          score_confidence: lead.score_confidence || null,
          blocked_reasons: lead.blocked_reasons || [],
          best_channel: lead.best_channel || null,
          original_source: lead.source || null,
        }),
      },
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Airtable create failed (${res.status}): ${text.slice(0, 260)}`);
  }

  return res.json();
}
