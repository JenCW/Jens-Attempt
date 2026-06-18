/**
 * BrandedFlow Memory — MCP SSE Routes
 *
 * Exposes the same memory tools over HTTP/SSE for cloud tools:
 *   Claude.ai (web)   → Settings > Integrations > add https://brandedflow.onrender.com/mcp/sse
 *   ChatGPT (web)     → Developer mode > add MCP server > https://brandedflow.onrender.com/mcp/sse
 *   Manus             → MCP Connectors > add https://brandedflow.onrender.com/mcp/sse
 *   Creao             → Custom MCP > add https://brandedflow.onrender.com/mcp/sse
 *
 * MCP SSE Transport:
 *   GET  /mcp/sse              — client connects, receives SSE stream
 *   POST /mcp/message          — client sends JSON-RPC messages here
 *
 * Auth: X-API-Key header (same key as rest of MCP server)
 */

const crypto = require('crypto');
const { TOOLS, executeTool } = require('./memory-tools');

// Active SSE sessions: sessionId → Express response object
const sessions = new Map();

// Send a keep-alive ping every 20 seconds to prevent Render's 30s idle timeout
const PING_INTERVAL = 20 * 1000;

/** Public base URL for MCP clients (must be HTTPS on production). */
function publicBaseUrl(req) {
  const fixed = (process.env.SERVER_URL || '').trim().replace(/\/$/, '');
  if (fixed) return fixed;
  const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
  const host = req.get('x-forwarded-host') || req.get('host');
  return `${proto}://${host}`;
}

module.exports = function setupMcpSseRoutes(app, validateApiKey) {

  // ==================== SSE Connection ====================

  app.get('/mcp/sse', validateApiKey, (req, res) => {
    const sessionId = crypto.randomUUID();

    // SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable Nginx buffering

    // Tell client where to POST messages — full absolute HTTPS URL required (http breaks many MCP clients).
    const baseUrl = publicBaseUrl(req);
    res.write(`event: endpoint\ndata: ${baseUrl}/mcp/message?sessionId=${sessionId}\n\n`);

    // Store session
    sessions.set(sessionId, res);

    // Keep-alive ping
    const ping = setInterval(() => {
      if (sessions.has(sessionId)) {
        res.write(`:ping\n\n`);
      }
    }, PING_INTERVAL);

    // Clean up on disconnect
    req.on('close', () => {
      clearInterval(ping);
      sessions.delete(sessionId);
    });
  });

  // ==================== Message Handler ====================

  app.post('/mcp/message', async (req, res) => {
    const { sessionId } = req.query;
    const sseRes = sessions.get(sessionId);

    if (!sseRes) {
      return res.status(404).json({ error: 'Session not found or expired. Reconnect to /mcp/sse.' });
    }

    // Acknowledge immediately — response comes back over SSE
    res.status(202).json({ ok: true });

    const msg = req.body;
    const { id, method, params } = msg;

    // Notifications (no id) — no response needed
    if (id === undefined || id === null) return;

    function sendSSE(data) {
      sseRes.write(`event: message\ndata: ${JSON.stringify(data)}\n\n`);
    }

    try {
      switch (method) {
        case 'initialize':
          sendSSE({
            jsonrpc: '2.0', id,
            result: {
              protocolVersion: '2024-11-05',
              capabilities: { tools: {} },
              serverInfo: { name: 'bf-memory', version: '1.0.0' }
            }
          });
          break;

        case 'tools/list':
          sendSSE({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
          break;

        case 'tools/call': {
          const { name, arguments: toolArgs = {} } = params;
          const result = await executeTool(name, toolArgs);
          sendSSE({
            jsonrpc: '2.0', id,
            result: { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
          });
          break;
        }

        default:
          sendSSE({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
      }
    } catch (error) {
      sendSSE({ jsonrpc: '2.0', id, error: { code: -32603, message: error.message } });
    }
  });

  // ==================== Health / Discovery ====================

  // MCP discovery endpoint — some tools ping this to confirm MCP support
  app.get('/mcp', (req, res) => {
    res.json({
      name: 'bf-memory',
      version: '1.0.0',
      description: 'BrandedFlow self-hosted memory — MCP server',
      transport: 'sse',
      endpoints: {
        sse: 'GET /mcp/sse',
        message: 'POST /mcp/message?sessionId=<id>'
      },
      auth: 'X-API-Key header required'
    });
  });

  console.log('✅ MCP SSE routes registered at /mcp/sse');
};
