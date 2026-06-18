#!/usr/bin/env node
// rag-find-conflicts — for each "overlapping" file pair in the cleanup report,
// ask Claude Sonnet: same / conflicting / complementary / unrelated.
// Writes a Conflicts section into docs/markdown-cleanup-report.md.
//
// Usage:
//   node _platform/scripts/rag-find-conflicts.mjs
//   node _platform/scripts/rag-find-conflicts.mjs --limit=20   (spot check)
//   node _platform/scripts/rag-find-conflicts.mjs --model=claude-opus-4-7

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { config as dotenvConfig } from 'dotenv';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '../..');
dotenvConfig({ path: resolve(REPO_ROOT, '.env') });

const OVERLAP_LOW = 0.80;
const OVERLAP_HIGH = 0.92;
const MODEL = (process.argv.find((a) => a.startsWith('--model=')) || '').split('=')[1] || 'claude-sonnet-4-6';
const LIMIT_ARG = (process.argv.find((a) => a.startsWith('--limit=')) || '').split('=')[1];
const LIMIT = LIMIT_ARG ? Number(LIMIT_ARG) : null;
const CONCURRENCY = 6;

function toPgVector(arr) { return '[' + arr.join(',') + ']'; }

async function classify(chunkA, chunkB) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY missing');

  const system = `You compare two excerpts from different internal docs and classify their relationship.

Return ONLY a JSON object with these fields:
{
  "verdict": "same" | "conflict" | "complementary" | "unrelated",
  "reason": "<one sentence>"
}

Definitions:
- "same": They state essentially the same facts/rules. Redundant.
- "conflict": They address the same topic but state DIFFERENT facts, rules, numbers, or contradictory instructions. One of them is wrong or out-of-date.
- "complementary": Same general topic, different angles or aspects. Keep both.
- "unrelated": They happen to share vocabulary but aren't really about the same thing.

Be strict: only call "conflict" if a reader would get different answers from the two docs. Different wording of the same rule is NOT a conflict.`;

  const user = `EXCERPT A:
"""
${chunkA.slice(0, 3500)}
"""

EXCERPT B:
"""
${chunkB.slice(0, 3500)}
"""

Classify.`;

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 200,
      system,
      messages: [{ role: 'user', content: user }],
    }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${await res.text()}`);
  const json = await res.json();
  const text = json.content?.[0]?.text || '';
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return { verdict: 'unparseable', reason: text.slice(0, 200) };
  try {
    return JSON.parse(match[0]);
  } catch {
    return { verdict: 'unparseable', reason: text.slice(0, 200) };
  }
}

async function main() {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 8,
  });

  try {
    // Pull overlap pairs directly (same query as rag-find-dupes, filtered to overlap band)
    console.log('[conflicts] finding overlap pairs (80-92% similarity)...');
    const { rows: pairs } = await pool.query(
      `
      WITH neighbors AS (
        SELECT
          a.file_path AS a_path, a.chunk_index AS a_idx, a.content AS a_content,
          nb.file_path AS b_path, nb.chunk_index AS b_idx, nb.content AS b_content,
          1 - (a.embedding <=> nb.embedding) AS sim
        FROM bfcs.rag_chunks a
        CROSS JOIN LATERAL (
          SELECT file_path, chunk_index, content, embedding
          FROM bfcs.rag_chunks b
          WHERE b.file_path <> a.file_path
          ORDER BY b.embedding <=> a.embedding
          LIMIT 5
        ) nb
        WHERE a.source <> 'archive'
      )
      SELECT a_path, a_idx, a_content, b_path, b_idx, b_content, sim
      FROM neighbors
      WHERE sim >= $1 AND sim < $2
      `,
      [OVERLAP_LOW, OVERLAP_HIGH]
    );

    // Dedupe unordered pairs (A,B) vs (B,A)
    const seen = new Set();
    const unique = [];
    for (const p of pairs) {
      const [x, y] = p.a_path < p.b_path ? [p.a_path, p.b_path] : [p.b_path, p.a_path];
      const key = `${x}::${p.a_idx < p.b_idx ? p.a_idx : p.b_idx}||${y}::${p.a_idx < p.b_idx ? p.b_idx : p.a_idx}`;
      if (seen.has(key)) continue;
      seen.add(key);
      unique.push(p);
    }
    const work = LIMIT ? unique.slice(0, LIMIT) : unique;
    console.log(`[conflicts] ${unique.length} unique overlap pairs; processing ${work.length} with ${MODEL}`);

    const results = new Array(work.length);
    let done = 0;
    let failures = 0;

    async function worker(start) {
      for (let i = start; i < work.length; i += CONCURRENCY) {
        const p = work[i];
        try {
          const verdict = await classify(p.a_content, p.b_content);
          results[i] = { ...p, ...verdict };
        } catch (err) {
          failures++;
          results[i] = { ...p, verdict: 'error', reason: err.message.slice(0, 200) };
        }
        done++;
        if (done % 20 === 0 || done === work.length) {
          console.log(`[conflicts] ${done}/${work.length}`);
        }
      }
    }

    await Promise.all(Array.from({ length: CONCURRENCY }, (_, i) => worker(i)));

    // Group counts
    const counts = { conflict: 0, same: 0, complementary: 0, unrelated: 0, error: 0, unparseable: 0 };
    for (const r of results) counts[r.verdict] = (counts[r.verdict] || 0) + 1;
    console.log('[conflicts] verdict counts:', counts);

    // Write report section
    const reportPath = resolve(REPO_ROOT, 'docs/markdown-cleanup-report.md');
    const existing = readFileSync(reportPath, 'utf8');

    const conflicts = results.filter((r) => r.verdict === 'conflict').sort((a, b) => b.sim - a.sim);
    const sames = results.filter((r) => r.verdict === 'same').sort((a, b) => b.sim - a.sim);

    const section = [];
    section.push('---');
    section.push('');
    section.push(`## Conflict analysis (${MODEL})`);
    section.push('');
    section.push(`Generated: ${new Date().toISOString()}`);
    section.push('');
    section.push('Each overlap pair was classified by Claude as:');
    section.push('- **conflict**: same topic, different facts/rules → one is wrong or stale');
    section.push('- **same**: redundant, same info in two places');
    section.push('- **complementary**: same topic, different angle → keep both');
    section.push('- **unrelated**: shared vocabulary but different purpose');
    section.push('');
    section.push(`**Totals:** conflict=${counts.conflict || 0}, same=${counts.same || 0}, complementary=${counts.complementary || 0}, unrelated=${counts.unrelated || 0}` +
      (counts.error ? `, error=${counts.error}` : '') +
      (counts.unparseable ? `, unparseable=${counts.unparseable}` : ''));
    section.push('');

    section.push('### ⚠️ Conflicts (fix these)');
    section.push('');
    if (!conflicts.length) {
      section.push('_No conflicts detected._');
    } else {
      section.push('| # | Sim | File A | Chunk | File B | Chunk | Why |');
      section.push('|---|---|---|---|---|---|---|');
      conflicts.forEach((r, i) => {
        section.push(
          `| ${i + 1} | ${(r.sim * 100).toFixed(0)}% | \`${r.a_path}\` | ${r.a_idx} | \`${r.b_path}\` | ${r.b_idx} | ${r.reason || ''} |`
        );
      });
    }
    section.push('');

    section.push('### Redundant (same info, two places)');
    section.push('');
    if (!sames.length) {
      section.push('_None._');
    } else {
      section.push('| # | Sim | File A | File B | Why |');
      section.push('|---|---|---|---|---|');
      sames.slice(0, 100).forEach((r, i) => {
        section.push(
          `| ${i + 1} | ${(r.sim * 100).toFixed(0)}% | \`${r.a_path}\` | \`${r.b_path}\` | ${r.reason || ''} |`
        );
      });
      if (sames.length > 100) section.push(`| ... | ${sames.length - 100} more | | | |`);
    }
    section.push('');
    section.push(`Regenerate: \`node _platform/scripts/rag-find-conflicts.mjs\``);

    // Replace any existing conflict analysis block, else append.
    const marker = '## Conflict analysis';
    const idx = existing.indexOf(marker);
    const base = idx === -1 ? existing : existing.slice(0, idx).replace(/---\s*$/, '').trimEnd();
    const newReport = base + '\n\n' + section.join('\n') + '\n';
    writeFileSync(reportPath, newReport, 'utf8');
    console.log(`[conflicts] updated ${reportPath}`);
    console.log(`[conflicts] ⚠️ ${counts.conflict || 0} CONFLICTS found.`);
    if (failures) console.log(`[conflicts] ${failures} API failures (see report)`);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error('[conflicts] fatal:', err.message);
  process.exit(1);
});
