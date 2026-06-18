import pg from "pg";

const { Pool } = pg;

// Request path: app_runtime (non-owner, NOBYPASSRLS) so RLS enforces.
// Falls back to DATABASE_URL (owner) only if the app_runtime URL is unset, with a loud warning.
const connectionString =
  process.env.APP_RUNTIME_DATABASE_URL || process.env.DATABASE_URL;
if (!connectionString) {
  console.error("ERROR: APP_RUNTIME_DATABASE_URL or DATABASE_URL is required");
  process.exit(1);
}
if (!process.env.APP_RUNTIME_DATABASE_URL) {
  console.warn(
    "[db] APP_RUNTIME_DATABASE_URL not set — falling back to DATABASE_URL (owner). RLS will NOT enforce if that role bypasses RLS."
  );
}

export const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// Tables live in the `fieldflow` schema and queries are unqualified. Neon's pooled
// endpoint rejects a `search_path` startup option, so set it per-connection instead.
pool.on("connect", (client) => {
  client.query("SET search_path = fieldflow, public").catch((err) => {
    console.error("[db] failed to set search_path:", err.message);
  });
});

pool.on("error", (err) => {
  console.error("pg pool error:", err.message);
});

// Boot self-test — fail LOUD at startup instead of silently degrading at runtime.
// Catches the two ways proposals can silently break:
//   1. request role can bypass RLS (silent posture downgrade — the MCP regression pattern), and
//   2. the fieldflow schema isn't resolvable on search_path, so `documents` 500s on every read
//      (the 2026-06-14 outage). On Neon's pooled endpoint the per-connection SET search_path does
//      not persist across transactions, so a regression to the pooled URL trips this check.
export async function assertSecurePosture() {
  const { rows } = await pool.query(
    "SELECT current_user AS u, (SELECT rolbypassrls FROM pg_roles WHERE rolname = current_user) AS bypass"
  );
  const r = rows[0] || {};
  if (r.bypass) {
    throw new Error(
      `boot self-test FAILED: request role "${r.u}" has BYPASSRLS — running as owner, not app_runtime. Refusing to start.`
    );
  }
  const reg = await pool.query("SELECT to_regclass('documents') AS t");
  if (!reg.rows[0].t) {
    throw new Error(
      'boot self-test FAILED: "documents" not resolvable on search_path (fieldflow schema unreachable — likely a regression to the pooled endpoint). Refusing to start.'
    );
  }
  console.log(`[db] boot self-test OK: role "${r.u}" is non-bypass; documents resolvable on search_path.`);
}

export async function query(text, params) {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  if (duration > 1000) {
    console.warn(`slow query (${duration}ms):`, text.slice(0, 80));
  }
  return res;
}

// Tenant-scoped transaction (ADR-001 H1b). Opens a transaction, sets app.workspace_id LOCAL
// to it (so the RLS tenant_isolation policy on the proposals tables resolves to this tenant),
// runs fn(client), and COMMITs — or ROLLBACKs on error. Every query touching documents /
// document_event_deliveries / document_handoffs MUST go through here once RLS is enabled
// (migration 004); a bare pool.query has no app.workspace_id set and sees zero rows.
//
//   await withTenant(workspaceId, async (db) => {
//     const { rows } = await db.query("SELECT * FROM documents WHERE slug = $1", [slug]);
//     return rows[0];
//   });
export async function withTenant(workspaceId, fn) {
  if (!workspaceId) {
    throw new Error("withTenant: workspaceId is required (refusing to run unscoped)");
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // set_config(..., is_local = true) scopes the GUC to this transaction only.
    await client.query("SELECT set_config('app.workspace_id', $1, true)", [String(workspaceId)]);
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    try { await client.query("ROLLBACK"); } catch { /* connection already broken */ }
    throw err;
  } finally {
    client.release();
  }
}

// ADR-001 H1b: branded+Flow is the sole (tenant-zero) tenant today, so every proposals query
// runs scoped to this workspace. When a second tenant lands, callers must derive the workspace
// from the authenticated principal (admin key -> workspace) / the slug (public links) instead.
export const PROPOSALS_TENANT_ID =
  process.env.PROPOSALS_TENANT_ID || "0d16948a-223f-48cc-9eaf-73c8c5a26f42";

// Drop-in tenant-scoped replacement for query(): runs one statement inside a withTenant tx so
// the RLS tenant_isolation policy resolves. Every read/write of documents /
// document_event_deliveries / document_handoffs MUST go through this (a bare pool query has no
// app.workspace_id set and, under RLS, sees zero rows / fails WITH CHECK).
export const tquery = (text, params) =>
  withTenant(PROPOSALS_TENANT_ID, (db) => db.query(text, params));
