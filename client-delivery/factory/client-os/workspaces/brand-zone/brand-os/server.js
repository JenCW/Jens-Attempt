/**
 * Brand OS — static UI + API proxy to the BrandedFlow MCP server.
 * Never expose MCP_API_KEY to the browser; calls go server → brandedflow.onrender.com.
 */
const path = require('path');
const express = require('express');

const PORT = parseInt(process.env.PORT, 10) || 5200;
const DIR = __dirname;
const MCP_SERVER_URL = (process.env.MCP_SERVER_URL || 'https://brandedflow.onrender.com').replace(
  /\/$/,
  ''
);
const MCP_API_KEY = process.env.MCP_API_KEY || '';
const BRAND_OS_PROXY_KEY = process.env.BRAND_OS_PROXY_KEY || '';

const app = express();
app.use(express.json({ limit: '256kb' }));

function checkProxy(req, res, next) {
  if (!BRAND_OS_PROXY_KEY) return next();
  const sent = req.get('x-brand-os-proxy-key');
  if (sent !== BRAND_OS_PROXY_KEY) {
    return res.status(401).json({
      ok: false,
      error: 'Invalid or missing X-Brand-OS-Proxy-Key',
    });
  }
  next();
}

app.get('/api/mcp/health', async (_req, res) => {
  try {
    const r = await fetch(`${MCP_SERVER_URL}/health`);
    const data = await r.json().catch(() => ({}));
    res.status(r.ok ? 200 : 502).json({
      ok: r.ok,
      upstream: data,
      mcpUrl: MCP_SERVER_URL,
    });
  } catch (e) {
    res.status(502).json({ ok: false, error: e.message });
  }
});

app.get('/api/mcp/config', (_req, res) => {
  res.json({
    ok: true,
    proxyKeyRequired: Boolean(BRAND_OS_PROXY_KEY),
    mcpConfigured: Boolean(MCP_API_KEY),
    mcpUrl: MCP_SERVER_URL,
  });
});

app.get('/api/mcp/automations', checkProxy, async (_req, res) => {
  if (!MCP_API_KEY) {
    return res.status(503).json({ ok: false, error: 'MCP_API_KEY not set on server' });
  }
  try {
    const r = await fetch(`${MCP_SERVER_URL}/automations`, {
      headers: { 'X-API-Key': MCP_API_KEY },
    });
    const data = await r.json().catch(() => ({ ok: false, error: 'Invalid JSON from MCP' }));
    res.status(r.status).json(data);
  } catch (e) {
    res.status(502).json({ ok: false, error: e.message });
  }
});

app.post('/api/mcp/run', checkProxy, async (req, res) => {
  if (!MCP_API_KEY) {
    return res.status(503).json({ ok: false, error: 'MCP_API_KEY not set on server' });
  }
  const { automation, params = {}, dryRun = false } = req.body || {};
  if (!automation || typeof automation !== 'string') {
    return res.status(400).json({ ok: false, error: 'automation name (string) required' });
  }
  try {
    const r = await fetch(`${MCP_SERVER_URL}/run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': MCP_API_KEY,
      },
      body: JSON.stringify({ automation, params, dryRun }),
    });
    const data = await r.json().catch(() => ({ ok: false, error: 'Invalid JSON from MCP' }));
    res.status(r.status).json(data);
  } catch (e) {
    res.status(502).json({ ok: false, error: e.message });
  }
});

app.use(express.static(DIR));

app.listen(PORT, () => {
  console.log(`Brand OS running at http://localhost:${PORT}`);
  if (BRAND_OS_PROXY_KEY) {
    console.log('BRAND_OS_PROXY_KEY: required on /api/mcp/automations and /api/mcp/run');
  }
  if (!MCP_API_KEY) {
    console.warn('MCP_API_KEY not set — list/run automations disabled until configured');
  }
});
