import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import Anthropic from '@anthropic-ai/sdk';
import { aggregateDailyProspects, PROSPECT_MARKETS } from './lib/prospect-aggregator.js';
import { synthesizeOutreachPack } from './lib/outreach-synthesis.js';
import { draftFromProspect } from './lib/draft-from-prospect.js';
import { addLeadToCampaign, listCampaigns, pingInstantly } from './lib/instantly.js';
import { loadSalesPlaybooks } from './lib/playbooks.js';
import {
  createLeadRecord,
  createProspectRecord,
  transitionLeadRecord,
  canSendLead,
  canTransitionLead,
  evaluateLeadGuardrails,
} from './lib/sales-model.js';
import { enrichProspectForSales } from './lib/prospect-scoring.js';
import { getFirestoreStatus, upsertProspectInFirestore, markProspectPromotedInFirestore } from './lib/firestore-store.js';
import { createAirtableLeadRecord, getAirtableWriteStatus } from './lib/airtable-leads.js';
import { classifyReply } from './lib/reply-classifier.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.SALES_AGENT_DATA_DIR
  ? path.resolve(process.env.SALES_AGENT_DATA_DIR)
  : path.join(__dirname, 'data');
// Render and other hosts inject PORT; local dev falls back to 4003.
const PORT = Number(process.env.PORT || 4003);

const app = express();
app.use(cors());
app.use(express.json());

// ─── API-key auth ─────────────────────────────────────────────────────────────
// Keys come from SALES_AGENT_API_KEYS (comma-separated). Fails closed when unset.
// Exempt: /health, OAuth browser redirects (cannot send custom headers), and
// /proposals/events (has its own Bearer check via PROPOSALS_STAGE_CALLBACK_TOKEN).
const API_KEY_EXEMPT_PATHS = [
  /^\/health$/,
  /^\/auth\/[^/]+\/(start|callback)$/,
  /^\/proposals\/events$/,
  /^\/replies\/webhook$/, // Instantly reply webhook — own secret (INSTANTLY_WEBHOOK_SECRET), cannot send x-api-key
];

app.use((req, res, next) => {
  if (API_KEY_EXEMPT_PATHS.some((re) => re.test(req.path))) return next();
  const keys = String(process.env.SALES_AGENT_API_KEYS || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  if (keys.length === 0) {
    return res.status(503).json({ error: 'sales-agent auth not configured: set SALES_AGENT_API_KEYS' });
  }
  if (!keys.includes(String(req.headers['x-api-key'] || ''))) {
    return res.status(401).json({ error: 'Invalid or missing x-api-key' });
  }
  next();
});

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const SALES_AGENT_NAMES = {
  leadScout: 'Lead Scout',
  fitScorer: 'Fit Scorer',
  outreachWriter: 'Outreach Writer',
  followUpKeeper: 'Follow-up Keeper',
  pipelineWatch: 'Pipeline Watch',
  replyAnalyst: 'Reply Analyst',
  approvalCoordinator: 'Approval Coordinator',
  publisherGuard: 'Publisher Guard',
  notificationRelay: 'Notification Relay',
  system: 'Sales Agent Runtime',
};

// ─── Data helpers ─────────────────────────────────────────────────────────────

function sanitizeJsonFilename(filename) {
  if (typeof filename !== 'string' || !filename) {
    throw new Error('sanitizeJsonFilename: filename must be a non-empty string');
  }
  if (filename.includes('/') || filename.includes('\\') || filename.includes('..')) {
    throw new Error(`sanitizeJsonFilename: invalid filename "${filename}"`);
  }
  if (!/^[a-zA-Z0-9._-]+\.json$/.test(filename)) {
    throw new Error(`sanitizeJsonFilename: filename "${filename}" must match /^[a-zA-Z0-9._-]+\\.json$/`);
  }
  return filename;
}

async function readJson(filename) {
  const safe = sanitizeJsonFilename(filename);
  const fp = path.join(DATA_DIR, safe);
  try {
    const raw = await fs.readFile(fp, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function writeJson(filename, data) {
  const safe = sanitizeJsonFilename(filename);
  const fp = path.join(DATA_DIR, safe);
  await fs.writeFile(fp, JSON.stringify(data, null, 2), 'utf-8');
}

async function logAgentActivity(agent, action, status = 'completed') {
  const existing = (await readJson('agent-activity.json')) ?? { activities: [] };
  existing.activities.unshift({ agent, action, timestamp: new Date().toISOString(), status });
  existing.activities = existing.activities.slice(0, 50);
  await writeJson('agent-activity.json', existing);
}

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

async function mapWithConcurrency(items, concurrency, mapper) {
  const results = [];
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await mapper(items[idx], idx);
    }
  }

  const workers = Math.max(1, Math.min(Number(concurrency) || 1, items.length));
  await Promise.all(Array.from({ length: workers }, () => worker()));
  return results;
}

// ─── Default data ──────────────────────────────────────────────────────────────

const DEFAULT_CHANNELS = {
  channels: [
    { channel: 'email', connected: false, provider: 'Instantly' },
    { channel: 'linkedin', connected: false, provider: 'LinkedIn outreach worker' },
    { channel: 'sms', connected: false, provider: 'Twilio (via BF MCP)' },
    { channel: 'voice', connected: false, provider: 'Retell AI' },
  ],
};

const DEFAULT_ICP = {
  targetProfile:
    'Custom home builders delivering $5M+ projects in Southern California. Teams of 3–15. Typically owner-operators or second-generation builders who do their own sales today and are ready to professionalize brand + follow-up.',
  coreMessage:
    'branded+Flow installs brand + website + CRM + automation as one system — so you can stop stitching together vendors and start running a real business behind the build.',
  targetMarkets:
    'Orange County, San Diego County, Los Angeles County, Riverside County. Rotating daily.',
  qualificationSignals:
    'Active or recent project signals (permits, land purchases, plan submissions). Visible weakness in one of: brand, lead capture, follow-up, nurture, or client-facing systems. Growth signals: hiring, additional jobsite activity, new markets.',
  outreachPrinciples:
    "Short. Specific. Human. Low-pressure. One idea per email. One CTA per email. No fake familiarity. No manipulative urgency. No generic 'just checking in'. Async-first — assume the recipient prefers email over phone.",
  currentFocus:
    'Establish Jen as the default choice for SoCal custom builders who want automation, not another marketing vendor. Prioritize builders with visible project pipeline but weak online presence.',
  lastUpdated: null,
};

const DEFAULT_ICP_RECS = {
  recommendations: [
    {
      title: 'Narrow initial outreach to Orange County',
      rationale:
        'OC custom-home market has the densest concentration of $5M+ builds per capita. Starting narrow builds reference cases before widening to SD / LA / Riverside.',
      priority: 'high',
    },
  ],
};

const DEFAULT_LEADS = { leads: [] };
const DEFAULT_PROSPECTS = { prospects: [], lastScanAt: null };
const DEFAULT_AGENT_ACTIVITY = { activities: [] };
const DEFAULT_SIGNALS = { signals: [], lastScanAt: null };
const DEFAULT_RADAR_LOG = { runs: [] };
const DEFAULT_SENT = { sent: [] };
const DEFAULT_PROPOSAL_EVENTS = { events: [] };
const DEFAULT_AUTONOMY_STATE = {
  outboundPaused: false,
  pauseReason: '',
  lastSummaryAt: null,
  lastSummaryOk: true,
  hardStops: {
    moneyMovementBlocked: true,
    productionDeployBlocked: true,
    unsanctionedOutboundBlocked: true,
  },
};
const DEFAULT_AUTONOMY_HEARTBEAT = {
  at: null,
  summary: null,
};
const SALES_SCAN_AI_ENRICH_LIMIT = Number(process.env.SALES_SCAN_AI_ENRICH_LIMIT || 5);
const SALES_SCAN_AI_ENRICH_CONCURRENCY = Number(process.env.SALES_SCAN_AI_ENRICH_CONCURRENCY || 2);

function mergeChannelConfig(data) {
  const existing = Array.isArray(data?.channels) ? data.channels : [];
  const merged = [...existing];

  for (const defaultChannel of DEFAULT_CHANNELS.channels) {
    if (!merged.some((channel) => channel.channel === defaultChannel.channel)) {
      merged.push(defaultChannel);
    }
  }

  return { channels: merged };
}

async function ensureDataFiles() {
  await fs.mkdir(DATA_DIR, { recursive: true });

  const files = [
    ['channels.json', DEFAULT_CHANNELS],
    ['icp.json', DEFAULT_ICP],
    ['icp-recommendations.json', DEFAULT_ICP_RECS],
    ['leads.json', DEFAULT_LEADS],
    ['prospects.json', DEFAULT_PROSPECTS],
    ['agent-activity.json', DEFAULT_AGENT_ACTIVITY],
    ['prospect-signals.json', DEFAULT_SIGNALS],
    ['radar-log.json', DEFAULT_RADAR_LOG],
    ['sent-outreach.json', DEFAULT_SENT],
    ['proposal-events.json', DEFAULT_PROPOSAL_EVENTS],
    ['autonomy-state.json', DEFAULT_AUTONOMY_STATE],
    ['autonomy-heartbeat.json', DEFAULT_AUTONOMY_HEARTBEAT],
  ];

  for (const [filename, defaultData] of files) {
    const fp = path.join(DATA_DIR, filename);
    try {
      await fs.access(fp);
    } catch {
      await writeJson(filename, defaultData);
    }
  }
}

function findLeadIndex(leads = [], id) {
  return leads.findIndex((lead) => lead.id === id);
}

function findProspectIndex(prospects = [], id) {
  return prospects.findIndex((prospect) => prospect.id === id);
}

function updateLeadRecord(existing, updates = {}) {
  return evaluateLeadGuardrails(createLeadRecord({
    ...existing,
    ...updates,
    stageHistory: updates.stageHistory || existing.stageHistory,
    updatedAt: new Date().toISOString(),
  }));
}

function findLeadIndexByProposalPayload(leads = [], payload = {}) {
  const doc = payload.document || {};
  const lead = payload.lead || {};
  const airtableId = String(lead.airtable_record_id || doc.airtable_record_id || '').trim().toLowerCase();
  if (airtableId) {
    const idx = leads.findIndex((item) => String(item.airtable_record_id || '').trim().toLowerCase() === airtableId);
    if (idx >= 0) return idx;
  }

  const proposalId = String(doc.id || '').trim().toLowerCase();
  if (proposalId) {
    const idx = leads.findIndex((item) => String(item.proposal_id || '').trim().toLowerCase() === proposalId);
    if (idx >= 0) return idx;
  }

  const proposalSlug = String(doc.slug || '').trim().toLowerCase();
  if (proposalSlug) {
    const idx = leads.findIndex((item) => String(item.proposal_slug || '').trim().toLowerCase() === proposalSlug);
    if (idx >= 0) return idx;
  }

  const email = String(lead.email || doc.client_email || '').trim().toLowerCase();
  if (email) {
    const idx = leads.findIndex((item) => String(item.contactEmail || '').trim().toLowerCase() === email);
    if (idx >= 0) return idx;
  }

  return -1;
}

function applyProposalStage(lead, targetStatus, stageReason) {
  let next = lead;
  const chains = {
    'proposal-sent': ['proposal-sent'],
    signed: ['proposal-sent', 'signed'],
    paid: ['proposal-sent', 'signed', 'paid'],
    onboarding: ['proposal-sent', 'signed', 'paid', 'onboarding'],
  };
  const chain = chains[targetStatus] || [targetStatus];

  for (const status of chain) {
    if (next.status === status) continue;
    if (canTransitionLead(next.status, status)) {
      next = transitionLeadRecord(next, status, { stageReason });
    }
  }

  if (next.status !== targetStatus) {
    next = createLeadRecord({
      ...next,
      status: targetStatus,
      stageHistory: [
        ...(Array.isArray(next.stageHistory) ? next.stageHistory : []),
        { status: targetStatus, at: new Date().toISOString(), reason: `${stageReason}:forced` },
      ],
    });
  }

  return next;
}

async function getAutonomyState() {
  const existing = (await readJson('autonomy-state.json')) ?? DEFAULT_AUTONOMY_STATE;
  return {
    ...DEFAULT_AUTONOMY_STATE,
    ...(existing || {}),
    hardStops: {
      ...DEFAULT_AUTONOMY_STATE.hardStops,
      ...((existing && existing.hardStops) || {}),
    },
  };
}

async function setAutonomyState(update = {}) {
  const current = await getAutonomyState();
  const next = {
    ...current,
    ...update,
    hardStops: {
      ...current.hardStops,
      ...((update && update.hardStops) || {}),
    },
    updatedAt: new Date().toISOString(),
  };
  await writeJson('autonomy-state.json', next);
  return next;
}

async function recordAutonomyHeartbeat(summary = {}) {
  const payload = {
    at: new Date().toISOString(),
    summary: {
      ran: summary.ran || {},
      queuedForApproval: summary.queuedForApproval || {},
      next: summary.next || '',
    },
  };

  try {
    await writeJson('autonomy-heartbeat.json', payload);
    await setAutonomyState({
      outboundPaused: false,
      pauseReason: '',
      lastSummaryAt: payload.at,
      lastSummaryOk: true,
    });
    return { ok: true, payload };
  } catch (err) {
    try {
      await setAutonomyState({
        outboundPaused: true,
        pauseReason: 'summary-write-failed',
        lastSummaryOk: false,
      });
    } catch {
      // Keep deterministic response even if state persistence is unavailable.
    }
    return { ok: false, error: String(err) };
  }
}

// ─── Routes ───────────────────────────────────────────────────────────────────

// Health
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/autonomy/status', async (_req, res) => {
  const state = await getAutonomyState();
  const heartbeat = (await readJson('autonomy-heartbeat.json')) ?? DEFAULT_AUTONOMY_HEARTBEAT;
  res.json({ state, heartbeat });
});

app.post('/autonomy/heartbeat', async (req, res) => {
  const outcome = await recordAutonomyHeartbeat(req.body?.summary || {});
  if (!outcome.ok) {
    return res.status(500).json({ ok: false, error: outcome.error });
  }
  res.json({ ok: true, heartbeat: outcome.payload });
});

app.all(['/finance/*', '/deploy/*', '/config/*'], (_req, res) => {
  res.status(403).json({ ok: false, error: 'Hard stop: money movement, deploy, and production config actions are blocked.' });
});

// Channels (connection status for send channels)
app.get('/channels', async (_req, res) => {
  const data = mergeChannelConfig(await readJson('channels.json'));
  await writeJson('channels.json', data);
  res.json(data);
});

// Setup placeholders — channel providers + where to get credentials.
const CHANNEL_SETUP = {
  email: { url: 'https://app.instantly.ai', label: 'Instantly API key + Campaign ID' },
  linkedin: { url: 'https://www.linkedin.com', label: 'LinkedIn account access + approved outreach process' },
  sms: { url: 'https://www.twilio.com/console', label: 'Twilio Account SID + Auth Token' },
  voice: { url: 'https://www.retellai.com', label: 'Retell AI API Key' },
};

// Live check — pings Instantly to determine if email channel is actually live.
app.get('/channels/check', async (_req, res) => {
  const result = { email: { connected: false }, linkedin: { connected: false }, sms: { connected: false }, voice: { connected: false } };
  if (process.env.INSTANTLY_API_KEY && process.env.INSTANTLY_CAMPAIGN_ID) {
    result.email = await pingInstantly();
  }
  if (String(process.env.LINKEDIN_OUTREACH_ENABLED || '').toLowerCase() === 'true') {
    result.linkedin = { connected: true };
  }
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    result.sms = { connected: true };
  }
  if (process.env.RETELL_API_KEY) {
    result.voice = { connected: true };
  }
  // Persist status into channels.json so /channels reflects reality.
  const channels = mergeChannelConfig(await readJson('channels.json'));
  channels.channels = channels.channels.map((c) => ({
    ...c,
    connected: !!result[c.channel]?.connected,
  }));
  await writeJson('channels.json', channels);
  res.json({ ok: true, result, channels: channels.channels });
});

// List Instantly campaigns — useful when picking the campaign ID for env.
app.get('/instantly/campaigns', async (_req, res) => {
  try {
    const campaigns = await listCampaigns();
    res.json({ ok: true, campaigns });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err) });
  }
});

app.get('/auth/:channel/start', (req, res) => {
  const { channel } = req.params;
  const setup = CHANNEL_SETUP[channel] ?? { url: 'https://docs.brandedflow.com', label: 'docs' };
  res.json({
    message: 'Channel not configured',
    channel,
    setupUrl: setup.url,
    instructions: `To enable ${channel} sending, add ${setup.label} to your .env (or the Render env group), then restart the service.`,
  });
});

app.get('/auth/:channel/callback', (req, res) => {
  const { channel } = req.params;
  res.json({
    message: `Callback placeholder for ${channel}. Credentials are managed via env group, not OAuth.`,
  });
});

// KPIs — pipeline metrics (mock until Airtable pull is wired)
app.get('/kpis', async (_req, res) => {
  const leads = (await readJson('leads.json'))?.leads ?? [];
  const prospects = (await readJson('prospects.json'))?.prospects ?? [];
  const sent = (await readJson('sent-outreach.json'))?.sent ?? [];

  const inPipeline = leads.filter(
    (l) => !['closed-lost', 'closed-won', 'unsubscribed', 'bounced', 'do-not-contact'].includes(l.status)
  ).length;
  const awaitingApproval = leads.filter((l) => ['pending', 'drafted', 'approved-pending-send'].includes(l.status)).length;
  const hot = leads.filter((l) => ['replied', 'booked', 'proposal-sent'].includes(l.status) || l.hot === true).length;
  const sentThisWeek = sent.filter(
    (s) => Date.now() - new Date(s.sentAt).getTime() < 7 * 24 * 60 * 60 * 1000
  ).length;
  const readyProspects = prospects.filter((p) => p.channel_readiness !== 'blocked' && p.promotion_status !== 'promoted').length;

  res.json({
    pipeline: { count: inPipeline, label: 'In pipeline', trend: '' },
    prospects: { count: readyProspects, label: 'Ready prospects', trend: '' },
    awaitingApproval: { count: awaitingApproval, label: 'Awaiting your approval', trend: '' },
    hotLeads: { count: hot, label: 'Hot leads', trend: '' },
    sentThisWeek: { count: sentThisWeek, label: 'Outreach sent (7d)', trend: '' },
    dataSource: 'local cache + Firestore support for prospects',
  });
});

// ICP
app.get('/icp', async (_req, res) => {
  const data = await readJson('icp.json');
  res.json(data ?? DEFAULT_ICP);
});

app.get('/icp/recommendations', async (_req, res) => {
  const data = await readJson('icp-recommendations.json');
  res.json(data ?? DEFAULT_ICP_RECS);
});

app.post('/icp/run', async (_req, res) => {
  try {
    const icp = (await readJson('icp.json')) ?? DEFAULT_ICP;
    const sent = (await readJson('sent-outreach.json'))?.sent ?? [];
    const leads = (await readJson('leads.json'))?.leads ?? [];

    const replyStats = {
      sent: sent.length,
      replied: leads.filter((l) => l.status === 'replied').length,
      closedWon: leads.filter((l) => l.status === 'closed-won').length,
      closedLost: leads.filter((l) => l.status === 'closed-lost').length,
    };

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2000,
      system:
        "You are the branded+Flow Sales Strategy Agent. Jen Cortez-Walters runs branded+Flow — brand + website + CRM + automation installed as one system for custom home builders delivering $5M+ projects in Southern California. Your job is to analyze recent outreach performance and suggest specific, actionable ICP adjustments. Be direct, specific, data-driven. No agency-speak. No fluff. Return a JSON object with a 'recommendations' array. Each item has: title (string), rationale (2-3 sentences max), priority ('high' | 'medium' | 'low').",
      messages: [
        {
          role: 'user',
          content: `Analyze this ICP and recent outreach performance. Return 3 actionable recommendations as JSON.\n\nCurrent ICP:\n${JSON.stringify(icp, null, 2)}\n\nRecent performance:\n${JSON.stringify(replyStats, null, 2)}\n\nRespond with only valid JSON: { "recommendations": [...] }`,
        },
      ],
    });

    const text = message.content[0].type === 'text' ? message.content[0].text : '{}';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : DEFAULT_ICP_RECS;

    await writeJson('icp-recommendations.json', parsed);
    await logAgentActivity('ICP Agent', 'analyzed outreach performance and updated recommendations', 'completed');

    res.json(parsed);
  } catch (err) {
    console.error('ICP agent error:', err);
    await logAgentActivity('ICP Agent', 'run failed', 'failed');
    res.status(500).json({ error: 'ICP agent failed', details: String(err) });
  }
});

// ─── Pipeline + Queue ──────────────────────────────────────────────────────────

app.get('/pipeline', async (_req, res) => {
  const data = await readJson('leads.json');
  res.json(data ?? DEFAULT_LEADS);
});

app.get('/prospects', async (_req, res) => {
  const data = await readJson('prospects.json');
  res.json({
    ...(data ?? DEFAULT_PROSPECTS),
    firestore: getFirestoreStatus(),
    airtable: getAirtableWriteStatus(),
  });
});

app.get('/queue', async (_req, res) => {
  const leads = ((await readJson('leads.json'))?.leads ?? []).map((lead) => evaluateLeadGuardrails(lead));
  const queue = leads
    .filter((l) => ['drafted', 'pending', 'approved-pending-send'].includes(l.status))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ queue });
});

app.post('/queue/generate', async (req, res) => {
  // Composer-style single add: body contains explicit outreach to queue.
  const {
    businessName,
    contactName,
    contactEmail,
    contactPhone,
    city,
    subject,
    body,
    linkedinConnectNote,
    linkedinDm,
    linkedinFollowUp,
    source,
    personalizationPoint,
    score_total,
    score_base,
    score_ai,
    score_rationale,
    likely_angle,
    best_channel,
    website,
  } = req.body ?? {};

  if (subject && body && contactEmail) {
    const leads = (await readJson('leads.json')) ?? DEFAULT_LEADS;
    const newLead = evaluateLeadGuardrails(createLeadRecord({
      businessName,
      contactName,
      contactEmail,
      contactPhone,
      city,
      source: source || 'composer',
      status: 'drafted',
      subject,
      body,
      linkedinConnectNote,
      linkedinDm,
      linkedinFollowUp,
      personalizationPoint: personalizationPoint || '',
      score_total: score_total ?? null,
      score_base: score_base ?? null,
      score_ai: score_ai ?? null,
      score_rationale: score_rationale || '',
      likely_angle: likely_angle || '',
      best_channel: best_channel || '',
      website: website || '',
    }));
    leads.leads.unshift(newLead);
    await writeJson('leads.json', leads);
    await logAgentActivity(SALES_AGENT_NAMES.outreachWriter, `added outreach to ${newLead.businessName}`, 'completed');
    return res.json({ queue: [newLead], message: 'Outreach added to queue.' });
  }

  return res.status(400).json({
    error: 'Provide contactEmail + subject + body, OR use /radar/synthesize to generate a batch from today\'s prospects.',
  });
});

app.patch('/queue/:id', async (req, res) => {
  const { id } = req.params;
  const { action, subject, body: newBody, linkedinConnectNote, linkedinDm, linkedinFollowUp } = req.body ?? {};

  const leadsData = (await readJson('leads.json')) ?? DEFAULT_LEADS;
  const idx = findLeadIndex(leadsData.leads, id);
  if (idx === -1) return res.status(404).json({ error: 'Lead not found' });

  const lead = leadsData.leads[idx];
  if (action === 'approve') {
    leadsData.leads[idx] = evaluateLeadGuardrails(transitionLeadRecord(lead, 'approved-pending-send', {
      approvedAt: new Date().toISOString(),
      stageReason: 'queue-approve',
    }));
    await logAgentActivity('Review', `approved outreach to ${lead.businessName}`, 'completed');
  } else if (action === 'reject') {
    leadsData.leads[idx] = evaluateLeadGuardrails(transitionLeadRecord(lead, 'closed-lost', {
      rejectedAt: new Date().toISOString(),
      stageReason: 'queue-reject',
    }));
    await logAgentActivity('Review', `rejected outreach to ${lead.businessName}`, 'completed');
  } else if (action === 'edit') {
    leadsData.leads[idx] = evaluateLeadGuardrails(createLeadRecord({
      ...transitionLeadRecord(lead, 'approved-pending-send', {
        approvedAt: new Date().toISOString(),
        stageReason: 'queue-edit-approve',
      }),
      subject: subject ?? lead.subject,
      body: newBody ?? lead.body,
      linkedinConnectNote: linkedinConnectNote ?? lead.linkedinConnectNote,
      linkedinDm: linkedinDm ?? lead.linkedinDm,
      linkedinFollowUp: linkedinFollowUp ?? lead.linkedinFollowUp,
    }));
    await logAgentActivity('Review', `edited and approved outreach to ${lead.businessName}`, 'completed');
  }

  await writeJson('leads.json', leadsData);
  res.json(leadsData.leads[idx]);
});

// Send outreach via Instantly — adds the lead into the configured campaign.
// Instantly handles the actual send (warmup, throttling, sequence).
app.post('/queue/:id/send', async (req, res) => {
  const { id } = req.params;
  const autonomy = await getAutonomyState();
  if (autonomy.outboundPaused) {
    return res.status(423).json({
      sent: false,
      blocked: true,
      reason: `Outbound paused: ${autonomy.pauseReason || 'summary heartbeat required'}`,
    });
  }
  const leadsData = (await readJson('leads.json')) ?? DEFAULT_LEADS;
  const idx = findLeadIndex(leadsData.leads, id);
  if (idx === -1) return res.status(404).json({ error: 'Lead not found' });

  const lead = leadsData.leads[idx];
  const eligibility = canSendLead(lead);
  if (!eligibility.ok) {
    return res.status(409).json({
      sent: false,
      error: 'Lead is not eligible to send',
      blockedReasons: eligibility.blockedReasons,
      lead,
    });
  }

  const mockSend = String(process.env.SALES_AGENT_MOCK_SEND || '').toLowerCase() === 'true';
  if (mockSend) {
    const sentAt = new Date().toISOString();
    leadsData.leads[idx] = evaluateLeadGuardrails({
      ...transitionLeadRecord(lead, 'sent', {
        stageReason: 'queue-send-mock',
      }),
      sentAt,
      firstTouchAt: sentAt,
      instantlyId: 'mock-send',
    });
    await writeJson('leads.json', leadsData);

    const sent = (await readJson('sent-outreach.json')) ?? DEFAULT_SENT;
    sent.sent.unshift({
      id: lead.id,
      businessName: lead.businessName,
      contactEmail: lead.contactEmail,
      subject: lead.subject,
      body: lead.body,
      sentAt,
      instantlyId: 'mock-send',
    });
    await writeJson('sent-outreach.json', sent);

    await logAgentActivity(SALES_AGENT_NAMES.publisherGuard, `mock-sent outreach to ${lead.businessName}`, 'completed');
    return res.json({ sent: true, mocked: true, lead: leadsData.leads[idx] });
  }

  if (!process.env.INSTANTLY_API_KEY || !process.env.INSTANTLY_CAMPAIGN_ID) {
    return res.json({
      sent: false,
      message: 'Instantly not configured. Add INSTANTLY_API_KEY + INSTANTLY_CAMPAIGN_ID to enable live send.',
      lead,
    });
  }

  try {
    const result = await addLeadToCampaign(lead);

    leadsData.leads[idx] = evaluateLeadGuardrails({
      ...transitionLeadRecord(lead, 'sent', {
        stageReason: 'queue-send',
      }),
      sentAt: new Date().toISOString(),
      firstTouchAt: new Date().toISOString(),
      instantlyId: result.instantlyId,
    });
    await writeJson('leads.json', leadsData);

    const sent = (await readJson('sent-outreach.json')) ?? DEFAULT_SENT;
    sent.sent.unshift({
      id: lead.id,
      businessName: lead.businessName,
      contactEmail: lead.contactEmail,
      subject: lead.subject,
      body: lead.body,
      sentAt: leadsData.leads[idx].sentAt,
      instantlyId: result.instantlyId,
    });
    await writeJson('sent-outreach.json', sent);

    await logAgentActivity(SALES_AGENT_NAMES.publisherGuard, `sent outreach to ${lead.businessName} via Instantly`, 'completed');
    res.json({ sent: true, lead: leadsData.leads[idx] });
  } catch (err) {
    await logAgentActivity(SALES_AGENT_NAMES.publisherGuard, `Instantly send failed for ${lead.businessName}: ${String(err).slice(0, 100)}`, 'failed');
    res.status(502).json({ sent: false, error: String(err), lead });
  }
});

// ─── Composer ──────────────────────────────────────────────────────────────────

app.post('/composer/generate', async (req, res) => {
  const { businessName, contactName, contactEmail, city, personalizationPoint, tone } = req.body ?? {};

  if (!businessName || !contactEmail) {
    return res.status(400).json({ error: 'businessName and contactEmail are required' });
  }

  try {
    const playbooks = await loadSalesPlaybooks();
    const emailPlaybook = playbooks.email ? `\n\nCold email playbook:\n${playbooks.email}` : '';
    const linkedinPlaybook = playbooks.linkedin ? `\n\nLinkedIn outreach playbook:\n${playbooks.linkedin}` : '';
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1500,
      system:
        `You are writing outreach for Jen Cortez-Walters, founder of branded+Flow. branded+Flow installs brand + website + CRM + automation as one system for custom home builders building $5M+ projects in Southern California. Jen's voice: direct, specific, conversational, founder voice — NOT brand manager. NEVER use: leverage, synergy, unlock, game-changer, seamless, robust, dive deep, just checking in, circling back, in today's landscape. Short. Specific. Human. Low-pressure. One idea. One CTA. No fake familiarity. Sign off as Jen. LinkedIn connection notes must not pitch. Return JSON only: { subject, body, linkedinConnectNote, linkedinDm, linkedinFollowUp }.${emailPlaybook}${linkedinPlaybook}`,
      messages: [
        {
          role: 'user',
          content: `Draft outreach for ${contactName || 'the owner'} at ${businessName}${city ? ` (${city})` : ''}.\n\nPersonalization point to reference: ${personalizationPoint || 'none provided — keep it generic-but-specific to SoCal custom builders'}.\nTone: ${tone || 'direct and helpful'}.\n\nReturn JSON only: { "subject": "...", "body": "...", "linkedinConnectNote": "...", "linkedinDm": "...", "linkedinFollowUp": "..." }`,
        },
      ],
    });

    const text = message.content[0].type === 'text' ? message.content[0].text : '{}';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : { subject: '', body: text };

    await logAgentActivity(SALES_AGENT_NAMES.outreachWriter, `drafted outreach to ${businessName}`, 'completed');

    res.json({
      businessName,
      contactName: contactName || '',
      contactEmail,
      subject: parsed.subject || '',
      body: parsed.body || '',
      linkedinConnectNote: parsed.linkedinConnectNote || '',
      linkedinDm: parsed.linkedinDm || '',
      linkedinFollowUp: parsed.linkedinFollowUp || '',
    });
  } catch (err) {
    console.error('Composer error:', err);
    await logAgentActivity(SALES_AGENT_NAMES.outreachWriter, 'draft generation failed', 'failed');
    res.status(500).json({ error: 'Composer failed', details: String(err) });
  }
});

// ─── Analytics (mock-scaled ranges) ────────────────────────────────────────────

app.get('/analytics', async (req, res) => {
  const range = String(req.query.range ?? '30d');
  const windowDays = range === '7d' ? 7 : range === '90d' ? 90 : 30;
  const cutoff = Date.now() - windowDays * 24 * 60 * 60 * 1000;

  const leads = (await readJson('leads.json'))?.leads ?? [];
  const sent = (await readJson('sent-outreach.json'))?.sent ?? [];
  const prospects = (await readJson('prospects.json'))?.prospects ?? [];

  const scopedSent = sent.filter((item) => new Date(item.sentAt).getTime() >= cutoff);
  const scopedLeads = leads.filter((lead) => new Date(lead.updatedAt || lead.createdAt || 0).getTime() >= cutoff);
  const scopedProspects = prospects.filter((prospect) => new Date(prospect.updatedAt || prospect.createdAt || 0).getTime() >= cutoff);
  const replied = scopedLeads.filter((lead) => lead.status === 'replied').length;
  const meetings = scopedLeads.filter((lead) => lead.status === 'booked').length;

  res.json({
    range,
    summary: {
      prospectsScored: scopedProspects.length,
      outreachSent: scopedSent.length,
      replies: replied,
      replyRate: scopedSent.length > 0 ? Number(((replied / scopedSent.length) * 100).toFixed(1)) : 0,
      meetingsBooked: meetings,
    },
    byMarket: PROSPECT_MARKETS.map((m, i) => ({
      market: m.location,
      prospectsFound: scopedProspects.filter((prospect) => prospect.market === m.location).length,
      outreachSent: scopedSent.filter((item) => item.market === m.location || item.city?.includes(m.location.split(',')[0])).length,
      replies: scopedLeads.filter((lead) => lead.status === 'replied' && lead.city?.includes(m.location.split(',')[0])).length,
      replyRate: 0,
    })),
    byStatus: {
      drafted: leads.filter((l) => l.status === 'drafted').length,
      pending: leads.filter((l) => l.status === 'pending').length,
      approvedPendingSend: leads.filter((l) => l.status === 'approved-pending-send').length,
      sent: leads.filter((l) => l.status === 'sent').length,
      replied: leads.filter((l) => l.status === 'replied').length,
      booked: leads.filter((l) => l.status === 'booked').length,
      proposalSent: leads.filter((l) => l.status === 'proposal-sent').length,
      closedWon: leads.filter((l) => l.status === 'closed-won').length,
      closedLost: leads.filter((l) => l.status === 'closed-lost').length,
    },
    topOutreach: sent.slice(0, 3).map((s) => ({
      businessName: s.businessName,
      subject: s.subject,
      sentAt: s.sentAt,
    })),
    dataSource: 'local lead + prospect stores',
  });
});

// ─── Agents status ─────────────────────────────────────────────────────────────

app.get('/agents/status', async (_req, res) => {
  const data = await readJson('agent-activity.json');
  res.json(data ?? DEFAULT_AGENT_ACTIVITY);
});

// ─── Prospect Radar ────────────────────────────────────────────────────────────
// Daily autonomous pipeline pulse. n8n cron hits /radar/scan, then /radar/synthesize.
// Drafts land in the approval queue; Jen approves.

app.get('/radar/signals', async (_req, res) => {
  const data = await readJson('prospect-signals.json');
  res.json(data ?? DEFAULT_SIGNALS);
});

app.get('/radar/sources', (_req, res) => {
  const leadRadarPaths = String(process.env.SALES_LEAD_RADAR_PATHS || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  res.json({
    markets: PROSPECT_MARKETS,
    note: 'Rotates daily by weekday.',
    config: {
      deepEnrichLimit: Number(process.env.SALES_DEEP_ENRICH_LIMIT || 8),
      deepEnrichConcurrency: Number(process.env.SALES_DEEP_ENRICH_CONCURRENCY || 3),
      scanAiEnrichLimit: SALES_SCAN_AI_ENRICH_LIMIT,
      scanAiEnrichConcurrency: SALES_SCAN_AI_ENRICH_CONCURRENCY,
      requireSoCalMatch: String(process.env.SALES_REQUIRE_SOCAL_MATCH || 'true').toLowerCase() !== 'false',
      leadRadarPaths,
    },
  });
});

app.post('/radar/scan', async (_req, res) => {
  try {
    const result = await aggregateDailyProspects();
    const prospectsStore = (await readJson('prospects.json')) ?? DEFAULT_PROSPECTS;
    const baseEnrichedProspects = await mapWithConcurrency(
      result.prospects || [],
      Math.max(1, SALES_SCAN_AI_ENRICH_CONCURRENCY),
      async (rawProspect) => {
        const enriched = await enrichProspectForSales(rawProspect, {});
        const deterministicId = rawProspect.id || rawProspect.prospectId || rawProspect.contactEmail || rawProspect.email || undefined;
        return createProspectRecord({
          ...enriched,
          id: deterministicId,
          rawScrape: rawProspect,
          status: 'scored',
        });
      }
    );

    const aiCandidates = [...baseEnrichedProspects]
      .sort((a, b) => (b.score_total || b.score_base || 0) - (a.score_total || a.score_base || 0))
      .slice(0, Math.max(1, SALES_SCAN_AI_ENRICH_LIMIT));

    const aiEnhancedProspects = await mapWithConcurrency(
      aiCandidates,
      Math.max(1, SALES_SCAN_AI_ENRICH_CONCURRENCY),
      async (prospect) => {
        try {
          const raw = prospect.rawScrape || prospect;
          const enriched = await enrichProspectForSales(raw, { anthropic });
          return createProspectRecord({
            ...prospect,
            ...enriched,
            id: prospect.id,
            rawScrape: prospect.rawScrape || raw,
            status: 'scored',
          });
        } catch {
          return prospect;
        }
      }
    );

    const aiById = new Map(aiEnhancedProspects.map((p) => [p.id, p]));
    const enrichedProspects = baseEnrichedProspects.map((prospect) => aiById.get(prospect.id) || prospect);

    const withFirestore = await mapWithConcurrency(
      enrichedProspects,
      Math.max(1, SALES_SCAN_AI_ENRICH_CONCURRENCY),
      async (prospect) => {
        const firestoreResult = await upsertProspectInFirestore(prospect);
        return createProspectRecord({
          ...prospect,
          firestore_document_path: firestoreResult.documentPath || prospect.firestore_document_path,
          enrichment_metadata: {
            ...(prospect.enrichment_metadata || {}),
            firestore: {
              enabled: !!firestoreResult.enabled,
              error: firestoreResult.error || null,
              documentPath: firestoreResult.documentPath || null,
              status: firestoreResult.enabled ? 'persisted' : 'fallback',
            },
          },
        });
      }
    );

    const merged = [...(prospectsStore.prospects || [])];
    for (const prospect of withFirestore) {
      const idx = findProspectIndex(merged, prospect.id);
      if (idx >= 0) {
        merged[idx] = createProspectRecord({
          ...merged[idx],
          ...prospect,
          updatedAt: new Date().toISOString(),
        });
      } else {
        merged.unshift(prospect);
      }
    }

    const prospectsPayload = {
      prospects: merged,
      lastScanAt: new Date().toISOString(),
    };
    await writeJson('prospects.json', prospectsPayload);
    const payload = {
      signals: withFirestore,
      market: result.market,
      skipped: result.skipped,
      reason: result.reason || null,
      stats: {
        ...(result.stats || {}),
        aiEnhanced: aiEnhancedProspects.length,
      },
      lastScanAt: new Date().toISOString(),
    };
    await writeJson('prospect-signals.json', payload);
    await logAgentActivity(
      'Prospect Radar',
      result.skipped
        ? `scan skipped — ${result.reason}`
        : `scanned ${withFirestore.length} prospects in ${result.market?.location || 'market'}`,
      result.skipped ? 'skipped' : 'completed'
    );
    res.json({
      ok: true,
      count: withFirestore.length,
      skipped: !!result.skipped,
      reason: result.reason || null,
      market: result.market || null,
      stats: {
        ...(payload.stats || {}),
      },
      lastScanAt: payload.lastScanAt,
      firestore: getFirestoreStatus(),
    });
  } catch (err) {
    console.error('Radar scan error:', err);
    await logAgentActivity('Prospect Radar', 'scan failed', 'failed');
    res.status(500).json({ error: 'Radar scan failed', details: String(err) });
  }
});

app.post('/radar/synthesize', async (_req, res) => {
  try {
    const prospectsData = (await readJson('prospects.json')) ?? DEFAULT_PROSPECTS;
    const icp = (await readJson('icp.json')) ?? DEFAULT_ICP;
    const prospects = (prospectsData?.prospects || []).filter((prospect) => {
      return prospect.promotion_status !== 'promoted' && !String(prospect.channel_readiness || '').startsWith('blocked');
    });

    const result = await synthesizeOutreachPack(prospects, icp);

    const log = (await readJson('radar-log.json')) ?? DEFAULT_RADAR_LOG;
    log.runs.unshift({
      ranAt: new Date().toISOString(),
      prospectsConsidered: prospects.length,
      candidates: result.candidates.length,
      skipped: !!result.skip,
      reason: result.reason || null,
    });
    log.runs = log.runs.slice(0, 60);
    await writeJson('radar-log.json', log);

    if (result.skip) {
      await logAgentActivity('Prospect Radar', `synth skipped — ${result.reason}`, 'completed');
      return res.json({ ok: true, skipped: true, reason: result.reason });
    }

    const candidateMap = new Map(result.candidates.map((candidate) => [candidate.businessName, candidate]));
    const nextProspects = (prospectsData.prospects || []).map((prospect) => {
      const candidate = candidateMap.get(prospect.businessName);
      if (!candidate) return prospect;
      return createProspectRecord({
        ...prospect,
        status: 'drafted',
        subject: candidate.subject || candidate.emailSubject || '',
        body: candidate.body || candidate.emailBody || '',
        linkedinConnectNote: candidate.linkedinConnectNote || '',
        linkedinDm: candidate.linkedinDm || '',
        linkedinFollowUp: candidate.linkedinFollowUp || '',
        personalizationPoint: candidate.personalizationPoint || prospect.personalizationPoint || '',
        score_total: candidate.score ?? prospect.score_total ?? null,
        score_rationale: candidate.rationale || prospect.score_rationale || '',
        updatedAt: new Date().toISOString(),
      });
    });
    await writeJson('prospects.json', {
      ...prospectsData,
      prospects: nextProspects,
    });
    for (const prospect of nextProspects) {
      if (candidateMap.has(prospect.businessName)) {
        await upsertProspectInFirestore(prospect);
      }
    }

    await logAgentActivity(
      'Prospect Radar',
      `synthesized ${result.candidates.length} prospect draft${result.candidates.length === 1 ? '' : 's'}`,
      'completed'
    );

    res.json({ ok: true, skipped: false, drafts: result.candidates });
  } catch (err) {
    console.error('Radar synthesize error:', err);
    await logAgentActivity('Prospect Radar', 'synthesis failed', 'failed');
    res.status(500).json({ error: 'Radar synthesis failed', details: String(err) });
  }
});

app.get('/radar/log', async (_req, res) => {
  const data = await readJson('radar-log.json');
  res.json(data ?? DEFAULT_RADAR_LOG);
});

app.post('/prospects/:id/promote', async (req, res) => {
  try {
    const prospectsData = (await readJson('prospects.json')) ?? DEFAULT_PROSPECTS;
    const leadsData = (await readJson('leads.json')) ?? DEFAULT_LEADS;
    const idx = findProspectIndex(prospectsData.prospects || [], req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Prospect not found' });

    const prospect = prospectsData.prospects[idx];
    if (prospect.promotion_status === 'promoted') {
      return res.status(409).json({ error: 'Prospect already promoted', prospect });
    }
    if ((prospect.blocked_reasons || []).length > 0) {
      return res.status(409).json({ error: 'Blocked prospect cannot be promoted', blockedReasons: prospect.blocked_reasons });
    }

    const leadDraft = createLeadRecord({
      businessName: prospect.businessName,
      contactName: prospect.contactName,
      contactEmail: prospect.contactEmail,
      contactPhone: prospect.contactPhone,
      city: prospect.city,
      address: prospect.address,
      market: prospect.market,
      website: prospect.website,
      source: `${prospect.source || 'prospect'}:promoted`,
      status: 'drafted',
      firebase_prospect_id: prospect.id,
      rawScrape: prospect.rawScrape,
      enrichment_metadata: prospect.enrichment_metadata,
      qualificationReasons: prospect.qualificationReasons,
      channel_readiness: prospect.channel_readiness,
      score_base: prospect.score_base,
      score_ai: prospect.score_ai,
      score_total: prospect.score_total,
      score_confidence: prospect.score_confidence,
      score_breakdown: prospect.score_breakdown,
      score_rationale: prospect.score_rationale,
      likely_angle: prospect.likely_angle,
      objection_risk: prospect.objection_risk,
      best_channel: prospect.best_channel,
      blocked_reasons: prospect.blocked_reasons,
      rationale: prospect.rationale,
      personalizationPoint: prospect.personalizationPoint,
      subject: prospect.subject,
      body: prospect.body,
      linkedinConnectNote: prospect.linkedinConnectNote,
      linkedinDm: prospect.linkedinDm,
      linkedinFollowUp: prospect.linkedinFollowUp,
      stageReason: 'prospect-promote',
    });

    const airtableRecord = await createAirtableLeadRecord(leadDraft);
    const promotedLead = createLeadRecord({
      ...leadDraft,
      airtable_record_id: airtableRecord.id,
    });

    leadsData.leads.unshift(promotedLead);
    await writeJson('leads.json', leadsData);

    prospectsData.prospects[idx] = createProspectRecord({
      ...prospect,
      promotion_status: 'promoted',
      promoted_lead_id: promotedLead.id,
      promoted_at: new Date().toISOString(),
    });
    await writeJson('prospects.json', prospectsData);
    await markProspectPromotedInFirestore(prospect.id, promotedLead.id, airtableRecord.id);
    await logAgentActivity('Prospect Promotion', `promoted ${prospect.businessName} into lead pipeline`, 'completed');

    res.json({ ok: true, lead: promotedLead, airtableRecordId: airtableRecord.id });
  } catch (err) {
    console.error('Prospect promotion error:', err);
    res.status(500).json({ error: 'Prospect promotion failed', details: String(err) });
  }
});

// ─── Manual inputs (Jen-initiated, jump the queue) ─────────────────────────────

app.post('/inputs/prospect', async (req, res) => {
  try {
    const { text } = req.body || {};
    if (!text || String(text).trim().length < 30) {
      return res.status(400).json({ error: 'text field required (min 30 chars)' });
    }
    const icp = (await readJson('icp.json')) ?? DEFAULT_ICP;
    const draft = await draftFromProspect({ prospectText: text, icp });
    const enriched = await enrichProspectForSales(
      {
        businessName: draft.businessName,
        contactName: draft.contactName,
        email: draft.contactEmail,
        city: draft.city,
        source: 'manual-input',
      },
      { anthropic }
    );

    const leadsData = (await readJson('leads.json')) ?? DEFAULT_LEADS;
    const newLead = createLeadRecord({
      businessName: draft.businessName || 'Unknown',
      contactName: draft.contactName || '',
      contactEmail: draft.contactEmail || '',
      city: draft.city || enriched.city || '',
      address: enriched.address || '',
      market: enriched.market || '',
      website: enriched.website || '',
      source: 'manual-input',
      status: 'drafted',
      qualificationReasons: enriched.qualificationReasons,
      channel_readiness: enriched.channel_readiness,
      enrichment_metadata: enriched.enrichment_metadata,
      score_base: enriched.score_base,
      score_ai: enriched.score_ai,
      score_total: enriched.score_total,
      score_confidence: enriched.score_confidence,
      score_breakdown: enriched.score_breakdown,
      score_rationale: enriched.score_rationale,
      likely_angle: enriched.likely_angle,
      objection_risk: enriched.objection_risk,
      best_channel: enriched.best_channel,
      blocked_reasons: enriched.blocked_reasons,
      personalizationPoint: draft.personalizationPoint || '',
      subject: draft.subject || '',
      body: draft.body || '',
      linkedinConnectNote: draft.linkedinConnectNote || '',
      linkedinDm: draft.linkedinDm || '',
      linkedinFollowUp: draft.linkedinFollowUp || '',
    });
    leadsData.leads.unshift(newLead);
    await writeJson('leads.json', leadsData);

    await logAgentActivity('Prospect Input', `manual prospect → draft for ${newLead.businessName}`, 'completed');
    res.json({ ok: true, lead: newLead });
  } catch (err) {
    console.error('Manual prospect input error:', err);
    await logAgentActivity('Prospect Input', 'manual prospect failed', 'failed');
    res.status(500).json({ error: String(err), neededFields: err.neededFields });
  }
});

// Shared reply ingestion: classify → draft → persist (draft routes to Hub approval, never auto-send).
// Used by /replies/intake (manual) and /replies/webhook (Instantly). Returns {ok, classification, reply, lead} or {notFound:true}.
async function ingestReply({ leadId, contactEmail, message = '', bookingUrl = '' }) {
  const leadsData = (await readJson('leads.json')) ?? DEFAULT_LEADS;
  const idx = leadId
    ? findLeadIndex(leadsData.leads, leadId)
    : leadsData.leads.findIndex((lead) => String(lead.contactEmail || '').toLowerCase() === String(contactEmail || '').toLowerCase());
  if (idx === -1) return { notFound: true };

  const lead = leadsData.leads[idx];
  const reply = classifyReply(message, lead, { bookingUrl: bookingUrl || lead.booking_url || '' });

  leadsData.leads[idx] = createLeadRecord({
    ...lead,
    status: reply.status,
    reply_status: reply.reply_status,
    reply_intent: reply.intent,
    reply_last_received_at: new Date().toISOString(),
    reply_last_message: message,
    reply_draft_subject: reply.reply_draft_subject,
    reply_draft_body: reply.reply_draft_body,
    reply_requires_approval: reply.reply_requires_approval,
    blocked_reasons: Array.from(new Set([...(lead.blocked_reasons || []), ...(reply.blocked_reasons || [])])),
    stageHistory: [
      ...(Array.isArray(lead.stageHistory) ? lead.stageHistory : []),
      { status: reply.status, at: new Date().toISOString(), reason: `reply:${reply.intent}` },
    ],
  });

  await writeJson('leads.json', leadsData);
  await logAgentActivity(SALES_AGENT_NAMES.replyAnalyst, `classified reply for ${lead.businessName} as ${reply.intent}`, 'completed');
  return { ok: true, classification: reply.intent, reply, lead: leadsData.leads[idx] };
}

// Best-effort same-hour SMS ping to Jen via MCP send-sms. Never throws.
async function sendJenSms(message, deepLink = '') {
  try {
    const phone = process.env.JEN_PHONE;
    if (!phone) return { ok: false, skipped: 'JEN_PHONE not set' };
    const body = deepLink ? `${message}\n${deepLink}` : message;
    const mcpRes = await fetch(`${MCP_SERVER_URL}/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(MCP_SERVER_KEY ? { 'X-API-Key': MCP_SERVER_KEY } : {}) },
      body: JSON.stringify({ automation: 'send-sms-notification', params: { to: phone, body } }),
    });
    const mcpJson = await mcpRes.json().catch(() => ({}));
    return mcpRes.ok ? { ok: true, mcp: mcpJson } : { ok: false, error: mcpJson };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

app.post('/replies/intake', async (req, res) => {
  try {
    const { leadId, contactEmail, message = '', bookingUrl = '' } = req.body || {};
    const result = await ingestReply({ leadId, contactEmail, message, bookingUrl });
    if (result.notFound) return res.status(404).json({ error: 'Lead not found' });
    res.json({ ok: true, classification: result.classification, lead: result.lead });
  } catch (err) {
    console.error('Reply intake error:', err);
    res.status(500).json({ error: 'Reply intake failed', details: String(err) });
  }
});

// Instantly reply webhook (speed-to-lead). Instantly fires on inbound reply events.
// Fail-closed on the shared secret. Classifies + drafts (Hub approval, never auto-send),
// then best-effort same-hour SMS ping. Returns 200 on handled events so Instantly doesn't retry.
app.post('/replies/webhook', async (req, res) => {
  const secret = process.env.INSTANTLY_WEBHOOK_SECRET;
  if (!secret) return res.status(503).json({ error: 'reply webhook not configured: set INSTANTLY_WEBHOOK_SECRET' });
  const provided = req.headers['x-instantly-secret'] || req.query.secret || '';
  if (String(provided) !== String(secret)) return res.status(401).json({ error: 'invalid webhook secret' });

  try {
    const p = req.body || {};
    // Only act on reply/received events; ignore opens, clicks, sends, warmup.
    const event = String(p.event_type || p.event || p.type || '').toLowerCase();
    const isReply = event.includes('reply') || event.includes('email_received') || event.includes('answer');
    if (event && !isReply) return res.json({ ok: true, ignored: event });

    // Instantly payload field names vary; pull email + text defensively.
    const contactEmail = p.lead_email || p.email || p.from_email || p.from || (p.lead && p.lead.email) || '';
    const message = p.reply_text || p.reply_text_snippet || p.text || p.message || p.body
      || (p.reply_html ? String(p.reply_html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '');
    if (!contactEmail) return res.status(400).json({ error: 'no lead email in payload' });

    const result = await ingestReply({ contactEmail, message });
    if (result.notFound) {
      await logAgentActivity(SALES_AGENT_NAMES.replyAnalyst, `reply from unknown sender ${contactEmail} — no matching lead`, 'completed');
      return res.json({ ok: true, matched: false });
    }

    let notified = null;
    if (result.reply && result.reply.reply_requires_approval) {
      notified = await sendJenSms(
        `Reply from ${result.lead.businessName} (${result.classification}). Draft ready — approve in the Hub.`,
        'https://hub.brandedandflow.com'
      );
    }
    res.json({ ok: true, matched: true, classification: result.classification, requiresApproval: !!(result.reply && result.reply.reply_requires_approval), notified });
  } catch (err) {
    console.error('Reply webhook error:', err);
    res.status(500).json({ error: 'reply webhook failed', details: String(err) });
  }
});

app.post('/leads/:id/booking', async (req, res) => {
  try {
    const { bookingUrl = '', meetingBookedAt, callOutcome = '' } = req.body || {};
    const leadsData = (await readJson('leads.json')) ?? DEFAULT_LEADS;
    const idx = findLeadIndex(leadsData.leads, req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Lead not found' });

    const lead = leadsData.leads[idx];
    leadsData.leads[idx] = transitionLeadRecord(lead, 'booked', {
      booking_url: bookingUrl || lead.booking_url || '',
      meeting_booked_at: meetingBookedAt || new Date().toISOString(),
      call_outcome: callOutcome || lead.call_outcome || '',
      stageReason: 'booking-update',
    });
    await writeJson('leads.json', leadsData);
    await logAgentActivity('Booking', `booked meeting for ${lead.businessName}`, 'completed');
    res.json({ ok: true, lead: leadsData.leads[idx] });
  } catch (err) {
    console.error('Booking update error:', err);
    res.status(500).json({ error: 'Booking update failed', details: String(err) });
  }
});

app.post('/proposals/events', async (req, res) => {
  try {
    // Fail CLOSED: an unconfigured secret must reject, never silently accept (this route
    // mutates lead/proposal stage state). Mirrors /replies/webhook above.
    const expectedToken = String(process.env.PROPOSALS_STAGE_CALLBACK_TOKEN || '').trim();
    if (!expectedToken) {
      return res.status(503).json({ ok: false, error: 'proposals callback not configured: set PROPOSALS_STAGE_CALLBACK_TOKEN' });
    }
    const authorization = String(req.headers.authorization || '');
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7).trim() : '';
    if (token !== expectedToken) {
      return res.status(401).json({ ok: false, error: 'Unauthorized proposals callback token' });
    }

    const idempotencyKey = String(req.headers['idempotency-key'] || '').trim();
    const payload = req.body || {};
    const eventType = String(payload.event_type || '').trim();
    const supported = new Set(['proposal.viewed', 'proposal.signed', 'proposal.paid', 'proposal.handoff']);
    if (!supported.has(eventType)) {
      return res.status(400).json({ ok: false, error: `Unsupported proposal event_type: ${eventType}` });
    }

    const eventStore = (await readJson('proposal-events.json')) ?? DEFAULT_PROPOSAL_EVENTS;
    const idempotencyHit = idempotencyKey && (eventStore.events || []).some((event) => event.idempotencyKey === idempotencyKey);
    if (idempotencyHit) {
      return res.json({ ok: true, duplicate: true, idempotencyKey });
    }

    const leadsData = (await readJson('leads.json')) ?? DEFAULT_LEADS;
    const idx = findLeadIndexByProposalPayload(leadsData.leads, payload);
    if (idx === -1) {
      return res.status(404).json({
        ok: false,
        error: 'Lead not found for proposal event',
        matchHints: {
          airtable_record_id: payload?.lead?.airtable_record_id || payload?.document?.airtable_record_id || null,
          proposal_id: payload?.document?.id || null,
          proposal_slug: payload?.document?.slug || null,
          email: payload?.lead?.email || payload?.document?.client_email || null,
        },
      });
    }

    const lead = leadsData.leads[idx];
    const doc = payload.document || {};
    let next = createLeadRecord({
      ...lead,
      proposal_id: doc.id || lead.proposal_id || '',
      proposal_slug: doc.slug || lead.proposal_slug || '',
      proposal_status: eventType.replace('proposal.', ''),
      client_id: payload?.lead?.client_id || doc.client_id || lead.client_id || '',
    });

    if (eventType === 'proposal.viewed') {
      next = applyProposalStage(next, 'proposal-sent', 'proposal:viewed');
    } else if (eventType === 'proposal.signed') {
      next = applyProposalStage(next, 'signed', 'proposal:signed');
    } else if (eventType === 'proposal.paid') {
      next = applyProposalStage(next, 'paid', 'proposal:paid');
      next = createLeadRecord({
        ...next,
        status: 'closed-won',
        stageHistory: [
          ...(Array.isArray(next.stageHistory) ? next.stageHistory : []),
          { status: 'closed-won', at: new Date().toISOString(), reason: 'proposal:paid-close-won' },
        ],
      });
    } else if (eventType === 'proposal.handoff') {
      if (next.status === 'paid' || next.status === 'closed-won') {
        next = applyProposalStage(next, 'onboarding', 'proposal:handoff');
      }
      next = createLeadRecord({
        ...next,
        handoff_status: payload?.handoff?.status || 'started',
        handoff_at: payload?.occurred_at || new Date().toISOString(),
      });
    }

    leadsData.leads[idx] = next;
    await writeJson('leads.json', leadsData);

    const entry = {
      id: makeId(),
      eventType,
      idempotencyKey: idempotencyKey || null,
      leadId: next.id,
      proposalId: next.proposal_id || null,
      proposalSlug: next.proposal_slug || null,
      receivedAt: new Date().toISOString(),
    };
    eventStore.events = [entry, ...(eventStore.events || [])].slice(0, 200);
    await writeJson('proposal-events.json', eventStore);
    await logAgentActivity('Proposal Bridge', `${eventType} for ${next.businessName}`, 'completed');

    res.json({ ok: true, lead: next, idempotencyKey: idempotencyKey || null });
  } catch (err) {
    console.error('Proposal event intake error:', err);
    res.status(500).json({ ok: false, error: 'Proposal event intake failed', details: String(err) });
  }
});

app.patch('/leads/:id/stage', async (req, res) => {
  try {
    const { status, notes = '' } = req.body || {};
    if (!status) return res.status(400).json({ error: 'status is required' });

    const leadsData = (await readJson('leads.json')) ?? DEFAULT_LEADS;
    const idx = findLeadIndex(leadsData.leads, req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Lead not found' });

    const lead = leadsData.leads[idx];
    leadsData.leads[idx] = transitionLeadRecord(lead, status, {
      approvalNotes: notes || lead.approvalNotes || '',
      stageReason: 'manual-stage-update',
    });
    await writeJson('leads.json', leadsData);
    await logAgentActivity('Lead Stage', `moved ${lead.businessName} to ${status}`, 'completed');
    res.json({ ok: true, lead: leadsData.leads[idx] });
  } catch (err) {
    const statusCode = String(err.message || '').includes('Invalid lead transition') ? 409 : 500;
    res.status(statusCode).json({ error: String(err.message || err) });
  }
});

// ─── Sent outreach archive ─────────────────────────────────────────────────────

app.get('/outreach', async (_req, res) => {
  const data = (await readJson('sent-outreach.json')) ?? DEFAULT_SENT;
  res.json({ sent: data.sent });
});

app.get('/outreach/:id', async (req, res) => {
  const data = (await readJson('sent-outreach.json')) ?? DEFAULT_SENT;
  const record = data.sent.find((s) => s.id === req.params.id);
  if (!record) return res.status(404).json({ error: 'Sent record not found' });
  res.json(record);
});

// ─── Approvals ─────────────────────────────────────────────────────────────────
// Approving a draft → status 'approved-pending-send'; a publisher sends via MCP.
// Rejecting → status 'closed-lost'.

app.post('/approvals/:id', async (req, res) => {
  try {
    const { action = 'approve', notes = '' } = req.body || {};
    const leadsData = (await readJson('leads.json')) ?? DEFAULT_LEADS;
    const idx = findLeadIndex(leadsData.leads, req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Draft not found' });

    const draft = leadsData.leads[idx];
    const now = new Date().toISOString();

    if (action === 'reject') {
      leadsData.leads[idx] = transitionLeadRecord(draft, 'closed-lost', {
        rejectedAt: now,
        rejectionNotes: notes,
        stageReason: 'approval-reject',
      });
      await writeJson('leads.json', leadsData);
      await logAgentActivity(SALES_AGENT_NAMES.approvalCoordinator, `rejected outreach to ${draft.businessName}`, 'completed');
      return res.json({ ok: true, status: 'closed-lost' });
    }

    // Approve
    leadsData.leads[idx] = createLeadRecord({
      ...transitionLeadRecord(draft, 'approved-pending-send', {
        stageReason: 'approval-approve',
      }),
      approvedAt: now,
      approvalNotes: notes,
    });
    await writeJson('leads.json', leadsData);
    await logAgentActivity(SALES_AGENT_NAMES.approvalCoordinator, `approved outreach to ${draft.businessName}`, 'completed');
    res.json({ ok: true, status: 'approved-pending-send' });
  } catch (err) {
    console.error('Approval error:', err);
    res.status(500).json({ error: String(err) });
  }
});

// ─── Notifications (SMS via existing BF MCP server) ────────────────────────────

const MCP_SERVER_URL = process.env.MCP_SERVER_URL || 'https://brandedflow.onrender.com';
const MCP_SERVER_KEY = process.env.MCP_SERVER_KEY || process.env.BRANDEDFLOW_MCP_API_KEY || '';

app.post('/notifications/notify-jen', async (req, res) => {
  try {
    const { message, deepLink } = req.body || {};
    if (!process.env.JEN_PHONE) return res.status(500).json({ error: 'JEN_PHONE not set in env' });
    const sent = await sendJenSms(message, deepLink);
    if (!sent.ok) return res.status(502).json({ error: 'MCP send-sms failed', details: sent.error });
    await logAgentActivity(SALES_AGENT_NAMES.notificationRelay, `SMS to Jen: "${String(message).slice(0, 60)}"`, 'completed');
    res.json({ ok: true, mcp: sent.mcp });
  } catch (err) {
    console.error('Notification error:', err);
    res.status(500).json({ error: String(err) });
  }
});

app.get('/notifications/pending-count', async (_req, res) => {
  const leads = (await readJson('leads.json'))?.leads ?? [];
  const pending = leads.filter((l) => ['pending', 'drafted', 'approved-pending-send'].includes(l.status)).length;
  res.json({ pending });
});

app.get('/sla/audit', async (_req, res) => {
  const leadsData = (await readJson('leads.json')) ?? DEFAULT_LEADS;
  const audited = (leadsData.leads || []).map((lead) => evaluateLeadGuardrails(lead));
  const missed = audited.filter((lead) => lead.slaStatus === 'missed');
  const escalations = missed.filter((lead) => lead.escalationNeeded);
  const followUpDue = audited.filter((lead) => lead.followUpDue);
  const followUpStopped = audited.filter((lead) => lead.followUpStopped);
  res.json({
    ok: true,
    summary: {
      leads: audited.length,
      missedSla: missed.length,
      escalationNeeded: escalations.length,
      followUpDue: followUpDue.length,
      followUpStopped: followUpStopped.length,
    },
    missedSla: missed.slice(0, 50),
    escalationNeeded: escalations.slice(0, 50),
    followUpDue: followUpDue.slice(0, 50),
  });
});

// ── Questionnaire Factory ──────────────────────────────────────────────

app.post('/questionnaire/generate', async (req, res) => {
  try {
    const { market, notes } = req.body;
    if (!market || typeof market !== 'string' || !market.trim()) {
      return res.status(400).json({ ok: false, error: 'market (non-empty string) is required' });
    }

    const systemPrompt = `You are a business strategist building a discovery questionnaire for a potential client.

Your job: generate 40-50 questions tailored to the "${market.trim()}" industry that will extract everything needed to serve this client — who their ideal customer is, what makes them different, who they compete with, how to generate leads and referrals for them, where AI could help their business, what their brand should sound and look like, what the market says about their industry, where future growth is, and what adjacent opportunities they're missing.

Write questions in a direct, conversational tone — like you're sitting across from them with a coffee. No corporate speak. Ask for specific names, real stories, and honest answers, not polished marketing copy.

The questionnaire should feel like the kind of intake a premium consulting firm would do — deep, specific, and designed to pull out the truth, not the brochure version.

${notes ? `Additional context from the operator: ${notes}` : ''}

Return ONLY valid JSON in this exact format:
{
  "sections": [
    {
      "title": "Section Title",
      "questions": [
        { "id": 1, "text": "The question text", "type": "open" },
        { "id": 2, "text": "Multiple choice question", "type": "choice", "options": ["Option A", "Option B", "Option C"] }
      ]
    }
  ]
}

Most questions should be "open" (free text). Use "choice" only where multiple-choice genuinely makes sense (budget ranges, team size, years in business, etc.).

Group questions into 8-10 sections covering: Company Basics, Their Work, Their Clients, Competition, Sales & Growth, Brand & Identity, Technology & AI Readiness, Market Position, Adjacent Opportunities, and Contact/Logistics.`;

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4000,
      messages: [{ role: 'user', content: `Generate the discovery questionnaire for the ${market.trim()} industry.` }],
      system: systemPrompt,
    });

    const raw = message.content[0]?.text || '';
    let parsed;
    try {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(jsonMatch ? jsonMatch[0] : raw);
    } catch {
      return res.status(502).json({ ok: false, error: 'Failed to parse questionnaire from Claude', raw });
    }

    const totalQuestions = parsed.sections?.reduce((sum, s) => sum + (s.questions?.length || 0), 0) || 0;

    res.json({
      ok: true,
      market: market.trim(),
      totalQuestions,
      sections: parsed.sections || [],
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[questionnaire/generate] Error:', error);
    res.status(500).json({ ok: false, error: error.message || 'Generation failed' });
  }
});

// ─── Start ─────────────────────────────────────────────────────────────────────

async function start() {
  await ensureDataFiles();
  await logAgentActivity(SALES_AGENT_NAMES.system, 'API server started', 'completed');
  app.listen(PORT, () => {
    console.log(`🤖 BF Sales Agent API running on port ${PORT}`);
  });
}

start().catch(console.error);
