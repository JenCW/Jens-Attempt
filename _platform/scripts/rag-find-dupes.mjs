#!/usr/bin/env node
// rag-find-dupes — finds near-duplicate and overlapping markdown files using
// the populated bfcs.rag_chunks table. Writes docs/markdown-cleanup-report.md.
//
// Usage:
//   node _platform/scripts/rag-find-dupes.mjs
//   node _platform/scripts/rag-find-dupes.mjs --threshold=0.90

import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname, dirname as pathDirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { config as dotenvConfig } from 'dotenv';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '../..');
dotenvConfig({ path: resolve(REPO_ROOT, '.env') });

const NEAR_DUP = 0.92; // chunk-level cosine similarity for near-duplicates
const OVERLAP = 0.80;  // chunk-level threshold for "overlapping" (may conflict)
const TOP_K = 5;        // neighbors to consider per chunk

const thresholdArg = process.argv.find((a) => a.startsWith('--threshold='));
const nearDup = thresholdArg ? Number(thresholdArg.split('=')[1]) : NEAR_DUP;

function fmtPct(n) { return (n * 100).toFixed(1) + '%'; }

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL missing');

  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 4,
  });

  try {
    const stats = await pool.query(
      `SELECT count(*)::int AS chunks, count(DISTINCT file_path)::int AS files
       FROM bfcs.rag_chunks`
    );
    const totalChunks = stats.rows[0].chunks;
    const totalFiles = stats.rows[0].files;
    console.log(`[dupes] ${totalFiles} files, ${totalChunks} chunks`);

    // For every chunk, find top-K nearest neighbors that are in a DIFFERENT
    // file. This gives us candidate near-duplicate + overlap pairs without
    // the O(n²) full cross join.
    console.log('[dupes] finding near-neighbors (this may take ~30s)...');
    const { rows: pairs } = await pool.query(
      `
      WITH neighbors AS (
        SELECT
          a.id              AS a_id,
          a.file_path       AS a_path,
          a.chunk_index     AS a_idx,
          nb.file_path      AS b_path,
          nb.chunk_index    AS b_idx,
          1 - (a.embedding <=> nb.embedding) AS sim
        FROM bfcs.rag_chunks a
        CROSS JOIN LATERAL (
          SELECT id, file_path, chunk_index, embedding
          FROM bfcs.rag_chunks b
          WHERE b.file_path <> a.file_path
          ORDER BY b.embedding <=> a.embedding
          LIMIT $1
        ) nb
      )
      SELECT a_path, a_idx, b_path, b_idx, sim
      FROM neighbors
      WHERE sim >= $2
      ORDER BY sim DESC
      `,
      [TOP_K, OVERLAP]
    );
    console.log(`[dupes] ${pairs.length} candidate chunk pairs above ${OVERLAP}`);

    // Aggregate at file-pair level. Order the pair so (A,B) and (B,A) merge.
    const filePairs = new Map();
    for (const p of pairs) {
      const [x, y] = p.a_path < p.b_path ? [p.a_path, p.b_path] : [p.b_path, p.a_path];
      const key = `${x}||${y}`;
      if (!filePairs.has(key)) {
        filePairs.set(key, { a: x, b: y, sims: [], pairs: 0 });
      }
      const rec = filePairs.get(key);
      rec.sims.push(p.sim);
      rec.pairs++;
    }

    const fileResults = [...filePairs.values()].map((r) => {
      const avg = r.sims.reduce((a, b) => a + b, 0) / r.sims.length;
      const max = Math.max(...r.sims);
      return { ...r, avg, max };
    });

    const nearDups = fileResults
      .filter((r) => r.max >= nearDup)
      .sort((a, b) => b.avg - a.avg);
    const overlaps = fileResults
      .filter((r) => r.max < nearDup && r.avg >= OVERLAP)
      .sort((a, b) => b.avg - a.avg);

    // Chunk counts per file for context.
    const { rows: fileChunks } = await pool.query(
      `SELECT file_path, count(*)::int AS n FROM bfcs.rag_chunks GROUP BY file_path`
    );
    const chunkCount = new Map(fileChunks.map((r) => [r.file_path, r.n]));

    // Render report
    const ts = new Date().toISOString();
    const lines = [];
    lines.push('# Markdown Cleanup Report');
    lines.push('');
    lines.push(`Generated: ${ts}`);
    lines.push(`Source: \`bfcs.rag_chunks\` on Neon (voyage-3 embeddings)`);
    lines.push('');
    lines.push('## Summary');
    lines.push('');
    lines.push(`- Files indexed: **${totalFiles}**`);
    lines.push(`- Chunks indexed: **${totalChunks}**`);
    lines.push(`- Near-duplicate file pairs (max sim ≥ ${fmtPct(nearDup)}): **${nearDups.length}**`);
    lines.push(`- Overlapping file pairs (avg sim ≥ ${fmtPct(OVERLAP)}): **${overlaps.length}**`);
    lines.push('');
    lines.push('Near-duplicates are very likely the same content in two places — pick one to keep, delete the other.');
    lines.push('Overlaps share substantial content — review for contradictions or merge opportunities.');
    lines.push('');

    lines.push(`## Near-duplicates (max similarity ≥ ${fmtPct(nearDup)})`);
    lines.push('');
    if (!nearDups.length) {
      lines.push('_None found._');
    } else {
      lines.push('| # | File A | File B | Matching chunks | Avg sim | Max sim |');
      lines.push('|---|---|---|---|---|---|');
      nearDups.forEach((r, i) => {
        const aChunks = chunkCount.get(r.a) ?? '?';
        const bChunks = chunkCount.get(r.b) ?? '?';
        lines.push(
          `| ${i + 1} | \`${r.a}\` (${aChunks}) | \`${r.b}\` (${bChunks}) | ${r.pairs} | ${fmtPct(r.avg)} | ${fmtPct(r.max)} |`
        );
      });
    }
    lines.push('');

    lines.push(`## Overlapping files (${fmtPct(OVERLAP)} ≤ sim < ${fmtPct(nearDup)})`);
    lines.push('');
    if (!overlaps.length) {
      lines.push('_None found._');
    } else {
      lines.push('| # | File A | File B | Matching chunks | Avg sim |');
      lines.push('|---|---|---|---|---|');
      overlaps.slice(0, 200).forEach((r, i) => {
        lines.push(
          `| ${i + 1} | \`${r.a}\` | \`${r.b}\` | ${r.pairs} | ${fmtPct(r.avg)} |`
        );
      });
      if (overlaps.length > 200) {
        lines.push('');
        lines.push(`_...and ${overlaps.length - 200} more overlap pairs (truncated)._`);
      }
    }
    lines.push('');

    // Folder-pair aggregation — when many files in two folders match, the
    // folders themselves are duplicate-adjacent. Cluster file-pairs by
    // (dirname A, dirname B) and show folders with 3+ file matches.
    const folderPairs = new Map();
    for (const r of fileResults) {
      const dirA = pathDirname(r.a);
      const dirB = pathDirname(r.b);
      if (dirA === dirB) continue; // same folder — not a cross-folder signal
      const [x, y] = dirA < dirB ? [dirA, dirB] : [dirB, dirA];
      const key = `${x}||${y}`;
      if (!folderPairs.has(key)) {
        folderPairs.set(key, { a: x, b: y, fileMatches: 0, sims: [] });
      }
      const rec = folderPairs.get(key);
      rec.fileMatches++;
      rec.sims.push(r.avg);
    }
    const folderResults = [...folderPairs.values()]
      .map((r) => ({
        ...r,
        avgSim: r.sims.reduce((a, b) => a + b, 0) / r.sims.length,
      }))
      .filter((r) => r.fileMatches >= 3)
      .sort((a, b) => b.fileMatches - a.fileMatches || b.avgSim - a.avgSim);

    lines.push('## Folder-pair duplication (3+ overlapping files between two folders)');
    lines.push('');
    lines.push(
      'When two folders share many duplicate/overlapping files, the folders themselves are likely duplicates — consider collapsing one into the other.'
    );
    lines.push('');
    if (!folderResults.length) {
      lines.push('_No folder pairs with 3+ shared file matches._');
    } else {
      lines.push('| # | Folder A | Folder B | Shared files | Avg sim |');
      lines.push('|---|---|---|---|---|');
      folderResults.slice(0, 60).forEach((r, i) => {
        lines.push(
          `| ${i + 1} | \`${r.a || '(root)'}/\` | \`${r.b || '(root)'}/\` | ${r.fileMatches} | ${fmtPct(r.avgSim)} |`
        );
      });
      if (folderResults.length > 60) {
        lines.push('');
        lines.push(`_...and ${folderResults.length - 60} more folder pairs._`);
      }
    }
    lines.push('');

    lines.push('## Top 30 chunk-level near-duplicates');
    lines.push('');
    lines.push('Raw chunk pairs, highest similarity first. Useful for spot-checking before deleting files.');
    lines.push('');
    lines.push('| Sim | File A | Chunk | File B | Chunk |');
    lines.push('|---|---|---|---|---|');
    pairs.slice(0, 30).forEach((p) => {
      lines.push(
        `| ${fmtPct(p.sim)} | \`${p.a_path}\` | ${p.a_idx} | \`${p.b_path}\` | ${p.b_idx} |`
      );
    });
    lines.push('');
    lines.push('---');
    lines.push(`Regenerate: \`node _platform/scripts/rag-find-dupes.mjs\``);

    const out = resolve(REPO_ROOT, 'docs/markdown-cleanup-report.md');
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, lines.join('\n'), 'utf8');
    console.log(`[dupes] wrote ${out}`);
    console.log(
      `[dupes] near-dup file pairs: ${nearDups.length} | overlap file pairs: ${overlaps.length}`
    );
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('[dupes] fatal:', err.message);
  process.exit(1);
});
