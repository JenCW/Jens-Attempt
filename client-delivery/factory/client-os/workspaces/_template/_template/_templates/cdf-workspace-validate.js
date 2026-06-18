#!/usr/bin/env node
/**
 * Default CDF workspace validator stub — replace with real checks (files, schemas, MCP dry-runs).
 * Exit 0 = pass, non-zero = fail.
 */
const path = require('path');

const workspaceId = path.basename(path.resolve(__dirname, '..'));
console.log(`PASS: validators (${workspaceId}) — stub; add real checks here.`);
process.exit(0);
