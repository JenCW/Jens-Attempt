/**
 * Search Knowledge (RAG)
 *
 * Semantic search over the entire branded+Flow markdown knowledge base.
 * Wraps the BF-Signal /api/rag/search endpoint (Neon pgvector + voyage-3).
 *
 * Use cases:
 *  - Agents pull context on demand instead of loading whole docs
 *  - Hub search box
 *  - Cleanup passes (find dupes, orphans, conflicts)
 */

const BF_SIGNAL_URL =
  process.env.BF_SIGNAL_URL || 'https://bf-context-stream.onrender.com';

module.exports = {
  description:
    'Semantic search over the branded+Flow knowledge base. Returns ranked markdown chunks with file_path, chunk, content, and similarity score.',
  params: {
    query: { type: 'string', required: true, description: 'Search query' },
    top_k: {
      type: 'number',
      required: false,
      description: 'Number of results to return (1-50, default 10)',
    },
    source: {
      type: 'string',
      required: false,
      description:
        "Optional source filter: 'markdown', 'foundation', 'docs', 'archive', 'business-os', 'client', 'claude-config'",
    },
    dryRun: {
      type: 'boolean',
      required: false,
      description: 'If true, validate params without calling the endpoint',
    },
  },
  async execute(params, context) {
    const creds = (context && context.creds) || {};
    const { query, top_k, source, dryRun } = params || {};

    if (!query || typeof query !== 'string' || !query.trim()) {
      return { success: false, error: 'query (non-empty string) is required' };
    }
    const k = Math.min(Math.max(Number(top_k) || 10, 1), 50);

    if (dryRun) {
      return {
        success: true,
        dryRun: true,
        endpoint: `${BF_SIGNAL_URL}/api/rag/search`,
        query,
        top_k: k,
        source: source || null,
      };
    }

    try {
      const apiKey = creds.BF_SIGNAL_API_KEY || process.env.BF_API_KEY || process.env.BF_SIGNAL_API_KEY;
      if (!apiKey) {
        return {
          success: false,
          error: 'BF_API_KEY missing — set in Render env group to call /api/rag/search',
        };
      }
      const res = await fetch(`${BF_SIGNAL_URL}/api/rag/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-bf-api-key': apiKey,
        },
        body: JSON.stringify({ query, top_k: k, source }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.ok) {
        return {
          success: false,
          error: body.error || `BF-Signal ${res.status}`,
        };
      }
      return {
        success: true,
        data: body.results,
        count: body.results.length,
        query,
      };
    } catch (error) {
      console.error('search-knowledge error:', error);
      return { success: false, error: error.message || 'Search failed' };
    }
  },
};
