#!/usr/bin/env node

/**
 * Branded + Flow MCP Server
 * Unified MCP + DOE execution server
 */

const path = require('path');
const fs = require('fs-extra');
const express = require('express');
const helmet = require('helmet');
const Module = require('module');
const jwt = require('jsonwebtoken');
const Database = require('./db-helper');
const { registerRetellWebhookRoutes } = require('./retell-webhook-routes');
const actionLedger = require('./lib/action-ledger');
const paramValidator = require('./lib/param-validator');

require('dotenv').config({ path: path.resolve(__dirname, '.env') });

/* ============================================
   Core App Setup
============================================ */

// CSRF is not applicable here: this server uses `X-API-Key` header auth on
// all mutating routes. Browsers don't auto-send custom headers cross-origin
// without a preflight, and the key never lives in a cookie — so the classic
// CSRF (forged form POST piggybacking on an existing session) cannot reach
// an authenticated route. Adding csurf here would require session middleware
// and form tokens for an API that has neither.
// nosemgrep: javascript.express.security.audit.express-check-csurf-middleware-usage.express-check-csurf-middleware-usage
const app = express(); // nosemgrep: javascript.express.security.audit.express-check-csurf-middleware-usage.express-check-csurf-middleware-usage
// Render / reverse proxies: correct req.protocol and req.hostname for downstream URLs (e.g. MCP SSE endpoint event).
app.set('trust proxy', 1);
// Defense-in-depth security headers. CSP disabled because this server returns
// JSON / SSE only and the MCP SSE endpoint is consumed cross-origin.
app.use(helmet({ contentSecurityPolicy: false }));
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.json());

// Sanitize user-controlled values before logging — strips CR/LF/TAB and other
// control chars so an attacker can't forge log entries or inject format
// specifiers via request data. Keeps logs greppable; clamps to 500 chars.
const safe = (v) => String(v ?? '').replace(/[\r\n\t\x00-\x1f]/g, ' ').slice(0, 500);

const PORT = process.env.PORT || 4000;

// Auto-detect PROJECT_ROOT if not set
let PROJECT_ROOT = process.env.PROJECT_ROOT;
if (!PROJECT_ROOT) {
  // Try to find project root by looking for _platform/mcps directory
  let currentDir = process.cwd();
  let found = false;
  for (let i = 0; i < 5; i++) {
    const testPath = path.join(currentDir, '_platform', 'mcps');
    try {
      if (fs.existsSync(testPath)) {
        PROJECT_ROOT = currentDir;
        found = true;
        console.log(`🔍 Auto-detected PROJECT_ROOT: ${PROJECT_ROOT}`);
        break;
      }
    } catch (e) {
      // Continue searching
    }
    const parent = path.dirname(currentDir);
    if (parent === currentDir) break; // Reached filesystem root
    currentDir = parent;
  }
  if (!found) {
    PROJECT_ROOT = process.cwd();
    console.warn(`⚠️  Could not auto-detect PROJECT_ROOT, using: ${PROJECT_ROOT}`);
  }
} else {
  console.log(`📁 Using PROJECT_ROOT from env: ${PROJECT_ROOT}`);
}

/* ============================================
   Security / Feature Flags
============================================ */

if (!process.env.MCP_API_KEYS) {
  console.error('FATAL: MCP_API_KEYS environment variable is required. Refusing to start with a default key.');
  process.exit(1);
}
const API_KEYS = process.env.MCP_API_KEYS
  .split(',')
  .map(k => k.trim())
  .filter(Boolean);

const MCP_SECRET = process.env.MCP_SECRET;
const DISPATCHER_ENABLED = !!MCP_SECRET;

console.log(`Loaded ${API_KEYS.length} MCP API key(s) (first: ${API_KEYS[0]?.slice(0, 4) || 'none'}...)`);
if (!DISPATCHER_ENABLED) {
  console.warn('⚠️  MCP_SECRET not set — dispatcher endpoints disabled');
}

/* ============================================
   Node module resolution
============================================ */

const serverNodeModulesDir = path.join(__dirname, 'node_modules');
if (fs.existsSync(serverNodeModulesDir)) {
  const existing = (process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean);
  if (!existing.includes(serverNodeModulesDir)) {
    process.env.NODE_PATH = [...existing, serverNodeModulesDir].join(path.delimiter);
    Module._initPaths();
    console.log(`📦 Added to NODE_PATH: ${serverNodeModulesDir}`);
  } else {
    console.log(`📦 NODE_PATH already includes: ${serverNodeModulesDir}`);
  }
} else {
  console.warn(`⚠️  Server node_modules not found at: ${serverNodeModulesDir}`);
}

/* ============================================
   Database Setup
============================================ */

const DATA_ROOT = process.env.DATA_ROOT || PROJECT_ROOT;
const dbPath = process.env.DB_PATH || path.join(DATA_ROOT, 'db.sqlite');
const DATABASE_URL = process.env.DATABASE_URL;

let db;

/* ============================================
   Database Schema
============================================ */

const SQLITE_SCHEMA = `
CREATE TABLE IF NOT EXISTS directives (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_type TEXT NOT NULL,
  project_id TEXT NOT NULL,
  version INTEGER NOT NULL,
  content TEXT NOT NULL,
  require_ack INTEGER DEFAULT 0,
  auto_anneal INTEGER DEFAULT 0,
  retry_config TEXT,
  fix_script TEXT,
  owner TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(task_type, project_id, version)
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  task_type TEXT NOT NULL,
  project_id TEXT NOT NULL,
  directive_id INTEGER,
  status TEXT DEFAULT 'pending',
  payload_json TEXT,
  ack_id INTEGER,
  attempts INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS acks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  token_string TEXT NOT NULL UNIQUE,
  directive_version INTEGER NOT NULL,
  answers_json TEXT,
  expires_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS task_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id TEXT NOT NULL,
  log_type TEXT NOT NULL,
  content TEXT NOT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS failures (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id TEXT NOT NULL,
  error_type TEXT NOT NULL,
  classification TEXT NOT NULL,
  stdout TEXT,
  stderr TEXT,
  attempts INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS anneal_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id TEXT NOT NULL,
  aid TEXT NOT NULL UNIQUE,
  status TEXT DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME
);

CREATE TABLE IF NOT EXISTS action_ledger (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL,
  workspace_id TEXT,
  session_id TEXT,
  input_hash TEXT,
  output_hash TEXT,
  ok INTEGER NOT NULL,
  duration_ms INTEGER NOT NULL,
  error TEXT,
  caller_ip TEXT,
  api_key_prefix TEXT,
  ts DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_action_ledger_ts ON action_ledger(ts);
CREATE INDEX IF NOT EXISTS idx_action_ledger_action ON action_ledger(action);
`;

const POSTGRES_SCHEMA = `
CREATE TABLE IF NOT EXISTS directives (
  id BIGSERIAL PRIMARY KEY,
  task_type TEXT NOT NULL,
  project_id TEXT NOT NULL,
  version INTEGER NOT NULL,
  content TEXT NOT NULL,
  require_ack BOOLEAN DEFAULT FALSE,
  auto_anneal BOOLEAN DEFAULT FALSE,
  retry_config TEXT,
  fix_script TEXT,
  owner TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(task_type, project_id, version)
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  task_type TEXT NOT NULL,
  project_id TEXT NOT NULL,
  directive_id BIGINT REFERENCES directives(id),
  status TEXT DEFAULT 'pending',
  payload_json TEXT,
  ack_id BIGINT,
  attempts INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS acks (
  id BIGSERIAL PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id),
  actor_id TEXT NOT NULL,
  token_string TEXT NOT NULL UNIQUE,
  directive_version INTEGER NOT NULL,
  answers_json TEXT,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS task_logs (
  id BIGSERIAL PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id),
  log_type TEXT NOT NULL,
  content TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS failures (
  id BIGSERIAL PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id),
  error_type TEXT NOT NULL,
  classification TEXT NOT NULL,
  stdout TEXT,
  stderr TEXT,
  attempts INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS anneal_tasks (
  id BIGSERIAL PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id),
  aid TEXT NOT NULL UNIQUE,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS action_ledger (
  id BIGSERIAL PRIMARY KEY,
  action TEXT NOT NULL,
  workspace_id TEXT,
  session_id TEXT,
  input_hash TEXT,
  output_hash TEXT,
  ok BOOLEAN NOT NULL,
  duration_ms INTEGER NOT NULL,
  error TEXT,
  caller_ip TEXT,
  api_key_prefix TEXT,
  ts TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_action_ledger_ts ON action_ledger(ts);
CREATE INDEX IF NOT EXISTS idx_action_ledger_action ON action_ledger(action);
`;

/* ============================================
   Database Init (single, awaited)
============================================ */

async function initDatabase() {
  if (!DATABASE_URL) {
    // Local dev: single SQLite file, no roles.
    db = new Database({ dbPath });
    await db.exec(SQLITE_SCHEMA);
    console.log('✅ Database initialized (sqlite)');
    return;
  }

  // ADR-001 Phase 3b: schema DDL runs as the owner/migrator; the runtime serves as app_runtime
  // (NOBYPASSRLS) so MCP can never bypass row-level security.
  const ownerDb = new Database({ databaseUrl: DATABASE_URL });
  try {
    await ownerDb.exec(POSTGRES_SCHEMA);
  } finally {
    await ownerDb.close();
  }

  const runtimeUrl = process.env.APP_RUNTIME_DATABASE_URL || DATABASE_URL;
  if (!process.env.APP_RUNTIME_DATABASE_URL) {
    console.warn('[db] APP_RUNTIME_DATABASE_URL not set — MCP runtime would bypass RLS.');
  }
  db = new Database({ databaseUrl: runtimeUrl });

  // Boot self-test: refuse to start if the runtime role can bypass RLS (fail closed).
  const who = await db
    .prepare('SELECT current_user AS u, (SELECT rolbypassrls FROM pg_roles WHERE rolname = current_user) AS bypass')
    .get();
  if (who && who.bypass) {
    throw new Error(`boot self-test FAILED: runtime role "${who.u}" has BYPASSRLS — refusing to start`);
  }
  console.log(`✅ Database initialized (DDL as owner; runtime role "${who && who.u}", non-bypass)`);
}

/* ============================================
   API Key Middleware
============================================ */

function validateApiKey(req, res, next) {
  const key = req.headers['x-api-key'] || req.query.api_key;
  if (!key) return res.status(401).json({ ok: false, error: 'Missing X-API-Key' });
  if (!API_KEYS.includes(key)) {
    return res.status(403).json({ ok: false, error: 'Invalid API key' });
  }
  next();
}

// Per-run credential issuance from the broker (ADR-001 Phase 2).
// Secrets come from bf-broker scoped to the automation being run; env reads below
// are the rollout fallback and die when vendor keys leave this service's env.
async function fetchBrokerCreds(automationName, caller) {
  const url = process.env.BROKER_URL;
  const token = process.env.BROKER_TOKEN;
  if (!url || !token) return {};
  try {
    const r = await fetch(`${url.replace(/\/$/, '')}/creds/issue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-broker-token': token },
      body: JSON.stringify({ automation: automationName || 'unknown', caller: caller || 'mcp' }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!r.ok) {
      console.error('[broker] issue failed for %s: HTTP %s', safe(automationName), r.status);
      return {};
    }
    const data = await r.json();
    if (Array.isArray(data.missing) && data.missing.length) {
      console.warn('[broker] vault missing vendors for %s: %s', safe(automationName), data.missing.join(','));
    }
    return data.creds || {};
  } catch (e) {
    console.error('[broker] unreachable for %s: %s', safe(automationName), e.message);
    return {};
  }
}

async function buildAutomationContext(automationName, caller) {
  const creds = await fetchBrokerCreds(automationName, caller);
  return {
    PROJECT_ROOT,
    creds,
    AIRTABLE_API_KEY: creds.AIRTABLE_API_KEY || process.env.AIRTABLE_API_KEY,
    AIRTABLE_MASTER_BASE_ID: process.env.AIRTABLE_MASTER_BASE_ID,
    AIRTABLE_ENZO_BASE_ID: process.env.AIRTABLE_ENZO_BASE_ID,
    RESEND_API_KEY: creds.RESEND_API_KEY || process.env.RESEND_API_KEY,
    DEFAULT_FROM_EMAIL: process.env.DEFAULT_FROM_EMAIL,
    TWILIO_ACCOUNT_SID: creds.TWILIO_ACCOUNT_SID || process.env.TWILIO_ACCOUNT_SID,
    TWILIO_AUTH_TOKEN: creds.TWILIO_AUTH_TOKEN || process.env.TWILIO_AUTH_TOKEN,
    TWILIO_FROM_PHONE: process.env.TWILIO_FROM_PHONE,
    N8N_URL: process.env.N8N_URL,
    N8N_API_KEY: creds.N8N_API_KEY || process.env.N8N_API_KEY,
  };
}

/* ============================================
   Routes
============================================ */

// Root - friendly message (no auth)
app.get('/', (req, res) => {
  res.json({
    name: 'Branded + Flow MCP Server',
    purpose: 'Execution tools only. Memory lives on BF-Signal (bf-context-stream.onrender.com).',
    status: 'running',
    endpoints: {
      health: 'GET /health',
      lead: 'POST /lead (public — all client website forms)',
      retellEndOfCall:
        'POST /webhooks/retell/end-of-call-report (Retell webhook — optional X-Retell-Webhook-Secret if RETELL_WEBHOOK_SECRET set)',
      automations: 'GET /automations (requires X-API-Key)',
      run: 'POST /run (requires X-API-Key)',
      mcp: 'GET /mcp (discovery), GET /mcp/sse + POST /mcp/message (MCP over SSE, requires X-API-Key)'
    }
  });
});

/* ============================================
   Health
============================================ */

app.get('/health', async (_, res) => {
  res.json({
    ok: true,
    dispatcher: DISPATCHER_ENABLED,
    dialect: db?.dialect,
    uptime: process.uptime()
  });
});

/* ============================================
   Automations
============================================ */

const automations = {};
const automationSources = {};

async function loadAutomations() {
  console.log(`📁 PROJECT_ROOT: ${PROJECT_ROOT}`);
  console.log(`📁 process.cwd(): ${process.cwd()}`);
  console.log(`📁 __dirname: ${__dirname}`);

  // MCP automations may live in two places:
  //   1. _platform/mcps/           — cross-phase / shared automations (lead intake, Airtable helpers, etc.)
  //   2. client-delivery/factory/workspaces/<phase>/tools/  — phase-specific automations owned by that workspace
  // Each workspace is self-contained: its directive, skill, and tools all live inside the workspace folder.
  const scanDirs = [
    path.join(PROJECT_ROOT, '_platform', 'mcps'),
  ];

  const workspacesRoot = path.join(PROJECT_ROOT, 'client-delivery', 'factory', 'workspaces');
  if (await fs.pathExists(workspacesRoot)) {
    const wsEntries = await fs.readdir(workspacesRoot, { withFileTypes: true });
    for (const entry of wsEntries) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith('_') || entry.name.startsWith('.')) continue;
      const toolsDir = path.join(workspacesRoot, entry.name, 'tools');
      if (await fs.pathExists(toolsDir)) scanDirs.push(toolsDir);
    }
  }

  // Server folder "automations/" must not contain callable automations.
  const serverDir = path.join(__dirname, 'automations');
  if (await fs.pathExists(serverDir)) {
    const serverFiles = (await fs.readdir(serverDir)).filter(f => f.endsWith('.js'));
    if (serverFiles.length > 0) {
      throw new Error(
        [
          'Invalid MCP server state: _platform/mcp-server/automations contains .js files.',
          'Callable MCP automations must live in _platform/mcps/ or a workspace tools/ folder.',
          'Move these files and redeploy:',
          ...serverFiles.map(f => `- ${f}`)
        ].join('\n')
      );
    }
  }

  for (const dir of scanDirs) {
    if (!await fs.pathExists(dir)) {
      console.warn(`⚠️  Automation directory not found (skipping): ${dir}`);
      continue;
    }
    const label = dir.startsWith(path.join(PROJECT_ROOT, 'client-delivery', 'factory'))
      ? `workspace:${path.basename(path.dirname(dir))}`
      : 'project';
    console.log(`📁 Loading automations from: ${dir} (${label})`);
    const files = (await fs.readdir(dir)).filter(f => f.endsWith('.js'));
    for (const f of files) {
      try {
        const filePath = path.join(dir, f);
        const name = path.basename(f, '.js');
        if (automations[name]) {
          console.warn(`⚠️  Automation name collision for "${name}" — ${automationSources[name]} wins; ignoring ${label}/${f}`);
          continue;
        }
        const mod = require(filePath);
        automations[name] = mod;
        automationSources[name] = label;
        console.log(`✅ Loaded automation: ${name} (${label})`);
      } catch (error) {
        console.error('❌ Failed to load automation %s: %s', safe(f), safe(error.message));
        if (error.code === 'MODULE_NOT_FOUND') {
          console.error('   Missing module: %s', safe(error.message.match(/Cannot find module '([^']+)'/)?.[1] || 'unknown'));
        }
        console.error('   Stack: %s', safe(error.stack));
      }
    }
  }

  console.log(`✅ Loaded ${Object.keys(automations).length} automation(s) total`);
}

app.get('/automations', validateApiKey, (req, res) => {
  res.json({
    ok: true,
    automations: Object.keys(automations).map(name => ({
      name,
      description: automations[name].description,
      params: automations[name].params,
      source: automationSources[name]
    })),
    debug: {
      projectRoot: PROJECT_ROOT,
      automationCount: Object.keys(automations).length,
      automationNames: Object.keys(automations).sort()
    }
  });
});

app.post('/run', validateApiKey, async (req, res) => {
  const t0 = Date.now();
  const { automation, params = {}, dryRun = false } = req.body || {};
  const callerIp = (req.ip || req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() || null;
  const apiKey = req.headers['x-api-key'];
  const apiKeyPrefix = apiKey ? String(apiKey).slice(0, 8) : null;
  const mode = paramValidator.getMode();

  let ok = false;
  let errorMsg = null;
  let result = null;

  try {
    if (!automations[automation]) {
      errorMsg = 'Automation not found';
      return res.status(404).json({ ok: false, error: errorMsg });
    }

    if (dryRun) {
      ok = true;
      return res.json({ ok: true, dryRun: true, automation });
    }

    // Step 2 — the doorman. Validate params against the automation's declared spec.
    if (mode !== 'off') {
      const spec = automations[automation].params;
      const { ok: paramsOk, errors } = paramValidator.validateParams(spec, params);
      if (!paramsOk) {
        const summary = errors.map((e) => `${e.field}: ${e.reason}`).join('; ');
        if (mode === 'strict') {
          errorMsg = `param validation failed — ${summary}`;
          console.error('🚫 /run %s: %s', safe(automation), safe(errorMsg));
          return res.status(422).json({ ok: false, error: 'param validation failed', errors });
        }
        // warn mode — log + continue
        console.warn('⚠️  /run %s: param validation WARN — %s', safe(automation), safe(summary));
      }
    }

    const context = await buildAutomationContext(automation, `mcp:/run:${apiKeyPrefix || 'unknown'}`);
    result = await automations[automation].execute(params, context);
    ok = true;

    // action_taken enforcement (Phase 1 of the directive).
    // Empty = "the executor did nothing" → treat as failure in strict mode, warn otherwise.
    if (mode !== 'off' && !paramValidator.hasActionTaken(result)) {
      if (mode === 'strict') {
        ok = false;
        errorMsg = 'executor returned empty action_taken';
        console.error('🚫 /run %s: %s', safe(automation), safe(errorMsg));
        return res.status(500).json({ ok: false, error: errorMsg, result });
      }
      console.warn('⚠️  /run %s: missing action_taken in result (warn mode)', safe(automation));
    }

    res.json({ ok: true, result });
  } catch (error) {
    console.error('❌ Error executing automation "%s": %s', safe(automation), safe(error && error.stack || error));
    errorMsg = error.message || 'Automation execution failed';
    res.status(500).json({
      ok: false,
      error: errorMsg,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    });
  } finally {
    // Step 1 — the logbook. Best-effort, never blocks or throws.
    actionLedger.record(db, {
      action: automation,
      params,
      result,
      ok,
      error: errorMsg,
      durationMs: Date.now() - t0,
      callerIp,
      apiKeyPrefix,
      workspaceId: (params && params.workspace_id) || null,
      sessionId: (params && params.session_id) || null,
    });
  }
});

/* ============================================
   Dispatcher (JWT-gated)
============================================ */

if (DISPATCHER_ENABLED) {
  app.post('/tasks', validateApiKey, async (req, res) => {
    res.json({ ok: true, message: 'Dispatcher active' });
  });
} else {
  console.warn('⚠️  Dispatcher routes not registered');
}

/* ============================================
   MCP SSE — memory tools (Cursor + web MCP clients)
   GET /mcp/sse, POST /mcp/message, GET /mcp (discovery).
   Validates X-API-Key via MCP_API_KEYS. Tool calls proxy to BF-Signal — set
   BF_MEMORY_API_KEY (+ optional BF_MEMORY_API_URL) on Render or executeTool fails.
============================================ */
const setupMcpSseRoutes = require('./memory-mcp-sse');
setupMcpSseRoutes(app, validateApiKey);

/* ============================================
   Startup (order matters)
============================================ */

async function start() {
  await initDatabase();
  await loadAutomations();

  registerRetellWebhookRoutes(app, { automations, buildAutomationContext });

  app.listen(PORT, () => {
    console.log(`🚀 MCP Server running on port ${PORT}`);
  });
}

start().catch(err => {
  console.error('❌ Startup failure:', err);
  process.exit(1);
});
