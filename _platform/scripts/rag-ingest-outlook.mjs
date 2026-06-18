#!/usr/bin/env node
// rag-ingest-outlook — pull Outlook (Microsoft 365) messages into
// bfcs.rag_chunks with source='outlook'. Uses Microsoft Graph app-only auth
// (client_credentials flow) so there is no interactive consent step.
//
// Config: foundation/schemas/outlook/rag-ingest.json
//
// {
//   "mailbox": "jen@brandedandflow.com",    // override env OUTLOOK_MAILBOX if set
//   "queries": [
//     { "name": "inbox-30d", "filter": "receivedDateTime ge 2026-03-21T00:00:00Z" },
//     { "name": "sent-90d", "folder": "sentitems", "top": 200 }
//   ],
//   "max_per_query": 200
// }
//
// Env: AZURE_CLIENT_ID, AZURE_CLIENT_SECRET, AZURE_TENANT_ID, OUTLOOK_MAILBOX,
//      DATABASE_URL, VOYAGEAI_API_KEY
// If any piece is missing, the script no-ops.

import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import pg from 'pg';
import { config as dotenvConfig } from 'dotenv';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '../..');
dotenvConfig({ path: resolve(REPO_ROOT, '.env') });

const DRY = process.argv.includes('--dry');
const FULL = process.argv.includes('--full');
const CONFIG_PATH = resolve(REPO_ROOT, 'foundation/schemas/outlook/rag-ingest.json');
const EMBED_MODEL = 'voyage-3';
const BATCH_SIZE = 16;

function sha256(s) { return createHash('sha256').update(s).digest('hex'); }
const toPgVector = (arr) => '[' + arr.join(',') + ']';
function sanitize(s) { return s.normalize('NFC').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ''); }

async function getGraphToken() {
  const tenantId = process.env.AZURE_TENANT_ID || process.env.OUTLOOK_TENANT_ID;
  const clientId = process.env.AZURE_CLIENT_ID || process.env.OUTLOOK_CLIENT_ID;
  const clientSecret = process.env.AZURE_CLIENT_SECRET || process.env.OUTLOOK_CLIENT_SECRET;
  if (!tenantId || !clientId || !clientSecret) return null;
  const res = await fetch(`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      scope: 'https://graph.microsoft.com/.default',
      grant_type: 'client_credentials',
    }),
  });
  if (!res.ok) throw new Error(`MS token ${res.status}: ${await res.text()}`);
  const { access_token } = await res.json();
  return access_token;
}

async function fetchWithRetry(url, headers, retries = 3) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, { headers });
    if (res.ok) return res;
    if (res.status >= 500 || res.status === 429) {
      const wait = Math.min(2000 * Math.pow(2, attempt), 15000);
      const body = (await res.text()).slice(0, 200);
      console.warn(`[outlook] Graph ${res.status} — retry ${attempt + 1}/${retries} in ${wait}ms (${body})`);
      if (attempt < retries) { await new Promise(r => setTimeout(r, wait)); continue; }
    }
    throw new Error(`Graph ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
  throw new Error('Graph: retries exhausted');
}

async function listMessages(accessToken, mailbox, query, max) {
  const base = `https://graph.microsoft.com/v1.0/users/${encodeURIComponent(mailbox)}`;
  const folder = query.folder ? `/mailFolders/${encodeURIComponent(query.folder)}/messages` : '/messages';
  const params = new URLSearchParams();
  params.set('$select', 'id,subject,from,toRecipients,receivedDateTime,sentDateTime,bodyPreview,body,conversationId');
  const orderField = query.folder === 'sentitems' ? 'sentDateTime' : 'receivedDateTime';
  params.set('$orderby', `${orderField} desc`);
  // Smaller pages — Graph often times out on large $select+$filter+$orderby at $top=100
  params.set('$top', String(Math.min(max, 50)));
  if (query.filter) params.set('$filter', query.filter);
  let url = `${base}${folder}?${params}`;
  const headers = { Authorization: `Bearer ${accessToken}`, Prefer: 'outlook.body-content-type="text"' };
  const out = [];
  while (out.length < max && url) {
    const res = await fetchWithRetry(url, headers);
    const json = await res.json();
    for (const m of (json.value || [])) {
      out.push(m);
      if (out.length >= max) break;
    }
    url = json['@odata.nextLink'];
  }
  return out;
}

function formatMessage(m, queryName) {
  const from = m.from?.emailAddress ? `${m.from.emailAddress.name || ''} <${m.from.emailAddress.address || ''}>` : '';
  const to = (m.toRecipients || []).map(r => `${r.emailAddress?.name || ''} <${r.emailAddress?.address || ''}>`).join(', ');
  const rawBody = m.body?.content || m.bodyPreview || '';
  const body = m.body?.contentType === 'html'
    ? rawBody.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 8000)
    : rawBody.slice(0, 8000);
  return [
    `# ${m.subject || '(no subject)'}`,
    `From: ${from}`,
    `To: ${to}`,
    `Date: ${m.receivedDateTime || m.sentDateTime || ''}`,
    `Query: ${queryName}`,
    '',
    body,
  ].join('\n');
}

async function voyageCall(inputs) {
  const apiKey = process.env.VOYAGEAI_API_KEY || process.env.VOYAGE_API_KEY;
  if (!apiKey) throw new Error('VOYAGEAI_API_KEY missing');
  const res = await fetch('https://api.voyageai.com/v1/embeddings', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: EMBED_MODEL, input: inputs, input_type: 'document' }),
  });
  if (!res.ok) throw new Error(`Voyage ${res.status}: ${await res.text()}`);
  return await res.json();
}

async function main() {
  if (!existsSync(CONFIG_PATH)) {
    console.log(`[outlook] no config at ${CONFIG_PATH} — nothing to ingest.`);
    return;
  }
  const cfg = JSON.parse(readFileSync(CONFIG_PATH, 'utf8'));
  const mailbox = cfg.mailbox || process.env.OUTLOOK_MAILBOX;
  if (!mailbox) { console.log('[outlook] no mailbox configured — skipping.'); return; }
  if (!Array.isArray(cfg.queries) || !cfg.queries.length) {
    console.log('[outlook] no queries configured — skipping.');
    return;
  }

  const accessToken = await getGraphToken();
  if (!accessToken) {
    console.log('[outlook] Microsoft Graph creds missing (AZURE_TENANT_ID/CLIENT_ID/CLIENT_SECRET) — skipping.');
    return;
  }

  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 4,
  });

  try {
    const existing = new Map();
    if (!FULL) {
      const r = await pool.query(
        `SELECT file_path, content_hash FROM bfcs.rag_chunks WHERE source = 'outlook'`
      );
      for (const e of r.rows) existing.set(e.file_path, e.content_hash);
      console.log(`[outlook] ${existing.size} existing rag rows`);
    }

    const toEmbed = [];
    const currentPaths = new Set();
    const maxPer = cfg.max_per_query || 200;

    for (const q of cfg.queries) {
      console.log(`[outlook] query '${q.name}'...`);
      const msgs = await listMessages(accessToken, mailbox, q, q.top || maxPer);
      console.log(`[outlook]   ${msgs.length} messages`);
      for (const msg of msgs) {
        const filePath = `outlook/${q.name}/${msg.id}`;
        currentPaths.add(filePath);
        const content = formatMessage(msg, q.name);
        const hash = sha256(content);
        if (!FULL && existing.get(filePath) === hash) continue;
        toEmbed.push({
          filePath,
          content,
          hash,
          meta: {
            query: q.name,
            conversation_id: msg.conversationId,
            from: msg.from?.emailAddress?.address,
            date: msg.receivedDateTime || msg.sentDateTime,
          },
        });
      }
    }
    console.log(`[outlook] ${toEmbed.length} messages need embedding`);

    if (DRY) { console.log('[outlook] --dry: stopping'); return; }
    if (!toEmbed.length) { console.log('[outlook] nothing to do'); return; }

    let totalTokens = 0;
    let upserted = 0;
    for (let i = 0; i < toEmbed.length; i += BATCH_SIZE) {
      const batch = toEmbed.slice(i, i + BATCH_SIZE);
      const json = await voyageCall(batch.map((b) => sanitize(b.content)));
      totalTokens += json.usage?.total_tokens ?? 0;

      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        for (let j = 0; j < batch.length; j++) {
          const b = batch[j];
          const vec = toPgVector(json.data[j].embedding);
          await client.query(
            `INSERT INTO bfcs.rag_chunks
               (source, file_path, chunk_index, content, content_hash, embedding, metadata, updated_at)
             VALUES ('outlook', $1, 0, $2, $3, $4::vector, $5::jsonb, now())
             ON CONFLICT (file_path, chunk_index) DO UPDATE SET
               source='outlook', content=EXCLUDED.content, content_hash=EXCLUDED.content_hash,
               embedding=EXCLUDED.embedding, metadata=EXCLUDED.metadata, updated_at=now()`,
            [b.filePath, b.content, b.hash, vec, JSON.stringify(b.meta)]
          );
          upserted++;
        }
        await client.query('COMMIT');
      } catch (e) { await client.query('ROLLBACK'); throw e; }
      finally { client.release(); }
      console.log(`[outlook] embedded ${Math.min(i + BATCH_SIZE, toEmbed.length)}/${toEmbed.length}`);
    }

    const costUsd = (totalTokens / 1_000_000) * 0.06;
    console.log(`[outlook] done. upserted=${upserted} tokens=${totalTokens} cost≈$${costUsd.toFixed(4)}`);
  } finally {
    await pool.end();
  }
}

main().catch((err) => { console.error('[outlook] fatal:', err.message); process.exit(1); });
