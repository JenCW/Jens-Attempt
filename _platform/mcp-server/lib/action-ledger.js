/**
 * action-ledger.js
 *
 * Step 1 of the governance-enforcement plan: the logbook.
 *
 * Writes one row per executor invocation to the `action_ledger` table.
 * Best-effort — never blocks the response, never throws; logs failures to stderr.
 *
 * Row shape: { action, workspace_id?, session_id?, input_hash, output_hash?,
 *              ok, duration_ms, error?, caller_ip?, api_key_prefix?, ts }
 *
 * Input and output are stored as short sha256 prefixes (privacy + index size).
 * Raw params/results are never persisted by this module.
 */
'use strict';

const crypto = require('crypto');

function sha256Short(s) {
  return crypto.createHash('sha256').update(String(s ?? '')).digest('hex').slice(0, 16);
}

function safeStringify(obj) {
  try { return JSON.stringify(obj); } catch (_) { return String(obj); }
}

function scrubError(err) {
  if (!err) return null;
  return String(err.message || err).slice(0, 500);
}

async function record(db, entry) {
  if (!db || typeof db.prepare !== 'function') return;
  try {
    const row = {
      action: String(entry.action || 'unknown').slice(0, 100),
      workspace_id: entry.workspaceId ? String(entry.workspaceId).slice(0, 100) : null,
      session_id: entry.sessionId ? String(entry.sessionId).slice(0, 100) : null,
      input_hash: sha256Short(safeStringify(entry.params ?? {})),
      output_hash: entry.ok ? sha256Short(safeStringify(entry.result ?? {})) : null,
      ok: !!entry.ok,
      duration_ms: Math.max(0, Math.round(entry.durationMs || 0)),
      error: entry.ok ? null : scrubError(entry.error),
      caller_ip: entry.callerIp ? String(entry.callerIp).slice(0, 64) : null,
      api_key_prefix: entry.apiKeyPrefix ? String(entry.apiKeyPrefix).slice(0, 12) : null,
    };

    // SQLite stores booleans as INTEGER. Normalize once here so the single SQL
    // statement works on both dialects.
    const okParam = db.dialect === 'postgres' ? row.ok : (row.ok ? 1 : 0);

    await db.prepare(
      `INSERT INTO action_ledger
        (action, workspace_id, session_id, input_hash, output_hash,
         ok, duration_ms, error, caller_ip, api_key_prefix)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      row.action,
      row.workspace_id,
      row.session_id,
      row.input_hash,
      row.output_hash,
      okParam,
      row.duration_ms,
      row.error,
      row.caller_ip,
      row.api_key_prefix
    );
  } catch (e) {
    console.error('[action-ledger] record failed:', e.message);
  }
}

module.exports = { record, sha256Short };
