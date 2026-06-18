import { Router } from "express";
import { query } from "../db/client.js";

const router = Router();

/**
 * GET /api/alerts
 * Lists alerts for the current user (unread first, newest to oldest).
 */
router.get("/", async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, type, payload, read_at, created_at
         FROM alerts
        WHERE user_id = $1
        ORDER BY (read_at IS NULL) DESC, created_at DESC
        LIMIT 50`,
      [req.user.id]
    );
    res.json({ ok: true, alerts: rows });
  } catch (err) { next(err); }
});

/**
 * POST /api/alerts/:id/read — mark read
 */
router.post("/:id/read", async (req, res, next) => {
  try {
    await query(
      `UPDATE alerts SET read_at = now() WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );
    res.json({ ok: true });
  } catch (err) { next(err); }
});

export default router;
