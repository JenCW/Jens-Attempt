/**
 * Finance Agent — business-os/finance/run.js
 *
 * What this agent does every run:
 * 1. Pulls Stripe balance + last 30 days of charges
 * 2. Reconciles Stripe payments against Airtable active clients
 * 3. Flags clients with no recent payment (potential missed invoice)
 * 4. Surfaces cash position, upcoming payouts
 * 5. Logs actions to Activity Log
 * 6. Writes status.json for hub dashboard
 */

const path = require('path');
const { createReport, applyMissingEnv, writeStatus } = require('../_lib/runtime');
const { loadEnv } = require('../_lib/env');

const { values: ENV, missing: MISSING_ENV } = loadEnv({
  required: ['airtableToken', 'airtableBase'],
  optional: ['stripeKey'],
});
const STRIPE_KEY     = ENV.stripeKey;
const AIRTABLE_TOKEN = ENV.airtableToken;
const AIRTABLE_BASE  = ENV.airtableBase;

const LEADS_TABLE    = 'tblgBfPe1cOgwnQHr';
const ACTIVITY_TABLE = 'tbl6XXOV3EStsgE8P';
const OUTPUT_PATH    = path.join(__dirname, '../../hub/outputs/company/finance/status.json');

async function stripeFetch(endpoint) {
  if (!STRIPE_KEY) throw new Error('STRIPE_SECRET_KEY not set');
  const res = await fetch(`https://api.stripe.com/v1/${endpoint}`, {
    headers: { Authorization: `Bearer ${STRIPE_KEY}` },
  });
  if (!res.ok) { const e = await res.text(); throw new Error(`Stripe /${endpoint}: ${res.status} ${e}`); }
  return res.json();
}

async function airtableFetch(endpoint, options = {}) {
  const url = `https://api.airtable.com/v0/${AIRTABLE_BASE}/${endpoint}`;
  const res = await fetch(url, {
    ...options,
    headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}`, 'Content-Type': 'application/json', ...options.headers },
  });
  if (!res.ok) throw new Error(`Airtable ${endpoint}: ${res.status}`);
  return res.json();
}

async function logActivity(action, record, details, status = 'Success') {
  try {
    await airtableFetch(ACTIVITY_TABLE, {
      method: 'POST',
      body: JSON.stringify({
        fields: { Timestamp: new Date().toISOString(), Agent: 'Finance', 'Action Type': action, 'Related Record': record || '', Details: details, Status: status },
      }),
    });
  } catch (e) { console.warn('[finance] Activity log failed:', e.message); }
}

async function run() {
  const report = createReport('finance');

  if (MISSING_ENV.length) {
    applyMissingEnv(report, MISSING_ENV, 'Finance');
    writeStatus(OUTPUT_PATH, report, 'finance');
    return;
  }

  try {
    let balance = { available: 0, pending: 0 };
    let totalLast30Days = 0;
    let recentCharges = [];
    let upcomingPayout = null;
    let stripeConnected = false;

    if (STRIPE_KEY) {
      stripeConnected = true;

      const balanceData = await stripeFetch('balance');
      balance.available = (balanceData.available || []).reduce((s, b) => s + b.amount, 0) / 100;
      balance.pending   = (balanceData.pending   || []).reduce((s, b) => s + b.amount, 0) / 100;

      const since = Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000);
      const chargesData = await stripeFetch(`charges?created[gte]=${since}&limit=100&status=succeeded`);
      const charges = chargesData.data || [];
      totalLast30Days = charges.reduce((s, c) => s + c.amount, 0) / 100;
      recentCharges = charges.slice(0, 5).map(c => ({
        amount: c.amount / 100,
        description: c.description || c.metadata?.description || 'Payment',
        date: new Date(c.created * 1000).toLocaleDateString(),
        customer: c.billing_details?.name || 'Customer',
      }));

      const payoutsData = await stripeFetch('payouts?status=pending&limit=1');
      if (payoutsData.data?.length > 0) {
        const p = payoutsData.data[0];
        upcomingPayout = { amount: p.amount / 100, arrivalDate: new Date(p.arrival_date * 1000).toLocaleDateString() };
      }

      await logActivity('Balance Check', '', `Available: $${balance.available.toFixed(2)}, 30d revenue: $${totalLast30Days.toFixed(2)}`, 'Success');
    }

    // Active clients from Airtable
    const formula = encodeURIComponent(`{Status}="Active Client"`);
    const clientData = await airtableFetch(`${LEADS_TABLE}?filterByFormula=${formula}`);
    const activeClients = clientData.records || [];

    // Reconciliation gap check
    const unreconciledClients = [];
    if (stripeConnected && activeClients.length > 0 && recentCharges.length < activeClients.length) {
      unreconciledClients.push(`${activeClients.length} active clients but only ${recentCharges.length} charges in last 30d`);
      report.doThisToday.push({ severity: 'warn', text: `Reconciliation gap: ${activeClients.length} clients, ${recentCharges.length} payments — check invoices`, dept: 'Finance' });
      await logActivity('Reconciliation', '', unreconciledClients[0], 'Warning');
    }

    if (stripeConnected && balance.available < 5000) {
      report.doThisToday.push({ severity: 'error', text: `Cash low — only $${balance.available.toFixed(0)} available in Stripe`, dept: 'Finance' });
    }

    if (!stripeConnected) {
      report.doThisToday.push({ severity: 'error', text: 'Add STRIPE_SECRET_KEY to Render — Finance data is blind without it', dept: 'Finance' });
    }

    report.summary = {
      stripeConnected, totalLast30Days,
      availableBalance: balance.available,
      pendingBalance: balance.pending,
      upcomingPayout, recentCharges,
      activeClientCount: activeClients.length,
      unreconciledClients,
    };

    report.signal = stripeConnected
      ? `$${totalLast30Days.toFixed(0)} revenue 30d · $${balance.available.toFixed(0)} available · ${activeClients.length} active clients`
      : 'Stripe not connected — add STRIPE_SECRET_KEY to Render env group';
    report.severity = !stripeConnected ? 'error' : unreconciledClients.length > 0 ? 'warn' : 'ok';
    report.ok = stripeConnected;

    console.log('[finance]', report.signal);
  } catch (err) {
    report.ok = false;
    report.signal = `Finance agent error: ${err.message}`;
    report.severity = 'error';
    console.error('[finance] Fatal:', err.message);
  }

  writeStatus(OUTPUT_PATH, report, 'finance');
}

run();
