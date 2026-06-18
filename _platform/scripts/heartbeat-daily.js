#!/usr/bin/env node
/**
 * heartbeat-daily.js — Step 8 of the deterministic agent architecture plan.
 *
 * Reads the last 24h from OpsRunLog (Airtable) plus the JSONL fallback,
 * computes a 3-line summary, prints it to stdout, and posts to Slack if
 * OPS_HEARTBEAT_WEBHOOK_URL is set.
 *
 * Schedule via launchd (mac) or system cron. See
 * docs/architecture/deterministic-agent-architecture.md § Heartbeat scheduling.
 *
 * CLI: node _platform/scripts/heartbeat-daily.js
 * NPM: npm run cron:heartbeat
 *
 * Required env: AIRTABLE_API_KEY (in Render env group BrandedFlow_Environment_Group).
 * Optional env: OPS_HEARTBEAT_WEBHOOK_URL (Slack incoming webhook).
 */
"use strict";

const path = require("path");
const fs = require("fs");

const REPO_ROOT = path.resolve(__dirname, "..", "..");
const FALLBACK_DIR = path.join(REPO_ROOT, "2-data/run-log");
const BASE_ID = "appYXzdeB0MUlwqFN";
const TABLE_NAME = "OpsRunLog";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

async function fetchAirtableLast24h() {
  const apiKey = process.env.AIRTABLE_API_KEY;
  if (!apiKey) {
    return { error: "AIRTABLE_API_KEY missing", records: [] };
  }
  const cutoff = new Date(Date.now() - ONE_DAY_MS).toISOString();
  const formula = `IS_AFTER({timestamp}, "${cutoff}")`;
  const url = `https://api.airtable.com/v0/${BASE_ID}/${encodeURIComponent(
    TABLE_NAME,
  )}?filterByFormula=${encodeURIComponent(formula)}&pageSize=100`;
  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) {
      const text = await res.text();
      return {
        error: `Airtable ${res.status}: ${text.slice(0, 200)}`,
        records: [],
      };
    }
    const data = await res.json();
    return { records: data.records || [] };
  } catch (e) {
    return { error: e.message, records: [] };
  }
}

function readJsonlFallback() {
  if (!fs.existsSync(FALLBACK_DIR)) return [];
  const cutoff = Date.now() - ONE_DAY_MS;
  const files = fs
    .readdirSync(FALLBACK_DIR)
    .filter((f) => f.endsWith(".jsonl"));
  const entries = [];
  for (const f of files) {
    let content;
    try {
      content = fs.readFileSync(path.join(FALLBACK_DIR, f), "utf8");
    } catch (_) {
      continue;
    }
    for (const line of content.split("\n")) {
      if (!line.trim()) continue;
      try {
        const e = JSON.parse(line);
        const ts = new Date(e.timestamp || e._logged_at || 0).getTime();
        if (Number.isFinite(ts) && ts >= cutoff) entries.push(e);
      } catch (_) {}
    }
  }
  return entries;
}

/**
 * summarize — pure function, exposed for testing.
 * @param {Array<{fields?: object}>} airtableRecords
 * @param {Array<object>} fallbackEntries
 */
function summarize(airtableRecords = [], fallbackEntries = []) {
  const all = [
    ...airtableRecords.map((r) => r.fields || {}),
    ...fallbackEntries,
  ];
  const total = all.length;
  const byPipeline = {};
  let pass = 0;
  let fail = 0;
  let skipped = 0;
  const failures = [];
  for (const e of all) {
    const p = e.pipeline || "unknown";
    byPipeline[p] = (byPipeline[p] || 0) + 1;
    const v = e.validator_verdict;
    if (v === "pass") pass++;
    else if (v === "fail") {
      fail++;
      if (failures.length < 5) {
        failures.push({
          executor: e.executor || "?",
          error: (e.error || "").toString().slice(0, 100),
        });
      }
    } else if (v === "skipped") skipped++;
  }
  return { total, byPipeline, pass, fail, skipped, failures };
}

function formatSummary(summary, airError) {
  const isoDate = new Date().toISOString().slice(0, 10);
  const pipelineCount = Object.keys(summary.byPipeline).length;
  const lines = [
    `branded+Flow heartbeat — ${isoDate}`,
    `Last 24h: ${summary.total} runs across ${pipelineCount} pipeline${pipelineCount === 1 ? "" : "s"}.`,
    `Validators — pass: ${summary.pass}, fail: ${summary.fail}, skipped: ${summary.skipped}`,
  ];
  if (summary.fail > 0) {
    lines.push(
      `WARNING: ${summary.fail} failed validator${summary.fail === 1 ? "" : "s"} — investigate via run-log-tail.`,
    );
    for (const f of summary.failures) {
      lines.push(`  - ${f.executor}: ${f.error}`);
    }
  }
  if (airError) {
    lines.push(`Airtable: ${airError} (used JSONL fallback only)`);
  }
  return lines.join("\n");
}

async function postSlack(webhook, text) {
  if (!webhook) return { posted: false, reason: "no webhook" };
  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) {
      return { posted: false, reason: `Slack ${res.status}` };
    }
    return { posted: true };
  } catch (e) {
    return { posted: false, reason: e.message };
  }
}

async function main() {
  const air = await fetchAirtableLast24h();
  const fallback = readJsonlFallback();
  const summary = summarize(air.records, fallback);
  const text = formatSummary(summary, air.error);

  process.stdout.write(text + "\n");

  const webhook = process.env.OPS_HEARTBEAT_WEBHOOK_URL;
  if (webhook) {
    const r = await postSlack(webhook, text);
    if (!r.posted) {
      process.stderr.write(`Slack post failed: ${r.reason}\n`);
    }
  }
}

module.exports = { summarize, formatSummary, readJsonlFallback };

if (require.main === module) {
  main().catch((err) => {
    process.stderr.write(`heartbeat-daily failed: ${err.message || err}\n`);
    process.exit(1);
  });
}
