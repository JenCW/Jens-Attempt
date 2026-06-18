import { Router } from "express";
import { query } from "../db/client.js";

const router = Router();

/**
 * GET /api/projects
 * Lists active projects for the logged-in staff user's builder.
 */
router.get("/", async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, slug, name, address, homeowner_email, homeowner_name, current_status_text, updated_at
         FROM projects
        WHERE builder_id = $1 AND archived = FALSE
        ORDER BY updated_at DESC`,
      [req.user.builder_id]
    );
    res.json({ ok: true, projects: rows });
  } catch (err) { next(err); }
});

/**
 * GET /api/projects/:id
 */
router.get("/:id", async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, slug, name, address, homeowner_email, homeowner_name, current_status_text, updated_at
         FROM projects
        WHERE id = $1 AND builder_id = $2`,
      [req.params.id, req.user.builder_id]
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json({ ok: true, project: rows[0] });
  } catch (err) { next(err); }
});

/**
 * GET /api/projects/:id/trades
 * Returns the trades configured on this project.
 */
router.get("/:id/trades", async (req, res, next) => {
  try {
    // Authorize: project must belong to user's builder.
    const { rows: proj } = await query(
      `SELECT id FROM projects WHERE id = $1 AND builder_id = $2`,
      [req.params.id, req.user.builder_id]
    );
    if (proj.length === 0) return res.status(404).json({ error: "Not found" });

    const { rows } = await query(
      `SELECT t.id, t.name, t.contact_name, t.phone, t.email, t.trade_category
         FROM project_trades pt
         JOIN trades_cache t ON t.id = pt.trade_id
        WHERE pt.project_id = $1
        ORDER BY t.name ASC`,
      [req.params.id]
    );
    res.json({ ok: true, trades: rows });
  } catch (err) { next(err); }
});

/**
 * PATCH /api/projects/:id/status
 * Updates the one-line current_status_text shown on the homeowner page.
 */
router.patch("/:id/status", async (req, res, next) => {
  try {
    const status = String(req.body?.current_status_text || "").slice(0, 500);
    const { rows } = await query(
      `UPDATE projects SET current_status_text = $1
        WHERE id = $2 AND builder_id = $3
        RETURNING id, current_status_text`,
      [status, req.params.id, req.user.builder_id]
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json({ ok: true, project: rows[0] });
  } catch (err) { next(err); }
});

export default router;
