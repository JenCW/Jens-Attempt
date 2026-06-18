#!/usr/bin/env node
/**
 * Run initiation research in order: marketing → niche → competitive.
 * Usage: node business-os/sales/research/initiation/run-all.js <client_id> "<query>" [projectRoot]
 */
'use strict';

const path = require('path');
const marketing = require('../marketing-research/runner.js');
const niche = require('../niche-research/runner.js');
const competitive = require('../competitive-analysis/runner.js');

async function main() {
  const [, , clientId, query, projectRoot] = process.argv;
  if (!clientId || !query) {
    console.error('Usage: node run-all.js <client_id> "<query>" [projectRoot]');
    process.exit(1);
  }
  const root = projectRoot || path.resolve(__dirname, '..', '..', '..', '..');
  const results = [];
  results.push(await marketing.run({ client_id: clientId, query, projectRoot: root }));
  results.push(await niche.run({ client_id: clientId, query, projectRoot: root }));
  results.push(await competitive.run({ client_id: clientId, query, projectRoot: root }));
  console.log(JSON.stringify({ ok: true, results }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
