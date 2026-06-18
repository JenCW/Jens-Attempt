const { Pool, Client } = require('pg');

// --- Request path: app_runtime (non-owner, NOBYPASSRLS) so RLS actually enforces. ---
// Falls back to DATABASE_URL only if the app_runtime URL is unset (local dev), with a loud warning.
const appUrl = process.env.APP_RUNTIME_DATABASE_URL || process.env.DATABASE_URL;
if (!process.env.APP_RUNTIME_DATABASE_URL) {
  console.warn('[db] APP_RUNTIME_DATABASE_URL not set — falling back to DATABASE_URL. RLS will NOT enforce if that role bypasses RLS.');
}
const ssl = process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false;

const pool = new Pool({
  connectionString: appUrl,
  ssl,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('[db] Unexpected pool error:', err.message);
});

// --- Owner connection for boot-time DDL only (schema.sql). app_runtime cannot run owner DDL. ---
function ownerConnect() {
  const ownerUrl = process.env.DATABASE_URL;
  if (!ownerUrl) throw new Error('[db] DATABASE_URL (owner/migrator) not set — cannot run migrations');
  return new Client({ connectionString: ownerUrl, ssl });
}

// --- Tenant-scoped transaction. Every owned-table query runs inside one of these. ---
// SET LOCAL app.workspace_id via set_config(..., is_local=true), parameterized (no injection).
// RLS policies read current_setting('app.workspace_id', true): outside a tenant tx the GUC is
// unset → predicate is NULL → zero rows (fail closed), never a leak.
async function withTenant(workspaceId, fn) {
  if (!workspaceId) throw new Error('[db] withTenant called without a workspace id');
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT set_config($1, $2, true)', ['app.workspace_id', String(workspaceId)]);
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

// --- Boot self-test: refuse to start if the request role can bypass RLS. ---
// A bypass-capable runtime role makes RLS decorative — halt rather than run insecure.
async function assertNonBypassRole() {
  const { rows } = await pool.query(
    'SELECT current_user AS u, (SELECT rolbypassrls FROM pg_roles WHERE rolname = current_user) AS bypass'
  );
  const r = rows[0] || {};
  if (r.bypass) {
    throw new Error(`boot self-test FAILED: request role "${r.u}" has BYPASSRLS — RLS would not enforce. Refusing to start.`);
  }
  console.log(`[db] boot self-test OK: request role "${r.u}" is non-bypass; RLS will enforce.`);
}

module.exports = pool;
module.exports.withTenant = withTenant;
module.exports.ownerConnect = ownerConnect;
module.exports.assertNonBypassRole = assertNonBypassRole;
