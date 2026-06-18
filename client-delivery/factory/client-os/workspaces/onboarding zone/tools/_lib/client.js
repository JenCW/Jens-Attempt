// Shim: onboarding tools need the shared client helpers. Canonical client lib
// is used across many MCPs (lead intake, Airtable, etc.) so it stays at
// _platform/mcps/_lib/client.js. This file re-exports it for onboarding tools.
module.exports = require('../../../../../_platform/mcps/_lib/client.js');
