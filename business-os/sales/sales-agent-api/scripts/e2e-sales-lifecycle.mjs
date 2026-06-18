import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createLeadRecord, evaluateLeadGuardrails } from '../lib/sales-model.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const port = Number(process.env.SALES_E2E_PORT || 4313);
const baseUrl = `http://127.0.0.1:${port}`;
const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'bf-sales-e2e-'));
const dataDir = path.join(tmpDir, 'data');

async function writeJson(fp, data) {
  await fs.writeFile(fp, JSON.stringify(data, null, 2), 'utf8');
}

async function waitForHealth(timeoutMs = 12000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${baseUrl}/health`);
      if (res.ok) return;
    } catch {
      // Retry until timeout.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error('sales-agent-api did not become healthy before timeout');
}

async function requestJson(url, options = {}) {
  const res = await fetch(url, options);
  const body = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, body };
}

await fs.mkdir(dataDir, { recursive: true });
const now = Date.now();
const overdueCreatedAt = new Date(now - (45 * 60 * 1000)).toISOString();
const overdueFollowUpLastSentAt = new Date(now - (5 * 24 * 60 * 60 * 1000)).toISOString();
const dueFollowUpLastSentAt = new Date(now - (3 * 24 * 60 * 60 * 1000)).toISOString();

const seedLeads = [
  evaluateLeadGuardrails(createLeadRecord({
    id: 'lead-overdue-sla',
    businessName: 'Escalation Build Co',
    contactName: 'Alex Escalation',
    contactEmail: 'alex@escalation.example',
    status: 'drafted',
    createdAt: overdueCreatedAt,
    firstTouchStartedAt: overdueCreatedAt,
    firstTouchSlaMinutes: 15,
    followUpCadenceDays: 3,
    followUpLastSentAt: overdueFollowUpLastSentAt,
    subject: 'Escalation subject',
    body: 'Escalation body',
  })),
  evaluateLeadGuardrails(createLeadRecord({
    id: 'lead-follow-up-due',
    businessName: 'Cadence Build Co',
    contactName: 'Taylor Cadence',
    contactEmail: 'taylor@cadence.example',
    status: 'pending',
    createdAt: new Date(now - (7 * 24 * 60 * 60 * 1000)).toISOString(),
    firstTouchAt: new Date(now - (6 * 24 * 60 * 60 * 1000)).toISOString(),
    sentAt: new Date(now - (6 * 24 * 60 * 60 * 1000)).toISOString(),
    followUpCadenceDays: 2,
    followUpLastSentAt: dueFollowUpLastSentAt,
    followUpCount: 1,
    maxFollowUps: 4,
    subject: 'Cadence subject',
    body: 'Cadence body',
  })),
];

await writeJson(path.join(dataDir, 'leads.json'), { leads: seedLeads });
await writeJson(path.join(dataDir, 'sent-outreach.json'), { sent: [] });
await writeJson(path.join(dataDir, 'agent-activity.json'), { activities: [] });

const env = {
  ...process.env,
  PORT: String(port),
  SALES_AGENT_DATA_DIR: dataDir,
  SALES_AGENT_MOCK_SEND: 'true',
};

const server = spawn(process.execPath, ['index.js'], {
  cwd: rootDir,
  env,
  stdio: ['ignore', 'pipe', 'pipe'],
});

let serverLog = '';
server.stdout.on('data', (chunk) => { serverLog += chunk.toString(); });
server.stderr.on('data', (chunk) => { serverLog += chunk.toString(); });

try {
  await waitForHealth();

  const queueDraft = await requestJson(`${baseUrl}/queue/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      businessName: 'Approval Gate Homes',
      contactName: 'Morgan Gate',
      contactEmail: 'morgan@gate.example',
      source: 'e2e',
      subject: 'Quick question about your current follow-up process',
      body: 'Saw your work and had one idea to tighten lead response times.',
    }),
  });
  assert.equal(queueDraft.status, 200, 'queue/generate must succeed');
  const generatedLead = queueDraft.body?.queue?.[0];
  assert.ok(generatedLead?.id, 'generated lead missing id');

  const blockedSend = await requestJson(`${baseUrl}/queue/${generatedLead.id}/send`, {
    method: 'POST',
  });
  assert.equal(blockedSend.status, 409, 'send must be blocked before approval');
  assert.equal(blockedSend.body?.sent, false, 'blocked send should return sent=false');

  const approved = await requestJson(`${baseUrl}/queue/${generatedLead.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'approve' }),
  });
  assert.equal(approved.status, 200, 'approve should succeed');
  assert.equal(approved.body?.status, 'approved-pending-send', 'lead must be approved before send');

  const sent = await requestJson(`${baseUrl}/queue/${generatedLead.id}/send`, { method: 'POST' });
  assert.equal(sent.status, 200, 'send after approval should succeed');
  assert.equal(sent.body?.sent, true, 'send endpoint must report sent=true');
  assert.equal(sent.body?.mocked, true, 'mock send should be active in e2e');
  assert.equal(sent.body?.lead?.status, 'sent', 'lead should transition to sent');

  const sla = await requestJson(`${baseUrl}/sla/audit`);
  assert.equal(sla.status, 200, 'sla/audit should succeed');
  assert.equal(sla.body?.ok, true, 'sla/audit should return ok=true');
  assert.equal(sla.body?.summary?.leads, 3, 'audit should include seeded + generated leads');
  assert.equal(sla.body?.summary?.missedSla, 1, 'expected one missed SLA seed lead');
  assert.equal(sla.body?.summary?.escalationNeeded, 1, 'expected one escalation-needed lead');
  assert.equal(sla.body?.summary?.followUpDue, 2, 'expected two follow-up due leads from seed data');
  const followUpDueIds = new Set((sla.body?.followUpDue || []).map((lead) => lead.id));
  assert.ok(followUpDueIds.has('lead-overdue-sla'), 'overdue SLA lead should also be follow-up due');
  assert.ok(followUpDueIds.has('lead-follow-up-due'), 'cadence lead should be follow-up due');

  const pipeline = await requestJson(`${baseUrl}/pipeline`);
  assert.equal(pipeline.status, 200, 'pipeline endpoint should succeed');
  const sentLead = (pipeline.body?.leads || []).find((lead) => lead.id === generatedLead.id);
  assert.ok(sentLead?.sentAt, 'sent lead missing sentAt timestamp');
  assert.equal(sentLead?.slaStatus, 'met', 'sent lead should satisfy first-touch SLA');

  console.log(JSON.stringify({
    ok: true,
    proof: {
      generatedLeadId: generatedLead.id,
      blockedBeforeApproval: blockedSend.status,
      approvedStatus: approved.body?.status,
      sentStatus: sent.body?.lead?.status,
      slaSummary: sla.body?.summary,
    },
  }, null, 2));
} finally {
  server.kill('SIGTERM');
  await new Promise((resolve) => setTimeout(resolve, 300));
  await fs.rm(tmpDir, { recursive: true, force: true });
  if (server.exitCode === null && !server.killed) {
    server.kill('SIGKILL');
  }
  if (server.exitCode && server.exitCode !== 0) {
    console.error(serverLog.trim().slice(-3000));
  }
}
