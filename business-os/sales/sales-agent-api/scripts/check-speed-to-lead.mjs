import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluateLeadGuardrails } from '../lib/sales-model.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');
const strict = process.argv.includes('--strict');

async function readLeads() {
  const fp = path.join(dataDir, 'leads.json');
  const raw = await fs.readFile(fp, 'utf8');
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed?.leads) ? parsed.leads : [];
}

const leads = await readLeads();
const audited = leads.map((lead) => evaluateLeadGuardrails(lead));
const missedSla = audited.filter((lead) => lead.slaStatus === 'missed');
const escalationNeeded = audited.filter((lead) => lead.escalationNeeded);
const followUpDue = audited.filter((lead) => lead.followUpDue);
const followUpStopped = audited.filter((lead) => lead.followUpStopped);

for (const lead of audited) {
  assert.ok(lead.firstTouchDeadlineAt, `missing firstTouchDeadlineAt for lead ${lead.id}`);
  assert.ok(lead.firstTouchStartedAt, `missing firstTouchStartedAt for lead ${lead.id}`);
}

const summary = {
  leads: audited.length,
  missedSla: missedSla.length,
  escalationNeeded: escalationNeeded.length,
  followUpDue: followUpDue.length,
  followUpStopped: followUpStopped.length,
};

if (strict) {
  assert.equal(escalationNeeded.length, 0, `strict mode failed: ${escalationNeeded.length} SLA escalations pending`);
}

console.log(JSON.stringify({ ok: true, summary }, null, 2));
