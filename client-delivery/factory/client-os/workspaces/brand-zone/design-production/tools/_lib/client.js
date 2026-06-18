// Shim: design-production tools need the shared client helpers. Canonical client
// lib is used across many MCPs (lead intake, Airtable, onboarding, research,
// etc.) so it stays at _platform/mcps/_lib/client.js. This file re-exports it
// for design-production tools.
module.exports = require('../../../../../_platform/mcps/_lib/client.js');
