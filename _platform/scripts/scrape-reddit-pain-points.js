#!/usr/bin/env node
/**
 * Scrape Reddit via Apify (bypasses Reddit's block on direct requests).
 * Uses APIFY_API_TOKEN from env or from _platform/mcp-server/.env.
 * Output: company/research/reddit-pain-points.json
 *
 * Usage:
 *   node scripts/scrape-reddit-pain-points.js
 *   REDDIT_ACTOR=crawlerbros node scripts/scrape-reddit-pain-points.js   # browser-based, slower but may get data if automation-lab returns 0
 *
 * If you get 0 items: check the run in Apify Console (link printed on error). You can also run
 * the actor manually at https://console.apify.com/actors/aYMxR9AqRjxmgzcwB and export the dataset.
 */

const fs = require('fs');
const path = require('path');

const APIFY_BASE = 'https://api.apify.com/v2';
// automation-lab: HTTP, $1/1k posts. crawlerbros: Playwright/browser, $5/1k - use if automation-lab returns 0
const ACTOR_ID = process.env.REDDIT_ACTOR === 'crawlerbros' ? 'crawlerbros~reddit-scraper' : 'automation-lab~reddit-scraper';

// Load token from env or from _platform/mcp-server/.env
function loadToken() {
  if (process.env.APIFY_API_TOKEN) return process.env.APIFY_API_TOKEN;
  const envPath = path.resolve(__dirname, '../mcp-server/.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    const m = content.match(/APIFY_API_TOKEN=(.+)/);
    if (m) return m[1].trim().replace(/^["']|["']$/g, '');
  }
  return null;
}

const token = loadToken();
if (!token) {
  console.error('Missing APIFY_API_TOKEN. Set it in env or in _platform/mcp-server/.env');
  process.exit(1);
}

// Two actor input formats: automation-lab (urls) vs crawlerbros (subreddits array)
const useCrawlerbros = process.env.REDDIT_ACTOR === 'crawlerbros';
const input = useCrawlerbros
  ? { subreddits: ['homebuilding', 'Construction', 'HomeImprovement'], maxPosts: 30, sort: 'top', timeFilter: 'month' }
  : {
      urls: [
        'https://www.reddit.com/r/homebuilding/',
        'https://www.reddit.com/r/Construction/',
        'https://www.reddit.com/r/HomeImprovement/',
      ],
      maxPostsPerSource: 25,
      sort: 'top',
      timeFilter: 'month',
      includeComments: false,
    };

async function run() {
  const actorName = ACTOR_ID.replace('~', '/');
  console.log('Starting Reddit scrape via Apify (actor:', actorName, ')...');
  const runRes = await fetch(
    `${APIFY_BASE}/acts/${ACTOR_ID}/runs?token=${encodeURIComponent(token)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    }
  );
  if (!runRes.ok) {
    const t = await runRes.text();
    throw new Error(`Apify run failed: ${runRes.status} ${t}`);
  }
  const runData = await runRes.json();
  const runId = runData.data.id;
  const defaultDatasetId = runData.data.defaultDatasetId;
  console.log('Run ID:', runId, '— waiting for completion (max 8 min)...');

  const deadline = Date.now() + 8 * 60 * 1000;
  while (Date.now() < deadline) {
    const statusRes = await fetch(
      `${APIFY_BASE}/actor-runs/${runId}?token=${encodeURIComponent(token)}`
    );
    const statusData = await statusRes.json();
    const status = statusData.data?.status;
    console.log('Status:', status);
    if (status === 'SUCCEEDED') break;
    if (status === 'FAILED' || status === 'ABORTED' || status === 'TIMED-OUT') {
      throw new Error(`Run ${status}. Check https://console.apify.com/actor-runs/${runId}`);
    }
    await new Promise((r) => setTimeout(r, 5000));
  }

  const itemsRes = await fetch(
    `${APIFY_BASE}/datasets/${defaultDatasetId}/items?token=${encodeURIComponent(token)}`
  );
  if (!itemsRes.ok) throw new Error(`Dataset fetch failed: ${itemsRes.status}`);
  const items = await itemsRes.json();
  const count = Array.isArray(items) ? items.length : 0;
  console.log('Scraped', count, 'items');
  if (count === 0) console.log('Tip: If run succeeded but 0 items, try Apify Console or REDDIT_ACTOR=crawlerbros (browser actor, needs longer run).');

  const outDir = path.resolve(__dirname, '../company/research');
  const outPath = path.join(outDir, 'reddit-pain-points.json');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(items, null, 2), 'utf8');
  console.log('Wrote', items.length, 'items to', outPath);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
