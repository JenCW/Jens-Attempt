#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const dotenv = require('dotenv');

const repoRoot = path.resolve(__dirname, '..');
const outputDir = path.join(repoRoot, 'hub/outputs/company/business-os');
const aggregatePath = path.join(outputDir, 'status.json');

dotenv.config({ path: path.join(repoRoot, '.env') });

const agents = [
  { id: 'finance', outputId: 'finance', script: path.join(repoRoot, 'business-os/finance/run.js') },
  { id: 'marketing', outputId: 'marketing', script: path.join(repoRoot, 'business-os/marketing/run.js') },
  { id: 'sales', outputId: 'sales', script: path.join(repoRoot, 'business-os/sales/run.js') },
];

function readAgentStatus(outputId) {
  const file = path.join(repoRoot, `hub/outputs/company/${outputId}/status.json`);
  if (!fs.existsSync(file)) {
    return { ok: false, severity: 'error', signal: `Missing status output for ${outputId}` };
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    return { ok: false, severity: 'error', signal: `Unreadable status for ${outputId}: ${err.message}` };
  }
}

function runAgent(agent) {
  const res = spawnSync(process.execPath, [agent.script], {
    cwd: repoRoot,
    encoding: 'utf8',
    env: process.env,
    stdio: 'pipe',
  });

  return {
    id: agent.id,
    exitCode: res.status ?? 1,
    stdout: (res.stdout || '').trim(),
    stderr: (res.stderr || '').trim(),
    status: readAgentStatus(agent.outputId),
  };
}

function main() {
  const startedAt = new Date().toISOString();
  const results = agents.map(runAgent);
  const endedAt = new Date().toISOString();

  const failed = results.filter((r) => r.exitCode !== 0 || r.status.ok === false);
  const warnings = results.filter((r) => r.status.severity === 'warn');

  const aggregate = {
    agent: 'business-os',
    startedAt,
    endedAt,
    ok: failed.length === 0,
    severity: failed.length ? 'error' : warnings.length ? 'warn' : 'ok',
    summary: {
      totalAgents: results.length,
      failed: failed.map((r) => r.id),
      warnings: warnings.map((r) => r.id),
    },
    signal: failed.length
      ? `Business OS run finished with ${failed.length} failing agent(s): ${failed.map((r) => r.id).join(', ')}`
      : `Business OS run complete: ${results.length}/${results.length} agents healthy`,
    results: results.map((r) => ({
      id: r.id,
      exitCode: r.exitCode,
      ok: r.status.ok !== false,
      severity: r.status.severity || 'ok',
      signal: r.status.signal || '',
    })),
  };

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(aggregatePath, JSON.stringify(aggregate, null, 2));

  console.log(aggregate.signal);
  if (failed.length) {
    for (const row of failed) {
      const out = row.stderr || row.stdout || row.status.signal || 'No details';
      console.log(`- ${row.id}: ${out.split('\n')[0]}`);
    }
    process.exitCode = 1;
  }
}

main();
