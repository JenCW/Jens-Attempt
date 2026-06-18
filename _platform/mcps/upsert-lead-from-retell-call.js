/**
 * Retell call outcome -> Airtable master/client lead pipeline (upsert).
 *
 * This is designed for the "end-of-call-report" event (call_analyzed).
 * It updates your CRM lead pipeline in Airtable so Hub KPI views update automatically
 * (Hub reads lead Status counts from Airtable).
 */

const axios = require('axios');
const emailDomainMap = require('./lib/email-domain-map');
const { readProfile } = require('./_lib/client');

function normalizePhone(value) {
  return String(value || '').replace(/\D/g, '');
}

function escapeAirtableFormulaString(value) {
  // Airtable formula strings are single-quoted.
  // We escape single quotes by doubling them.
  return String(value || '').replace(/'/g, "''");
}

function pickLeadName({ customer_name, customer_email }) {
  const name = (customer_name || '').trim();
  if (name) return name;
  const email = String(customer_email || '').trim();
  if (!email.includes('@')) return 'Lead';
  const prefix = email.split('@')[0].trim();
  return prefix ? prefix : 'Lead';
}

function mapOutcomeToMasterStatus({
  appointment_booked,
  curious,
  not_interested,
  reached_voicemail,
  had_error,
}) {
  // Dual-write-lead-to-airtable validates against these master Status options.
  // Keep them aligned to avoid invalid-select failures.
  if (appointment_booked) return 'Qualified';
  if (curious || reached_voicemail) return 'Contacted';
  if (not_interested) return 'Lost';
  if (had_error) return 'In Progress';
  return 'New';
}

async function findAirtableLeadRecord({
  apiKey,
  baseId,
  tableName,
  leadsTableName,
  email,
  phone,
}) {
  const tn = tableName || leadsTableName || 'Leads';
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedPhone = normalizePhone(phone);

  if (!normalizedEmail && !normalizedPhone) return null;

  const filterParts = [];
  if (normalizedEmail) {
    filterParts.push(`LOWER({Email})=LOWER('${escapeAirtableFormulaString(normalizedEmail)}')`);
  }
  if (normalizedPhone) {
    // Phone in Airtable is usually stored as a string/digits.
    filterParts.push(`{Phone}='${escapeAirtableFormulaString(normalizedPhone)}'`);
  }

  const filterByFormula = filterParts.length === 1 ? filterParts[0] : `OR(${filterParts.join(',')})`;

  const url = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tn)}`
    + `?maxRecords=1&filterByFormula=${encodeURIComponent(filterByFormula)}`;

  const res = await axios.get(url, {
    headers: { Authorization: `Bearer ${apiKey}` },
    timeout: 15000,
  });

  const records = Array.isArray(res.data?.records) ? res.data.records : [];
  return records[0] || null;
}

async function patchAirtableRecord({
  apiKey,
  baseId,
  tableName,
  recordId,
  fields,
}) {
  const url = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}/${recordId}`;
  await axios.patch(
    url,
    { fields },
    { headers: { Authorization: `Bearer ${apiKey}` }, timeout: 15000 },
  );
}

async function createLeadViaDualWrite({
  dualWrite,
  projectRoot,
  creds,
  client_id,
  master_base_id,
  master_table_name,
  lead_data,
}) {
  return dualWrite.execute(
    {
      client_id,
      lead_data,
      master_base_id,
      master_table_name,
    },
    { PROJECT_ROOT: projectRoot, creds },
  );
}

module.exports = {
  description:
    'Upsert a receptionist call_analyzed lead into Airtable (master + optional client base). Updates Status so Hub KPI views update.',
  params: {
    // Identity
    caller_email: { type: 'string', required: false, description: 'Caller email' },
    caller_phone: { type: 'string', required: false, description: 'Caller phone' },
    client_id: { type: 'string', required: false, description: 'Optional client_id; otherwise derived from email domain map.' },

    // Call outcome
    call_id: { type: 'string', required: false, description: 'Retell call id' },
    call_summary: { type: 'string', required: false, description: 'Retell post-call summary' },
    appointment_booked: { type: 'boolean', required: false, description: 'Appointment booked' },
    curious: { type: 'boolean', required: false, description: 'Curious signal' },
    not_interested: { type: 'boolean', required: false, description: 'Not interested signal' },
    reached_voicemail: { type: 'boolean', required: false, description: 'Reached voicemail' },
    had_error: { type: 'boolean', required: false, description: 'Had error signal' },
    booking_details: { type: 'string', required: false, description: 'Booking details text' },

    // Optional identity
    customer_name: { type: 'string', required: false, description: 'Customer name (if provided by Retell custom analysis)' },
  },

  async execute(params = {}, context = {}) {
    const creds = (context && context.creds) || {};
    const projectRoot = context?.PROJECT_ROOT || context?.projectRoot || process.cwd();
    const apiKey = creds.AIRTABLE_API_KEY || process.env.AIRTABLE_API_KEY;
    const masterBaseId = process.env.AIRTABLE_MASTER_BASE_ID;
    const masterTableName = process.env.AIRTABLE_LEADS_TABLE || 'Leads';

    if (!apiKey) return { ok: false, error: 'AIRTABLE_API_KEY env var is not set' };
    if (!masterBaseId) return { ok: false, error: 'AIRTABLE_MASTER_BASE_ID env var is not set' };

    const callerEmail = String(params.caller_email || '').trim();
    const callerPhone = String(params.caller_phone || '').trim();

    const derivedClientId =
      params.client_id ||
      emailDomainMap.getClientIdByDomain(callerEmail) ||
      null;

    const client_id = derivedClientId || 'default-client';

    const status = mapOutcomeToMasterStatus({
      appointment_booked: !!params.appointment_booked,
      curious: !!params.curious,
      not_interested: !!params.not_interested,
      reached_voicemail: !!params.reached_voicemail,
      had_error: !!params.had_error,
    });

    const customerName = pickLeadName({
      customer_name: params.customer_name,
      customer_email: callerEmail,
    });

    const callRaw = {
      call_id: params.call_id || null,
      appointment_booked: !!params.appointment_booked,
      curious: !!params.curious,
      not_interested: !!params.not_interested,
      reached_voicemail: !!params.reached_voicemail,
      had_error: !!params.had_error,
      booking_details: params.booking_details || '',
      call_summary: params.call_summary || '',
      customer_email: callerEmail || '',
      customer_phone: callerPhone || '',
      customer_name: customerName,
      written_at: new Date().toISOString(),
    };

    const rawDataStr = JSON.stringify(callRaw);
    const cappedRaw = rawDataStr.length > 90000 ? rawDataStr.slice(0, 90000) : rawDataStr;

    // 1) Update master record if it exists; else create via dual-write.
    const masterExisting = await findAirtableLeadRecord({
      apiKey,
      baseId: masterBaseId,
      tableName: masterTableName,
      leadsTableName: 'Leads',
      email: callerEmail,
      phone: callerPhone,
    });

    let masterRecordResult = null;
    const masterFieldsForWrite = {
      Status: status,
      'Raw Data': cappedRaw,
    };

    if (masterExisting?.id) {
      try {
        await patchAirtableRecord({
          apiKey,
          baseId: masterBaseId,
          tableName: masterTableName,
          recordId: masterExisting.id,
          fields: masterFieldsForWrite,
        });

        masterRecordResult = {
          ok: true,
          mode: 'updated',
          record_id: masterExisting.id,
          status_written: status,
        };
      } catch (err) {
        return {
          ok: false,
          error: `Failed to update master lead record: ${err?.response?.data?.error?.message || err.message}`,
          status_requested: status,
        };
      }
    } else {
      // Create with dual-write to respect your Airtable field mapping + required fields.
      // We still only drive Status + Raw Data via lead_data; dual-write will map lead_data -> Airtable fields.
      const dualWrite = require('./dual-write-lead-to-airtable');
      const [firstName, ...rest] = String(customerName || 'Lead').trim().split(/\s+/);
      const lastName = rest.length ? rest.join(' ') : 'Lead';

      const lead_data = {
        name: customerName,
        firstName,
        lastName,
        email: callerEmail || '',
        phone: callerPhone || '',
        source: 'Call',
        timestamp: new Date().toISOString(),
        Status: status,
        // Helps dual-write persist the full call context into Raw Data for audit.
        call_id: params.call_id || '',
        call_summary: params.call_summary || '',
        booking_details: params.booking_details || '',
        appointment_booked: !!params.appointment_booked,
        curious: !!params.curious,
        not_interested: !!params.not_interested,
        reached_voicemail: !!params.reached_voicemail,
        had_error: !!params.had_error,
        Raw_Data: cappedRaw,
      };

      const createRes = await createLeadViaDualWrite({
        dualWrite,
        projectRoot,
        creds,
        client_id,
        master_base_id: masterBaseId,
        master_table_name: masterTableName,
        lead_data,
      });

      masterRecordResult = {
        ok: true,
        mode: 'created',
        // dual-write returns results.master_write.record_id
        record_id: createRes?.results?.master_write?.record_id || createRes?.result?.master_write?.record_id || null,
        status_written: status,
      };
    }

    // 2) Update client-specific CRM base if we can resolve it.
    // Requirement: "add them to my CRM". If client base is not configured, we still succeeded on master.
    let clientRecordResult = { ok: true, mode: 'skipped', reason: 'No client base resolved' };
    try {
      const profile = await readProfile(projectRoot, client_id);
      const clientBaseId = profile?.client_specific_ids?.airtable_base_id
        || (client_id === 'enzo-mortgages' || client_id === 'enzo-maldini'
          ? process.env.ENZO_MALDINI_AIRTABLE_BASE_ID || process.env.ENZO_AIRTABLE_BASE_ID
          : null);

      const clientTableName = profile?.client_specific_ids?.airtable_table_name || 'Leads';

      if (clientBaseId) {
        const clientExisting = await findAirtableLeadRecord({
          apiKey,
          baseId: clientBaseId,
          tableName: clientTableName,
          leadsTableName: 'Leads',
          email: callerEmail,
          phone: callerPhone,
        });

        if (clientExisting?.id) {
          await patchAirtableRecord({
            apiKey,
            baseId: clientBaseId,
            tableName: clientTableName,
            recordId: clientExisting.id,
            fields: { Status: status, 'Raw Data': cappedRaw },
          });

          clientRecordResult = {
            ok: true,
            mode: 'updated',
            record_id: clientExisting.id,
            status_written: status,
          };
        } else {
          // Create client record only if we can; dual-write will handle conversion mapping.
          const dualWrite = require('./dual-write-lead-to-airtable');
          const lead_data = {
            name: customerName,
            email: callerEmail || '',
            phone: callerPhone || '',
            source: 'Call',
            timestamp: new Date().toISOString(),
            Status: status,
            call_id: params.call_id || '',
            call_summary: params.call_summary || '',
            booking_details: params.booking_details || '',
            appointment_booked: !!params.appointment_booked,
            curious: !!params.curious,
            not_interested: !!params.not_interested,
            reached_voicemail: !!params.reached_voicemail,
            had_error: !!params.had_error,
            Raw_Data: cappedRaw,
          };

          const createRes = await createLeadViaDualWrite({
            dualWrite,
            projectRoot,
            creds,
            client_id,
            master_base_id: masterBaseId,
            master_table_name: masterTableName,
            lead_data,
          });

          clientRecordResult = {
            ok: true,
            mode: 'created',
            record_id: createRes?.results?.client_write?.record_id || null,
            status_written: status,
          };
        }
      }
    } catch (e) {
      // Do not fail the webhook because of client write problems; Hub + master already advanced KPIs.
      clientRecordResult = { ok: false, mode: 'error', error: e.message || String(e) };
    }

    return {
      ok: true,
      status_written: status,
      master: masterRecordResult,
      client: clientRecordResult,
      client_id: client_id,
    };
  },
};

