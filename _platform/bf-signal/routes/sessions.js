const express = require('express');
const pool = require('../db/client');
const { requireRole } = require('../middleware/auth');

const router = express.Router();

const auth = requireRole('read_only', 'executor', 'propose', 'admin');
const writeAuth = requireRole('executor', 'propose', 'admin');

// POST /session/wrap — write session handoff (called by /wrap command).
// Auth: x-bf-api-key header (executor/propose/admin) — it's a write.
//
// Body shape:
//   {
//     topic:        'short slug describing what this session worked on',
//     branch:       'feat/whatever',
//     status:       'open' | 'closed',   // optional — defaults to 'closed'
//     completed:    [...],
//     next_session: 'one-line concrete next step',
//     lessons:      [...],
//     contract:     {...} | null
//   }
//
// Semantics for status='closed' on a branch that already has an open row:
//   The previous open row for that branch is marked 'superseded' (audit trail kept),
//   and the new 'closed' row is inserted. /sessions/open will only show 'open' rows.
router.post('/session/wrap', writeAuth, async (req, res) => {
  const {
    topic = null,
    branch = null,
    status = 'closed',
    completed,
    next_session,
    lessons,
    contract,
  } = req.body;

  if (!next_session) {
    return res.status(400).json({ ok: false, error: 'next_session is required' });
  }

  if (!['open', 'closed'].includes(status)) {
    return res.status(400).json({ ok: false, error: "status must be 'open' or 'closed'" });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // If closing a thread on a branch that has an existing 'open' row,
    // mark that row 'superseded' so /sessions/open stays accurate.
    if (status === 'closed' && branch) {
      await client.query(`
        UPDATE bfcs.session_wraps
        SET status = 'superseded'
        WHERE branch = $1 AND status = 'open'
      `, [branch]);
    }

    const { rows } = await client.query(`
      INSERT INTO bfcs.session_wraps
        (topic, branch, status, completed, next_session, lessons, contract)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, topic, branch, status, created_at
    `, [
      topic,
      branch,
      status,
      JSON.stringify(completed || []),
      next_session,
      JSON.stringify(lessons || []),
      contract ? JSON.stringify(contract) : null,
    ]);

    await client.query('COMMIT');
    res.status(201).json({ ok: true, wrap: rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ ok: false, error: err.message });
  } finally {
    client.release();
  }
});

// GET /sessions/open — every in-flight thread (status='open'), newest first.
// Replaces /session/last-wrap for the /prime command — surfaces ALL open work,
// not just the most recently closed thread.
router.get('/sessions/open', auth, async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT id, topic, branch, status, completed, next_session, lessons, contract, created_at
      FROM bfcs.session_wraps
      WHERE status = 'open'
      ORDER BY created_at DESC
    `);
    res.json({ ok: true, count: rows.length, sessions: rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

function parseSinceParam(sinceParam) {
  const shorthandMatch = sinceParam.match(/^(\d+)([hdw])$/);
  if (shorthandMatch) {
    const num = parseInt(shorthandMatch[1], 10);
    const unit = shorthandMatch[2];
    const hoursPerUnit = { h: 1, d: 24, w: 168 };
    const offsetMs = num * hoursPerUnit[unit] * 60 * 60 * 1000;
    return new Date(Date.now() - offsetMs).toISOString();
  }

  const parsed = new Date(sinceParam);
  if (isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString();
}

function parseStatusFilter(statusParam) {
  if (!statusParam || statusParam === 'closed') {
    return ['closed'];
  }
  if (statusParam === 'all') {
    return null;
  }
  return statusParam.split(',').map((s) => s.trim()).filter(Boolean);
}

async function getRecentSessions(req, res) {
  const sinceParam = req.query.since || '24h';
  const statusParam = req.query.status || 'closed';
  const sinceTimestamp = parseSinceParam(sinceParam);

  if (!sinceTimestamp) {
    return res.status(400).json({
      ok: false,
      error: `'since' must be shorthand like '24h'/'3d'/'1w' or an ISO 8601 timestamp. Got: '${sinceParam}'`,
    });
  }

  const statuses = parseStatusFilter(statusParam);
  if (statuses && statuses.some((s) => !['open', 'closed', 'superseded'].includes(s))) {
    return res.status(400).json({
      ok: false,
      error: "status must be 'closed' (default), 'all', or comma-separated open|closed|superseded",
    });
  }

  try {
    const params = [sinceTimestamp];
    let statusClause = '';
    if (statuses) {
      params.push(statuses);
      statusClause = `AND status = ANY($${params.length})`;
    }

    const { rows } = await pool.query(`
      SELECT id, topic, branch, status, completed, next_session, lessons, contract, created_at
      FROM bfcs.session_wraps
      WHERE created_at >= $1
      ${statusClause}
      ORDER BY created_at DESC
    `, params);

    res.json({
      ok: true,
      since: sinceTimestamp,
      window: sinceParam,
      status: statusParam,
      count: rows.length,
      sessions: rows,
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
}

// GET /sessions/recent?since=<window>&status=<filter>
// GET /session/recent  — alias (matches /session/wrap naming)
//
// Cross-agent view: closed wraps in the time window, newest first.
// /prime uses this for "recent activity since you last opened anything."
// Open threads stay on GET /sessions/open.
//
// Query params:
//   since  — '24h' / '12h' / '3d' / '1w' or ISO 8601 (default: '24h')
//   status — 'closed' (default), 'all', or comma-separated open|closed|superseded
router.get('/sessions/recent', auth, getRecentSessions);
router.get('/session/recent', auth, getRecentSessions);

// GET /sessions/:id — single session detail by id.
router.get('/sessions/:id', auth, async (req, res) => {
  const { id } = req.params;
  try {
    const { rows } = await pool.query(`
      SELECT * FROM bfcs.session_wraps WHERE id = $1
    `, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ ok: false, error: 'not found' });
    }
    res.json({ ok: true, session: rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// GET /session/last-wrap — DEPRECATED. Kept for legacy callers (none in this repo).
// Prefer /sessions/open. Returns the most recent wrap regardless of status.
router.get('/session/last-wrap', auth, async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT * FROM bfcs.session_wraps
      ORDER BY created_at DESC
      LIMIT 1
    `);

    if (rows.length === 0) {
      return res.json({ ok: true, wrap: null });
    }

    res.json({ ok: true, wrap: rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

module.exports = router;
