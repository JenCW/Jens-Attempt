#!/usr/bin/env node
// run-log-tail.js — print the last N entries from OpsRunLog (Airtable) plus today's JSONL fallback.
//
// Usage:
//   node _platform/scripts/run-log-tail.js              # last 20 from Airtable
//   node _platform/scripts/run-log-tail.js -n 50        # last 50
//   node _platform/scripts/run-log-tail.js --jsonl-only # skip Airtable
"use strict";

const fs = require("fs");
const path = require("path");
const { BASE_ID, TABLE_NAME } = require("./lib/run-log");

const REPO_ROOT = path.resolve(__dirname, "../../");
const FALLBACK_DIR = path.join(REPO_ROOT, "2-data/run-log");

function parseArgs(argv) {
  const out = { n: 20, jsonlOnly: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "-n" || argv[i] === "--limit")
      out.n = parseInt(argv[++i], 10);
    else if (argv[i] === "--jsonl-only") out.jsonlOnly = true;
  }
  return out;
}

async function fetchAirtable(limit) {
  const apiKey = process.env.AIRTABLE_API_KEY;
  if (!apiKey) throw new Error("AIRTABLE_API_KEY missing");

  const url = new URL(
    `https://api.airtable.com/v0/${BASE_ID}/${encodeURIComponent(TABLE_NAME)}`,
  );
  url.searchParams.set("pageSize", String(Math.min(limit, 100)));
  url.searchParams.set("sort[0][field]", "timestamp");
  url.searchParams.set("sort[0][direction]", "desc");

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok)
    throw new Error(
      `Airtable ${res.status}: ${(await res.text()).slice(0, 200)}`,
    );
  const data = await res.json();
  return (data.records || []).map((r) => r.fields);
}

function readTodayJsonl() {
  const today = new Date().toISOString().slice(0, 10);
  const file = path.join(FALLBACK_DIR, `${today}.jsonl`);
  if (!fs.existsSync(file)) return [];
  return fs
    .readFileSync(file, "utf8")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch (_) {
        return null;
      }
    })
    .filter(Boolean);
}

function formatEntry(e) {
  const ts = e.timestamp || e._logged_at || "?";
  const verdict = e.validator_verdict || "-";
  const outcome = e.outcome || "?";
  const pipe = e.pipeline || "-";
  return `[${ts}] ${e.executor || "?"} pipeline=${pipe} outcome=${outcome} validator=${verdict}${e.error ? "  ⚠ " + String(e.error).slice(0, 80) : ""}`;
}

async function main() {
  const { n, jsonlOnly } = parseArgs(process.argv);
  let rows = [];

  if (!jsonlOnly) {
    try {
      rows = await fetchAirtable(n);
      console.log(
        `# Airtable OpsRunLog — last ${rows.length} (most recent first)`,
      );
    } catch (e) {
      console.error(`# Airtable unavailable: ${e.message}`);
      console.error(`# Falling back to today's JSONL.`);
      rows = readTodayJsonl().reverse().slice(0, n);
    }
  } else {
    rows = readTodayJsonl().reverse().slice(0, n);
    console.log(`# JSONL fallback — last ${rows.length} from today`);
  }

  if (rows.length === 0) {
    console.log("(no entries)");
    return;
  }
  for (const r of rows) console.log(formatEntry(r));
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
