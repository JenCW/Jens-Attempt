// Metadata-only sweep: re-compute chunk metadata from current files, UPDATE
// bfcs.rag_chunks.metadata without re-embedding. Uses the same chunker as
// rag-index.mjs so heading-path + tags match. Run after tweaking the chunker
// or tag filter when you don't want to pay for re-embedding.
import { readFileSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { config as dotenvConfig } from 'dotenv';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '../..');
dotenvConfig({ path: resolve(REPO_ROOT, '.env') });

const CHUNK_CHARS = 2000;
const CHUNK_OVERLAP = 200;
const SKIP_DIRS = new Set([
  'node_modules', '.git', '.next', 'dist', 'build', 'out',
  '.netlify', '.superpowers', 'coverage', 'worktrees', '_archive',
]);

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
    if (!buf) chunkStartH = { ...h };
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
    for (let i = 0; i < text.length; i += CHUNK_CHARS - CHUNK_OVERLAP) {
      const slice = text.slice(i, i + CHUNK_CHARS);
      chunks.push(slice);
      metas.push({ headings: { h1: null, h2: null, h3: null }, tags: extractTags(slice) });
    }
  }
  return { chunks, metas };
}

async function walk(dir, acc = []) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    if (e.isSymbolicLink()) continue;
    if (SKIP_DIRS.has(e.name)) continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) await walk(full, acc);
    else if (e.isFile() && e.name.toLowerCase().endsWith('.md')) acc.push(full);
  }
  return acc;
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 4,
});

try {
  const files = await walk(REPO_ROOT);
  console.log(`[sweep] ${files.length} files`);
  let updated = 0;
  for (const abs of files) {
    const rel = relative(REPO_ROOT, abs);
    let text;
    try { text = readFileSync(abs, 'utf8'); } catch { continue; }
    if (!text.trim()) continue;
    const { metas } = chunkMarkdown(text);
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (let i = 0; i < metas.length; i++) {
        const r = await client.query(
          'UPDATE bfcs.rag_chunks SET metadata = $1::jsonb, updated_at = now() WHERE file_path = $2 AND chunk_index = $3',
          [JSON.stringify(metas[i]), rel, i]
        );
        updated += r.rowCount;
      }
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }
  console.log(`[sweep] updated ${updated} chunk metadata rows`);
} finally {
  await pool.end();
}
