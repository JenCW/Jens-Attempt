#!/usr/bin/env node
// rag-ingest-sessions — embed BF-Signal session wraps (completed work summaries)
// into bfcs.rag_chunks with source='sessions' so agents can search past work.
//
// Runs incrementally: hashes each session's content and skips if unchanged.
// Safe to re-run anytime; also safe to wire into the rag-reindex workflow.
//
// Usage:
//   node _platform/scripts/rag-ingest-sessions.mjs
//   node _platform/scripts/rag-ingest-sessions.mjs --dry
//   node _platform/scripts/rag-ingest-sessions.mjs --full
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
const EMBED_MODEL = 'voyage-3';
const BATCH_SIZE = 32;

function sha256(s) { return createHash('sha256').update(s).digest('hex'); }
const toPgVector = (arr) => '[' + arr.join(',') + ']';

function sanitize(s) {
  return s.normalize('NFC').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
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

function sessionToText(row) {
  const completed = Array.isArray(row.completed) ? row.completed : [];
  const lessons = Array.isArray(row.lessons) ? row.lessons : [];
  const next = row.next_session || '(no next_session)';
  const parts = [];
  parts.push(`# Session wrap ${row.id}`);
  parts.push(`Created: ${row.created_at.toISOString()}`);
  if (completed.length) {
    parts.push(`## Completed`);
    for (const c of completed) parts.push(`- ${c}`);
  }
  if (lessons.length) {
    parts.push(`## Lessons`);
    for (const l of lessons) parts.push(`- ${l}`);
  }
  parts.push(`## Next session`);
  parts.push(next);
  if (row.contract) {
    parts.push(`## Contract`);
    parts.push(JSON.stringify(row.contract, null, 2));
  }
  return parts.join('\n\n');
}

async function main() {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 4,
  });

  try {
    const { rows } = await pool.query(
      `SELECT id, completed, next_session, lessons, contract, created_at
       FROM bfcs.session_wraps
       ORDER BY created_at DESC`
    );
    console.log(`[sessions] ${rows.length} session wraps found`);

    // What already exists in rag_chunks for source='sessions'
    const existing = new Map();
    if (!FULL) {
      const r = await pool.query(
        `SELECT file_path, chunk_index, content_hash FROM bfcs.rag_chunks WHERE source = 'sessions'`
      );
      for (const e of r.rows) existing.set(`${e.file_path}::${e.chunk_index}`, e.content_hash);
      console.log(`[sessions] ${existing.size} existing rag rows`);
    }

    const toEmbed = [];
    const currentPaths = new Set();
    for (const row of rows) {
      const filePath = `sessions/${row.id}`;
      currentPaths.add(filePath);
      const content = sessionToText(row);
      const hash = sha256(content);
      const key = `${filePath}::0`;
      if (!FULL && existing.get(key) === hash) continue;
      toEmbed.push({
        filePath,
        content,
        hash,
        meta: {
          session_id: row.id,
          created_at: row.created_at.toISOString(),
          next_session: row.next_session,
        },
      });
    }
    console.log(`[sessions] ${toEmbed.length} wraps need embedding`);

    if (DRY) { console.log('[sessions] --dry: stopping'); return; }
    if (!toEmbed.length) {
      console.log('[sessions] nothing to do');
      return;
    }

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
             VALUES ('sessions', $1, 0, $2, $3, $4::vector, $5::jsonb, now())
             ON CONFLICT (file_path, chunk_index) DO UPDATE SET
               source = 'sessions',
               content = EXCLUDED.content,
               content_hash = EXCLUDED.content_hash,
               embedding = EXCLUDED.embedding,
               metadata = EXCLUDED.metadata,
               updated_at = now()`,
            [b.filePath, b.content, b.hash, vec, JSON.stringify(b.meta)]
          );
          upserted++;
        }
        await client.query('COMMIT');
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      } finally {
        client.release();
      }
      console.log(`[sessions] embedded ${Math.min(i + BATCH_SIZE, toEmbed.length)}/${toEmbed.length}`);
    }

    // GC rows whose session no longer exists
    const deleted = await pool.query(
      `DELETE FROM bfcs.rag_chunks WHERE source='sessions' AND NOT file_path = ANY($1::text[])`,
      [[...currentPaths]]
    );
    const costUsd = (totalTokens / 1_000_000) * 0.06;
    console.log(
      `[sessions] done. upserted=${upserted} deleted=${deleted.rowCount} tokens=${totalTokens} cost≈$${costUsd.toFixed(4)}`
    );
  } finally {
    await pool.end();
  }
}

main().catch((err) => { console.error('[sessions] fatal:', err.message); process.exit(1); });
