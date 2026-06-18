#!/usr/bin/env node
const path = require('path');
const { validateWorkspace } = require('../../../../lib/validate-workspace');
validateWorkspace(path.resolve(__dirname, '..'), 'email-marketing');
