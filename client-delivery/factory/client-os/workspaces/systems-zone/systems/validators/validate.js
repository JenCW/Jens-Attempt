#!/usr/bin/env node
// systems workspace is not in milestones/manifest.json — check workspace structure only
const path = require('path');
const { validateWorkspace } = require('../../../lib/validate-workspace');
validateWorkspace(path.resolve(__dirname, '..'), null);
