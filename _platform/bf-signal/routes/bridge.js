/**
 * Bridge Routes — BF Agent Bridge v0.1
 *
 * Claude Code <-> ChatGPT relay over BF-Signal. Two endpoints:
 *   POST /bridge/message   — send a message to the other side
 *   GET  /bridge/inbox     — read pending messages addressed to me, mark delivered
 *
 * Auth: x-bf-api-key header via requireRole('executor', 'propose', 'admin').
 *       Per-actor tokens supplied via BF_API_KEYS_JSON.
 *
 * v0.1 scope: send + read. No approval flow, no threading, no ACK, no
 * attachments. v0.2 adds those.
 */

const express = require("express");
const pool = require("../db/client");
const { requireRole } = require("../middleware/auth");

const router = express.Router();
const writeAuth = requireRole("executor", "propose", "admin");

const VALID_ACTORS = new Set(["claude", "chatgpt", "jen"]);

function actorList() {
  return Array.from(VALID_ACTORS).join(", ");
}

// POST /bridge/message — send a message
router.post("/bridge/message", writeAuth, async (req, res) => {
  const { from, to, body } = req.body || {};

  if (!from || !VALID_ACTORS.has(from)) {
    return res
      .status(400)
      .json({ ok: false, error: `from must be one of: ${actorList()}` });
  }
  if (!to || !VALID_ACTORS.has(to)) {
    return res
      .status(400)
      .json({ ok: false, error: `to must be one of: ${actorList()}` });
  }
  if (typeof body !== "string" || body.trim() === "") {
    return res
      .status(400)
      .json({ ok: false, error: "body is required (non-empty string)" });
  }

  try {
    const { rows } = await pool.query(
      `
      INSERT INTO bfcs.bridge_messages (from_actor, to_actor, body, status)
      VALUES ($1, $2, $3, 'pending')
      RETURNING id, from_actor AS "from", to_actor AS "to", status, created_at
    `,
      [from, to, body],
    );

    res.status(201).json({ ok: true, message: rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// GET /bridge/inbox?to=<actor> — read pending messages for that actor and
// flip them to delivered in the same transaction so a second poll returns nothing.
router.get("/bridge/inbox", writeAuth, async (req, res) => {
  const to = (req.query.to || "").toString().toLowerCase();

  if (!to || !VALID_ACTORS.has(to)) {
    return res
      .status(400)
      .json({
        ok: false,
        error: `?to=<actor> required, must be one of: ${actorList()}`,
      });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(
      `
      SELECT id, from_actor AS "from", to_actor AS "to", body, status, created_at
      FROM bfcs.bridge_messages
      WHERE to_actor = $1 AND status = 'pending'
      ORDER BY created_at ASC
      LIMIT 50
    `,
      [to],
    );

    if (rows.length > 0) {
      const ids = rows.map((r) => r.id);
      await client.query(
        `
        UPDATE bfcs.bridge_messages
        SET status = 'delivered', delivered_at = now()
        WHERE id = ANY($1::uuid[])
      `,
        [ids],
      );
    }

    await client.query("COMMIT");
    res.json({ ok: true, messages: rows });
  } catch (err) {
    await client.query("ROLLBACK");
    res.status(500).json({ ok: false, error: err.message });
  } finally {
    client.release();
  }
});

module.exports = router;
