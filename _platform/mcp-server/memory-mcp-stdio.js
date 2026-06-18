#!/usr/bin/env node

/**
 * BrandedFlow Memory — MCP Stdio Server
 *
 * Spawned by desktop apps via their MCP config files:
 *   Cursor:         .cursor/mcp.json
 *   Claude Desktop: ~/Library/Application Support/Claude/claude_desktop_config.json
 *   Codex CLI:      ~/.codex/config.toml
 *   Gemini CLI:     ~/.gemini/settings.json
 *   ChatGPT Desktop: developer mode config
 *
 * Talks to bf-context-stream.onrender.com/api/memory/* for storage.
 *
 * Loads repo-root `.env` (gitignored) so Cursor does not need to expand `$BF_MEMORY_API_KEY`
 * in mcp.json — that often passes the literal string and breaks auth.
 */

const path = require('path');
const repoRoot = path.resolve(__dirname, '..', '..');
require('dotenv').config({ path: path.join(repoRoot, '.env') });

const { TOOLS, executeTool } = require('./memory-tools');

// ==================== MCP Protocol (JSON-RPC 2.0 over stdin/stdout) ====================

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + '\n');
}

async function handleMessage(msg) {
  const { id, method, params } = msg;

  // Notifications (no id) — no response needed
  if (id === undefined || id === null) return;

  try {
    switch (method) {
      case 'initialize':
        send({
          jsonrpc: '2.0', id,
          result: {
            protocolVersion: '2024-11-05',
            capabilities: { tools: {} },
            serverInfo: { name: 'bf-memory', version: '1.0.0' }
          }
        });
        break;

      case 'tools/list':
        send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
        break;

      case 'tools/call': {
        const { name, arguments: toolArgs = {} } = params;
        const result = await executeTool(name, toolArgs);
        send({
          jsonrpc: '2.0', id,
          result: { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
        });
        break;
      }

      default:
        send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
    }
  } catch (error) {
    send({ jsonrpc: '2.0', id, error: { code: -32603, message: error.message } });
  }
}

let buffer = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buffer += chunk;
  const lines = buffer.split('\n');
  buffer = lines.pop();
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try { handleMessage(JSON.parse(trimmed)); } catch (_) { /* ignore parse errors */ }
  }
});

process.stdin.on('end', () => process.exit(0));
process.on('SIGTERM', () => process.exit(0));
process.on('SIGINT', () => process.exit(0));
