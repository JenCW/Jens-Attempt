#!/usr/bin/env node
'use strict';
// bf-broker — branded+Flow credential broker (ADR-001 Phase 2).
// Holds vendor secrets AES-256-GCM-encrypted in broker.vault (schema owned by broker_svc only).
// Issues per-automation, per-tenant credential sets to authenticated callers; every issuance is logged.
// Master key + tokens live ONLY in this service's env — never in the shared env group.

const express = require('express');
const { timingSafeEqual } = require('crypto');
const { Pool } = require('pg');
const { encrypt, decrypt } = require('./crypto');
const manifest = require('./manifest.json');

const PORT = process.env.PORT || 4010;
const BROKER_TOKEN = process.env.BROKER_TOKEN || '';
const BROKER_ADMIN_TOKEN = process.env.BROKER_ADMIN_TOKEN || '';
const DB_URL = process.env.BROKER_DATABASE_URL || '';

if (!BROKER_TOKEN || !BROKER_ADMIN_TOKEN || !DB_URL) {
  console.error('FATAL: BROKER_TOKEN, BROKER_ADMIN_TOKEN and BROKER_DATABASE_URL are required');
  process.exit(1);
}
try { encrypt({ boot: true }); } catch (e) { console.error('FATAL:', e.message); process.exit(1); }

const pool = new Pool({ connectionString: DB_URL, ssl: { rejectUnauthorized: false }, max: 3 });
const app = express();
app.use(express.json({ limit: '256kb' }));

const eq = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
function requireToken(expected) {
  return (req, res, next) => {
    const got = String(req.get('x-broker-token') || '');
    if (!got || !eq(got, expected)) return res.status(401).json({ error: 'unauthorized' });
    next();
  };
}

app.get('/health', (req, res) => res.json({ ok: true, service: 'bf-broker' }));

// Issue credentials for one automation run. Caller: MCP (and later the runtime executor).
app.post('/creds/issue', requireToken(BROKER_TOKEN), async (req, res) => {
  const { automation, tenant = 'tenant-zero', caller = 'unknown' } = req.body || {};
  if (!automation || typeof automation !== 'string') return res.status(400).json({ error: 'automation required' });
  const vendors = manifest.automations[automation];
  if (vendors === undefined) {
    // not in manifest = needs no vendor secrets; issue empty set (still logged)
    await pool.query('insert into broker.issuance_log (automation, tenant, vendors, caller) values ($1,$2,$3,$4)', [automation, tenant, [], caller]);
    return res.json({ creds: {}, vendors: [] });
  }
  try {
    const creds = {};
    const missing = [];
    for (const vendor of vendors) {
      const r = await pool.query('select iv, tag, ciphertext from broker.vault where vendor=$1 and tenant=$2', [vendor, tenant]);
      if (!r.rowCount) { missing.push(vendor); continue; }
      Object.assign(creds, decrypt(r.rows[0]));
    }
    await pool.query('insert into broker.issuance_log (automation, tenant, vendors, caller) values ($1,$2,$3,$4)', [automation, tenant, vendors, caller]);
    res.json({ creds, vendors, missing });
  } catch (e) {
    console.error('[issue] %s/%s failed: %s', automation, tenant, e.message);
    res.status(500).json({ error: 'issue failed' });
  }
});

// Admin: seed or rotate one vendor's secrets for a tenant.
app.post('/vault/put', requireToken(BROKER_ADMIN_TOKEN), async (req, res) => {
  const { vendor, tenant = 'tenant-zero', payload } = req.body || {};
  if (!vendor || !payload || typeof payload !== 'object') return res.status(400).json({ error: 'vendor and payload required' });
  const allowed = manifest.vendors[vendor];
  if (!allowed) return res.status(400).json({ error: `unknown vendor: ${vendor}` });
  const extra = Object.keys(payload).filter((k) => !allowed.includes(k));
  if (extra.length) return res.status(400).json({ error: `keys not in manifest for ${vendor}: ${extra.join(',')}` });
  const enc = encrypt(payload);
  await pool.query(
    `insert into broker.vault (vendor, tenant, iv, tag, ciphertext) values ($1,$2,$3,$4,$5)
     on conflict (vendor, tenant) do update set iv=$3, tag=$4, ciphertext=$5, updated_at=now()`,
    [vendor, tenant, enc.iv, enc.tag, enc.ciphertext]
  );
  res.json({ ok: true, vendor, tenant, keys: Object.keys(payload).length });
});

// Admin: inventory (no values) and recent issuances.
app.get('/vault/inventory', requireToken(BROKER_ADMIN_TOKEN), async (req, res) => {
  const r = await pool.query('select vendor, tenant, updated_at from broker.vault order by vendor, tenant');
  res.json({ entries: r.rows });
});
app.get('/log/recent', requireToken(BROKER_ADMIN_TOKEN), async (req, res) => {
  const r = await pool.query('select ts, automation, tenant, vendors, caller from broker.issuance_log order by id desc limit 50');
  res.json({ issuances: r.rows });
});

app.listen(PORT, () => console.log(`bf-broker listening on ${PORT}`));
