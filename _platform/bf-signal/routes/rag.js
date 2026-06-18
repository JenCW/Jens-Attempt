// POST /api/rag/search
// Body: { query: string, top_k?: number, source?: string }
// Returns: { ok, results: [{file_path, chunk_index, content, source, similarity}] }
//
// Voyage-3 embedder (1024d). Cosine similarity via pgvector HNSW index.

const path = require('path');
const express = require('express');
const pool = require('../db/client');
const { requireRole } = require('../middleware/auth');

const router = express.Router();

// Any role can search — same pattern as /api/memory/* read endpoints.
const searchAuth = requireRole('read_only', 'executor', 'propose', 'admin');

const EMBED_URL = 'https://api.voyageai.com/v1/embeddings';
const EMBED_MODEL = 'voyage-3';

async function embedQuery(text) {
  const apiKey = process.env.VOYAGEAI_API_KEY || process.env.VOYAGE_API_KEY;
  if (!apiKey) throw new Error('VOYAGEAI_API_KEY not configured');
  const res = await fetch(EMBED_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: EMBED_MODEL,
      input: [text],
      input_type: 'query',
    }),
  });
  if (!res.ok) throw new Error(`Voyage ${res.status}: ${await res.text()}`);
  const json = await res.json();
  return json.data[0].embedding;
}

const toPgVector = (arr) => '[' + arr.join(',') + ']';

router.post('/api/rag/search', searchAuth, async (req, res) => {
  try {
    const { query, top_k, source } = req.body || {};
    if (!query || typeof query !== 'string') {
      return res.status(400).json({ ok: false, error: 'query (string) is required' });
    }
    const k = Math.min(Math.max(Number(top_k) || 10, 1), 50);

    const vec = await embedQuery(query);
    const vecText = toPgVector(vec);

    const filters = [];
    const params = [vecText, k];
    if (source && typeof source === 'string') {
      filters.push(`source = $${params.length + 1}`);
      params.push(source);
    }
    const whereClause = filters.length ? 'WHERE ' + filters.join(' AND ') : '';

    const sql = `
      SELECT
        file_path,
        chunk_index,
        content,
        source,
        metadata,
        1 - (embedding <=> $1::vector) AS similarity
      FROM bfcs.rag_chunks
      ${whereClause}
      ORDER BY embedding <=> $1::vector
      LIMIT $2
    `;
    const { rows } = await pool.query(sql, params);

    res.json({
      ok: true,
      query,
      results: rows.map((r) => ({
        file_path: r.file_path,
        chunk_index: r.chunk_index,
        content: r.content,
        source: r.source,
        metadata: r.metadata || {},
        similarity: Number(r.similarity.toFixed(4)),
      })),
    });
  } catch (err) {
    console.error('[rag/search] error:', err.message);
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
