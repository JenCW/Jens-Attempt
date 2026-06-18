#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..", "..");
const apiDir = path.resolve(
  repoRoot,
  "business-os/marketing/marketing-agent-api",
);
const outputPath = path.resolve(__dirname, "outputs/weekly-e2e-proof.json");

const env = {
  ...process.env,
  MARKETING_AGENT_API_BASE:
    process.env.MARKETING_AGENT_API_BASE || "http://127.0.0.1:4002",
  MARKETING_USE_FIXTURES: process.env.MARKETING_USE_FIXTURES || "true",
};

const result = spawnSync("node", ["scripts/verify-weekly-e2e.mjs"], {
  cwd: apiDir,
  env,
  encoding: "utf8",
});

const proof = {
  ranAt: new Date().toISOString(),
  command: "node scripts/verify-weekly-e2e.mjs",
  cwd: apiDir,
  exitCode: result.status,
  stdout: result.stdout,
  stderr: result.stderr,
};

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(proof, null, 2));

if (result.stdout) process.stdout.write(result.stdout);
if (result.stderr) process.stderr.write(result.stderr);
process.exit(result.status ?? 1);
