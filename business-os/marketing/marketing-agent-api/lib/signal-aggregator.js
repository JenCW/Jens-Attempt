// Content Lead Radar — signal aggregator.
// Pulls raw signals from external sources, dedupes, and returns a flat list.
// One signal = { source, url, title, summary, publishedAt, tags[] }

import Parser from 'rss-parser';

const rssParser = new Parser({ timeout: 15000 });

const RSS_FEEDS = [
  { url: 'https://www.probuilder.com/rss.xml', source: 'ProBuilder', tags: ['industry', 'builder'] },
  { url: 'https://www.builderonline.com/rss', source: 'Builder Online', tags: ['industry', 'nahb'] },
  { url: 'https://www.customhomeonline.com/rss.xml', source: 'Custom Home', tags: ['industry', 'custom-home'] },
  { url: 'https://residentialdesignmagazine.com/feed/', source: 'Residential Design', tags: ['design', 'custom-home'] },
  { url: 'https://www.dwell.com/feed', source: 'Dwell', tags: ['design', 'residential'] },
  { url: 'https://www.latimes.com/business/real-estate/rss2.0.xml', source: 'LA Times RE', tags: ['socal', 'real-estate'] },
  { url: 'https://www.ocregister.com/category/business/real-estate/feed/', source: 'OC Register RE', tags: ['socal', 'real-estate'] },
  { url: 'https://www.theb1m.com/rss', source: 'The B1M', tags: ['construction-tech'] },
  { url: 'https://www.enr.com/rss/all', source: 'ENR', tags: ['construction-tech'] },
  { url: 'https://constructionexec.com/feed/', source: 'Construction Executive', tags: ['construction-tech', 'business'] },
  { url: 'https://www.adweek.com/feed/', source: 'Adweek', tags: ['brand', 'creative', 'marketing'] },
];

const REDDIT_SUBS = ['HomeBuilding', 'CustomHomes', 'Homeowners', 'Construction', 'RealEstate'];

const SERP_QUERIES = [
  'home remodeling industry trends 2026',
  'kitchen and bath remodeling California',
  'residential remodeling business trends 2026',
  'Southern California home renovation contractors',
  'ADU design build trends California',
];

const CONNECTOR_GATED_SOURCES = [
  {
    source: 'LinkedIn flywheel MCP',
    mode: 'mcp',
    enabled: false,
    reason: 'Requires MCP executor wiring outside the current API.',
    tags: ['linkedin', 'social-signal'],
  },
  {
    source: 'Lead Radar permit stream',
    mode: 'integration',
    enabled: false,
    reason: 'Requires permit stream integration outside the current API.',
    tags: ['lead-radar', 'permits'],
  },
  {
    source: 'Contagious',
    mode: 'manual',
    enabled: false,
    reason: 'No reliable public RSS feed confirmed for the current architecture.',
    tags: ['brand', 'creative'],
  },
];

// ─── RSS ────────────────────────────────────────────────────────────────────

async function fetchRSS(feed) {
  try {
    const parsed = await rssParser.parseURL(feed.url);
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000; // last 7 days
    return parsed.items
      .filter((item) => {
        const ts = new Date(item.isoDate || item.pubDate || 0).getTime();
        return ts > cutoff;
      })
      .slice(0, 10)
      .map((item) => ({
        source: feed.source,
        url: item.link || '',
        title: (item.title || '').trim(),
        summary: stripHtml(item.contentSnippet || item.content || '').slice(0, 600),
        publishedAt: new Date(item.isoDate || item.pubDate || Date.now()).toISOString(),
        tags: feed.tags,
      }));
  } catch (err) {
    console.warn(`[signal] RSS failed for ${feed.source}:`, err.message);
    return [];
  }
}

function stripHtml(s) {
  return String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

// ─── Reddit ─────────────────────────────────────────────────────────────────

async function getRedditToken() {
  const id = process.env.REDDIT_CLIENT_ID;
  const secret = process.env.REDDIT_CLIENT_SECRET;
  if (!id || !secret) return null;

  const res = await fetch('https://www.reddit.com/api/v1/access_token', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'branded-flow-content-radar/0.1',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.access_token;
}

async function fetchRedditSub(sub, token) {
  try {
    const res = await fetch(`https://oauth.reddit.com/r/${sub}/top?t=day&limit=15`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'User-Agent': 'branded-flow-content-radar/0.1',
      },
    });
    if (!res.ok) return [];
    const json = await res.json();
    const posts = json.data?.children || [];
    return posts.map((p) => ({
      source: `reddit:r/${sub}`,
      url: `https://reddit.com${p.data.permalink}`,
      title: p.data.title || '',
      summary: (p.data.selftext || '').slice(0, 600),
      publishedAt: new Date(p.data.created_utc * 1000).toISOString(),
      tags: ['reddit', 'forum', 'friction'],
      engagement: { upvotes: p.data.ups, comments: p.data.num_comments },
    }));
  } catch (err) {
    console.warn(`[signal] Reddit failed for r/${sub}:`, err.message);
    return [];
  }
}

async function fetchReddit() {
  const token = await getRedditToken();
  if (!token) {
    console.warn('[signal] Reddit creds missing — skipping subreddit scan');
    return [];
  }
  const results = await Promise.all(REDDIT_SUBS.map((sub) => fetchRedditSub(sub, token)));
  return results.flat();
}

// ─── SerpAPI (Google News) ──────────────────────────────────────────────────

async function fetchSerpQuery(query) {
  const key = process.env.SERPAPI_KEY;
  if (!key) return [];

  try {
    const url = `https://serpapi.com/search.json?engine=google_news&q=${encodeURIComponent(query)}&api_key=${key}`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const json = await res.json();
    const articles = json.news_results || [];
    return articles.slice(0, 10).map((a) => ({
      source: `google-news:${a.source?.name || 'unknown'}`,
      url: a.link || '',
      title: a.title || '',
      summary: (a.snippet || '').slice(0, 600),
      publishedAt: a.date ? new Date(a.date).toISOString() : new Date().toISOString(),
      tags: ['news', 'google-news'],
      query,
    }));
  } catch (err) {
    console.warn(`[signal] SerpAPI failed for "${query}":`, err.message);
    return [];
  }
}

async function fetchSerp() {
  const results = await Promise.all(SERP_QUERIES.map(fetchSerpQuery));
  return results.flat();
}

// ─── Dedup ──────────────────────────────────────────────────────────────────

function dedupeSignals(signals) {
  const seen = new Map();
  for (const s of signals) {
    const key = s.url || s.title.toLowerCase().slice(0, 80);
    if (!seen.has(key)) seen.set(key, s);
  }
  return [...seen.values()];
}

// ─── Entry point ────────────────────────────────────────────────────────────

export async function aggregateDailySignals() {
  const [rssAll, reddit, serp] = await Promise.all([
    Promise.all(RSS_FEEDS.map(fetchRSS)).then((r) => r.flat()),
    fetchReddit(),
    fetchSerp(),
  ]);
  const combined = [...rssAll, ...reddit, ...serp];
  return dedupeSignals(combined).sort((a, b) =>
    new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export const SIGNAL_SOURCES = {
  rss: RSS_FEEDS,
  reddit: REDDIT_SUBS,
  serp: SERP_QUERIES,
  connectorGated: CONNECTOR_GATED_SOURCES,
};
