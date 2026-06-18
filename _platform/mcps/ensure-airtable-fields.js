/**
 * Ensure Airtable Fields
 *
 * Schema guard — verifies that all required lead fields exist in an Airtable base/table,
 * and creates any that are missing. Prevents silent write failures from schema drift.
 *
 * Uses the Airtable Metadata API (requires AIRTABLE_API_KEY env var with schema:write scope).
 *
 * Called:
 *  - During new client onboarding (after Airtable base is created)
 *  - On a scheduled n8n health check (nightly) to detect drift
 */

const axios = require('axios');

const AIRTABLE_META_BASE = 'https://api.airtable.com/v0/meta/bases';

// Required fields for every Leads table — matches the universal field schema
// from fix-missing-airtable-fields-all-clients.md
const DEFAULT_REQUIRED_FIELDS = [
  // Contact
  { name: 'First Name', type: 'singleLineText' },
  { name: 'Last Name', type: 'singleLineText' },
  { name: 'Email', type: 'email' },
  { name: 'Phone', type: 'phoneNumber' },
  // Address
  { name: 'Address', type: 'singleLineText' },
  { name: 'City', type: 'singleLineText' },
  { name: 'State', type: 'singleLineText' },
  { name: 'Zip', type: 'singleLineText' },
  // UTM
  { name: 'UTM Source', type: 'singleLineText' },
  { name: 'UTM Medium', type: 'singleLineText' },
  { name: 'UTM Campaign', type: 'singleLineText' },
  { name: 'UTM Content', type: 'singleLineText' },
  { name: 'UTM Term', type: 'singleLineText' },
  // Metadata
  { name: 'User Agent', type: 'singleLineText' },
  { name: 'IP Address', type: 'singleLineText' },
  {
    name: 'Submitted At',
    type: 'dateTime',
    options: {
      timeZone: 'America/Los_Angeles',
      dateFormat: { name: 'iso' },
      timeFormat: { name: '24hour' },
    },
  },
  // CRM flags
  {
    name: 'Needs CRM Processing',
    type: 'checkbox',
    options: { color: 'redBright', icon: 'check' },
  },
  {
    name: 'Lead Source',
    type: 'singleLineText',
  },
  {
    name: 'Status',
    type: 'singleSelect',
    options: {
      choices: [
        { name: 'New Lead' },
        { name: 'Contacted' },
        { name: 'Qualified' },
        { name: 'Closed' },
      ],
    },
  },
];

async function getTableSchema(apiKey, baseId) {
  const url = `${AIRTABLE_META_BASE}/${baseId}/tables`;
  const res = await axios.get(url, {
    headers: { Authorization: `Bearer ${apiKey}` },
    timeout: 15000,
  });
  return res.data.tables || [];
}

async function createField(apiKey, baseId, tableId, fieldDef) {
  const url = `${AIRTABLE_META_BASE}/${baseId}/tables/${tableId}/fields`;
  const res = await axios.post(url, fieldDef, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    timeout: 15000,
  });
  return res.data;
}

module.exports = {
  description:
    'Schema guard: verifies required lead fields exist in an Airtable base/table and creates ' +
    'any missing ones. Prevents schema drift from causing silent write failures. ' +
    'Uses Airtable Metadata API — requires AIRTABLE_API_KEY with schema:write scope.',

  params: {
    base_id: {
      type: 'string',
      required: true,
      description: 'Airtable base ID (e.g. "appXXXXXXXXXXXXXX")',
    },
    table_name: {
      type: 'string',
      required: false,
      description: 'Table name to check (default: "Leads")',
    },
    fields: {
      type: 'array',
      required: false,
      description:
        'Custom field definitions to ensure. If omitted, uses the universal required fields ' +
        '(contact, address, UTM, metadata, CRM flags).',
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description:
        'If true, reports which fields are present and which are missing without creating anything.',
    },
  },

  async execute(params, context) {
    const creds = (context && context.creds) || {};
    const apiKey = creds.AIRTABLE_API_KEY || process.env.AIRTABLE_API_KEY;
    if (!apiKey) {
      return { ok: false, error: 'AIRTABLE_API_KEY env var is not set' };
    }

    const { base_id: baseId } = params;
    if (!baseId || !baseId.startsWith('app')) {
      return { ok: false, error: 'base_id must be a valid Airtable base ID starting with "app"' };
    }

    const tableName = params.table_name || 'Leads';
    const requiredFields = params.fields || DEFAULT_REQUIRED_FIELDS;

    // Fetch table schema
    let tables;
    try {
      tables = await getTableSchema(apiKey, baseId);
    } catch (err) {
      const detail = err.response?.data?.error?.message || err.message;
      return { ok: false, error: `Failed to fetch table schema: ${detail}` };
    }

    const table = tables.find((t) => t.name === tableName);
    if (!table) {
      const available = tables.map((t) => t.name).join(', ');
      return {
        ok: false,
        error: `Table "${tableName}" not found in base ${baseId}. Available: ${available}`,
      };
    }

    const existingNames = new Set((table.fields || []).map((f) => f.name));

    const present = [];
    const missing = [];

    for (const fieldDef of requiredFields) {
      if (existingNames.has(fieldDef.name)) {
        present.push(fieldDef.name);
      } else {
        missing.push(fieldDef);
      }
    }

    if (params.dryRun) {
      return {
        ok: true,
        dryRun: true,
        base_id: baseId,
        table: tableName,
        fields_present: present,
        fields_missing: missing.map((f) => f.name),
        message: `${present.length} fields present, ${missing.length} would be created`,
      };
    }

    const created = [];
    const errors = [];

    for (const fieldDef of missing) {
      try {
        await createField(apiKey, baseId, table.id, fieldDef);
        created.push(fieldDef.name);
        console.log(`[ensure-airtable-fields] Created field "${fieldDef.name}" in ${baseId}/${tableName}`);
      } catch (err) {
        const detail = err.response?.data?.error?.message || err.message;
        errors.push({ field: fieldDef.name, error: detail });
        console.error(`[ensure-airtable-fields] Failed to create "${fieldDef.name}": ${detail}`);
      }
    }

    return {
      ok: errors.length === 0,
      base_id: baseId,
      table: tableName,
      fields_present: present,
      fields_created: created,
      fields_failed: errors,
      summary: `${present.length} existing, ${created.length} created, ${errors.length} failed`,
    };
  },
};
