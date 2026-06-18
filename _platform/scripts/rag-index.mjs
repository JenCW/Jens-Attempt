#!/usr/bin/env node
// RAG indexer — walks every .md file in the repo, chunks it, embeds via
// OpenAI text-embedding-3-small (can swap to Voyage), upserts into
// bfcs.rag_chunks on Neon. Incremental by sha256(content_hash).
//
// Usage:
//   node _platform/scripts/rag-index.mjs          # incremental index
//   node _platform/scripts/rag-index.mjs --full   # force re-embed all
//   node _platform/scripts/rag-index.mjs --dry    # walk + chunk, no API

import { readFileSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { join, relative, resolve, dirname } from 'node:path';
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
const BATCH_SIZE = 64;
const CHUNK_CHARS = 2000;
const CHUNK_OVERLAP = 200;

const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', 'dist', 'build', 'out',
  '.netlify', '.superpowers', 'coverage', 'worktrees',
  '_archive', // archive is dead code — never index, never surface to agents
]);
// Note: the repo root IS an Obsidian vault (.obsidian/ at root). The vault's
// markdown notes are the repo's markdown files — they've always been indexed.
// .obsidian/ contains JSON config only, so excluding it was historical from
// early planning and is no longer useful. Unskipping is a no-op for current
// indexing (no .md files live there) but stops misrepresenting state.

async function walk(dir, acc = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    if (e.isSymbolicLink()) continue;
    if (SKIP_DIRS.has(e.name)) continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) {
      await walk(full, acc);
    } else if (e.isFile() && e.name.toLowerCase().endsWith('.md')) {
      acc.push(full);
    }
  }
  return acc;
}

// Extract Obsidian-style tags: #tag, #path/nested, ignoring heading hashes
// (## Title never matches because we require [a-zA-Z] after the single #).
// Matches at start-of-string or after whitespace so `##` and `word#notatag` don't
// produce false positives. Also filters out CSS hex-color matches (#A2E4EB,
// #f4d03f, #fff, #ffffffff) which are common in branded+flow's color docs and
// aren't real Obsidian tags.
const TAG_RE = /(?:^|\s)#([a-zA-Z][\w\-/]*)/g;
const CSS_HEX_RE = /^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$|^[0-9a-fA-F]{8}$/;
function extractTags(text) {
  const out = new Set();
  for (const m of text.matchAll(TAG_RE)) {
    const tag = m[1];
    if (CSS_HEX_RE.test(tag)) continue;
    out.add(tag);
  }
  return [...out];
}

// Chunk markdown while tracking the heading path (h1/h2/h3) the chunk begins
// under. Returns parallel arrays: chunks[i] is the text, metas[i] is
// { headings: { h1, h2, h3 }, tags: [...] }. Heading state is captured at the
// START of a chunk (the section the chunk opens in) because that best
// represents what the chunk is about when a chunk spans multiple sections.
function chunkMarkdown(text) {
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const chunks = [];
  const metas = [];
  let buf = '';
  let h = { h1: null, h2: null, h3: null };
  let chunkStartH = { ...h };

  const updateHeadings = (paragraph) => {
    const lines = paragraph.split('\n');
    for (const line of lines) {
      const m1 = line.match(/^# (.+?)\s*$/);
      if (m1) { h = { h1: m1[1], h2: null, h3: null }; continue; }
      const m2 = line.match(/^## (.+?)\s*$/);
      if (m2) { h = { ...h, h2: m2[1], h3: null }; continue; }
      const m3 = line.match(/^### (.+?)\s*$/);
      if (m3) { h = { ...h, h3: m3[1] }; continue; }
    }
  };

  const flush = () => {
    if (!buf.trim()) return;
    chunks.push(buf);
    metas.push({ headings: { ...chunkStartH }, tags: extractTags(buf) });
  };

  for (const p of paragraphs) {
    if (!buf) chunkStartH = { ...h }; // first paragraph of a new chunk — snapshot current state
    updateHeadings(p);
    if (buf.length + p.length + 2 > CHUNK_CHARS && buf.length > 0) {
      flush();
      buf = buf.slice(Math.max(0, buf.length - CHUNK_OVERLAP)) + '\n\n' + p;
      chunkStartH = { ...h };
    } else {
      buf = buf ? buf + '\n\n' + p : p;
    }
  }
  flush();

  if (!chunks.length) {
    // Fallback for files with no paragraph breaks — no heading context available.
    for (let i = 0; i < text.length; i += CHUNK_CHARS - CHUNK_OVERLAP) {
      const slice = text.slice(i, i + CHUNK_CHARS);
      chunks.push(slice);
      metas.push({ headings: { h1: null, h2: null, h3: null }, tags: extractTags(slice) });
    }
  }
  return { chunks, metas };
}

function sha256(s) { return createHash('sha256').update(s).digest('hex'); }

function inferSource(relPath) {
  const top = relPath.split('/')[0];
  if (top === 'foundation') return 'foundation';
  if (top === 'docs') return 'docs';
  if (top === '.claude') return 'claude-config';
  if (top === 'business-os') return 'business-os';
  if (top === 'clients' || top === 'client-delivery-factory') return 'client';
  return 'markdown';
}

function sanitizeForEmbed(s) {
  // Drop null bytes + control chars (keep \n, \r, \t). Normalize to NFC.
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
  if (!res.ok) {
    const err = new Error(`Voyage ${res.status}: ${await res.text()}`);
    err.status = res.status;
    throw err;
  }
  return await res.json();
}

async function embedBatch(inputs) {
  const clean = inputs.map(sanitizeForEmbed);
  try {
    const json = await voyageCall(clean);
    return {
      vectors: json.data.map((d) => d.embedding),
      tokens: json.usage?.total_tokens ?? 0,
      skipped: new Set(),
    };
  } catch (err) {
    if (err.status !== 400) throw err;
    // Fall back: embed one at a time, skip the bad one(s).
    console.warn('[rag] batch rejected; retrying one-by-one');
    const vectors = [];
    const skipped = new Set();
    let tokens = 0;
    for (let i = 0; i < clean.length; i++) {
      try {
        const j = await voyageCall([clean[i]]);
        vectors.push(j.data[0].embedding);
        tokens += j.usage?.total_tokens ?? 0;
      } catch (e2) {
        console.warn(`[rag] skipping chunk (voyage rejected): ${e2.message.slice(0, 200)}`);
        vectors.push(null);
        skipped.add(i);
      }
    }
    return { vectors, tokens, skipped };
  }
}

const toPgVector = (arr) => '[' + arr.join(',') + ']';

async function upsertBatch(client, batch, vectors, skipped) {
  // One INSERT for the whole batch via unnest of parallel arrays.
  const kept = batch
    .map((b, i) => ({ b, v: vectors[i], i }))
    .filter((x) => !skipped.has(x.i) && x.v);
  if (!kept.length) return 0;
  const sources = kept.map((x) => x.b.src);
  const paths = kept.map((x) => x.b.rel);
  const indices = kept.map((x) => x.b.idx);
  const contents = kept.map((x) => x.b.content);
  const hashes = kept.map((x) => x.b.hash);
  const embeddings = kept.map((x) => toPgVector(x.v));
  const metadatas = kept.map((x) => JSON.stringify(x.b.meta || {}));
  await client.query(
    `INSERT INTO bfcs.rag_chunks
       (source, file_path, chunk_index, content, content_hash, embedding, metadata, updated_at)
     SELECT s, p, i, c, h, e::vector, m::jsonb, now()
     FROM unnest($1::text[], $2::text[], $3::int[], $4::text[], $5::text[], $6::text[], $7::text[])
       AS t(s, p, i, c, h, e, m)
     ON CONFLICT (file_path, chunk_index) DO UPDATE SET
       source       = EXCLUDED.source,
       content      = EXCLUDED.content,
       content_hash = EXCLUDED.content_hash,
       embedding    = EXCLUDED.embedding,
       metadata     = EXCLUDED.metadata,
       updated_at   = now()`,
    [sources, paths, indices, contents, hashes, embeddings, metadatas]
  );
  return kept.length;
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL missing (expected in repo .env)');
  if (!DRY && !(process.env.VOYAGEAI_API_KEY || process.env.VOYAGE_API_KEY)) {
    throw new Error('VOYAGEAI_API_KEY missing');
  }

  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 4,
  });

  try {
    console.log('[rag] walking repo...');
    const files = await walk(REPO_ROOT);
    console.log(`[rag] found ${files.length} markdown files`);

    const existing = new Map();
    if (!FULL) {
      const { rows } = await pool.query(
        'SELECT file_path, chunk_index, content_hash FROM bfcs.rag_chunks'
      );
      for (const r of rows) existing.set(`${r.file_path}::${r.chunk_index}`, r.content_hash);
      console.log(`[rag] ${existing.size} existing chunks`);
    }

    const toEmbed = [];
    const currentKeys = new Set();
    const currentPaths = new Set();
    const chunkCountByPath = new Map();
    let fileCount = 0;

    for (const abs of files) {
      const rel = relative(REPO_ROOT, abs);
      const src = inferSource(rel);
      let text;
      try { text = readFileSync(abs, 'utf8'); }
      catch { console.warn(`[rag] skip unreadable: ${rel}`); continue; }
      if (!text.trim()) continue;
      const { chunks, metas } = chunkMarkdown(text);
      currentPaths.add(rel);
      chunkCountByPath.set(rel, chunks.length);
      for (let i = 0; i < chunks.length; i++) {
        const content = chunks[i];
        const meta = metas[i];
        const hash = sha256(content);
        const key = `${rel}::${i}`;
        currentKeys.add(key);
        if (!FULL && existing.get(key) === hash) continue;
        toEmbed.push({ rel, src, idx: i, content, hash, meta });
      }
      fileCount++;
    }

    console.log(`[rag] ${fileCount} files, ${toEmbed.length} chunks need embedding`);

    if (DRY) { console.log('[rag] --dry: stopping before embed'); return; }

    let totalTokens = 0;
    let upserted = 0;
    let skippedCount = 0;
    for (let i = 0; i < toEmbed.length; i += BATCH_SIZE) {
      const batch = toEmbed.slice(i, i + BATCH_SIZE);
      const { vectors, tokens, skipped } = await embedBatch(batch.map((b) => b.content));
      totalTokens += tokens;
      skippedCount += skipped.size;
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const n = await upsertBatch(client, batch, vectors, skipped);
        await client.query('COMMIT');
        upserted += n;
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
      console.log(`[rag] embedded ${Math.min(i + BATCH_SIZE, toEmbed.length)}/${toEmbed.length}`);
    }

    // GC: drop rows whose file no longer exists, plus shrunken-file tails.
    const deletedGone = await pool.query(
      'DELETE FROM bfcs.rag_chunks WHERE NOT file_path = ANY($1::text[])',
      [[...currentPaths]]
    );
    let trimmed = 0;
    for (const [path, count] of chunkCountByPath) {
      const r = await pool.query(
        'DELETE FROM bfcs.rag_chunks WHERE file_path = $1 AND chunk_index >= $2',
        [path, count]
      );
      trimmed += r.rowCount;
    }

    const costUsd = (totalTokens / 1_000_000) * 0.06; // voyage-3 pricing
    console.log(
      `[rag] done. files=${fileCount} upserted=${upserted} skipped=${skippedCount} ` +
      `deleted=${deletedGone.rowCount} trimmed=${trimmed} ` +
      `tokens=${totalTokens} cost≈$${costUsd.toFixed(4)}`
    );
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('[rag] fatal:', err.message);
  process.exit(1);
});
