#!/usr/bin/env node
// rag-ingest-airtable — pull selected Airtable records into bfcs.rag_chunks
// with source='airtable'. Schema-agnostic: you choose what to index via a
// JSON config so this doesn't fail whenever the base schema changes.
//
// Config: foundation/schemas/airtable/rag-ingest.json
//
// [
//   {
//     "base_id": "appYXzdeB0MUlwqFN",
//     "table_name": "Clients",
//     "title_field": "Name",
//     "content_fields": ["Notes", "Status", "Package"]
//   }
// ]
//
// Env: AIRTABLE_API_KEY, DATABASE_URL, VOYAGEAI_API_KEY. If config missing
// or empty, the script exits cleanly (no-op), so it's safe in the reindex
// workflow even before you've configured it.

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
const CONFIG_PATH = resolve(REPO_ROOT, 'foundation/schemas/airtable/rag-ingest.json');
const EMBED_MODEL = 'voyage-3';
const BATCH_SIZE = 32;

function sha256(s) { return createHash('sha256').update(s).digest('hex'); }
const toPgVector = (arr) => '[' + arr.join(',') + ']';
function sanitize(s) { return s.normalize('NFC').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ''); }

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

async function fetchAllRecords(baseId, tableName) {
  const apiKey = process.env.AIRTABLE_API_KEY || process.env.AIRTABLE_PAT;
  if (!apiKey) throw new Error('AIRTABLE_API_KEY missing');
  const url = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableName)}`;
  const all = [];
  let offset;
  do {
    const u = offset ? `${url}?offset=${offset}` : url;
    const res = await fetch(u, { headers: { Authorization: `Bearer ${apiKey}` } });
    if (!res.ok) throw new Error(`Airtable ${res.status}: ${await res.text()}`);
    const json = await res.json();
    for (const r of json.records) all.push(r);
    offset = json.offset;
  } while (offset);
  return all;
}

function formatRecord(record, cfg) {
  const fields = record.fields || {};
  const title = fields[cfg.title_field] || record.id;
  const lines = [`# ${cfg.table_name}: ${title}`];
  lines.push(`Record ID: ${record.id}`);
  for (const field of cfg.content_fields || []) {
    const v = fields[field];
    if (v == null || v === '') continue;
    if (Array.isArray(v)) {
      lines.push(`\n## ${field}\n${v.map(x => typeof x === 'object' ? JSON.stringify(x) : x).join(', ')}`);
    } else if (typeof v === 'object') {
      lines.push(`\n## ${field}\n${JSON.stringify(v, null, 2)}`);
    } else {
      lines.push(`\n## ${field}\n${v}`);
    }
  }
  return lines.join('\n');
}

async function main() {
  if (!existsSync(CONFIG_PATH)) {
    console.log(`[airtable] no config at ${CONFIG_PATH} — nothing to ingest. Create the file to start indexing Airtable tables.`);
    return;
  }
  const configs = JSON.parse(readFileSync(CONFIG_PATH, 'utf8'));
  if (!Array.isArray(configs) || !configs.length) {
    console.log('[airtable] config is empty — nothing to ingest.');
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
        `SELECT file_path, content_hash FROM bfcs.rag_chunks WHERE source = 'airtable'`
      );
      for (const e of r.rows) existing.set(e.file_path, e.content_hash);
      console.log(`[airtable] ${existing.size} existing rag rows`);
    }

    const toEmbed = [];
    const currentPaths = new Set();

    for (const cfg of configs) {
      console.log(`[airtable] fetching ${cfg.base_id}/${cfg.table_name}...`);
      const records = await fetchAllRecords(cfg.base_id, cfg.table_name);
      console.log(`[airtable]   ${records.length} records`);
      for (const rec of records) {
        const filePath = `airtable/${cfg.base_id}/${cfg.table_name}/${rec.id}`;
        currentPaths.add(filePath);
        const content = formatRecord(rec, cfg);
        const hash = sha256(content);
        if (!FULL && existing.get(filePath) === hash) continue;
        toEmbed.push({
          filePath,
          content,
          hash,
          meta: { base_id: cfg.base_id, table: cfg.table_name, record_id: rec.id },
        });
      }
    }
    console.log(`[airtable] ${toEmbed.length} records need embedding`);

    if (DRY) { console.log('[airtable] --dry: stopping'); return; }
    if (!toEmbed.length) { console.log('[airtable] nothing to do'); return; }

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
             VALUES ('airtable', $1, 0, $2, $3, $4::vector, $5::jsonb, now())
             ON CONFLICT (file_path, chunk_index) DO UPDATE SET
               source='airtable', content=EXCLUDED.content, content_hash=EXCLUDED.content_hash,
               embedding=EXCLUDED.embedding, metadata=EXCLUDED.metadata, updated_at=now()`,
            [b.filePath, b.content, b.hash, vec, JSON.stringify(b.meta)]
          );
          upserted++;
        }
        await client.query('COMMIT');
      } catch (e) { await client.query('ROLLBACK'); throw e; }
      finally { client.release(); }
      console.log(`[airtable] embedded ${Math.min(i + BATCH_SIZE, toEmbed.length)}/${toEmbed.length}`);
    }

    const deleted = await pool.query(
      `DELETE FROM bfcs.rag_chunks WHERE source='airtable' AND NOT file_path = ANY($1::text[])`,
      [[...currentPaths]]
    );
    const costUsd = (totalTokens / 1_000_000) * 0.06;
    console.log(
      `[airtable] done. upserted=${upserted} deleted=${deleted.rowCount} tokens=${totalTokens} cost≈$${costUsd.toFixed(4)}`
    );
  } finally {
    await pool.end();
  }
}

main().catch((err) => { console.error('[airtable] fatal:', err.message); process.exit(1); });
