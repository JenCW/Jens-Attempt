#!/usr/bin/env node
/**
 * Build Retell knowledge package locally (no n8n). Writes files under
 * `_archive/company/docs/outputs/` and prints paths.
 *
 * Requires ANTHROPIC_API_KEY in repo-root `.env` and/or `_platform/mcp-server/.env`.
 *
 *   node _platform/scripts/build-retell-knowledge-package-local.js
 *
 * Retell: paste `retell_paste.system_prompt` into the agent system prompt and
 * `retell_paste.knowledge_base_markdown` into the knowledge base (per Retell UI).
 */

const path = require('path');

const root = path.join(__dirname, '../..');
const mcpServerDir = path.join(__dirname, '../mcp-server');
const dotenv = require(require.resolve('dotenv', { paths: [mcpServerDir] }));
dotenv.config({ path: path.join(root, '.env') });
dotenv.config({ path: path.join(mcpServerDir, '.env') });

const build = require('../mcps/build-retell-knowledge-package.js');

async function main() {
  const result = await build.execute(
    {
      include_outputs_in_response: true,
      output_dir: '_archive/company/docs/outputs',
      output_basename: 'AI_RECEPTIONIST_RETELLAI_PACKAGE',
    },
    { PROJECT_ROOT: root },
  );

  console.log(JSON.stringify(result, null, 2));
  if (result.warning) {
    console.error('\nWarning:', result.warning);
  }
  console.log('\nWritten:', result.output_files);
  console.log('\nNext: Retell dashboard → agent → paste retell_paste fields from JSON above.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
