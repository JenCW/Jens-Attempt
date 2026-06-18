import { Router } from "express";
import { query } from "../db/client.js";
import { authenticateHomeowner } from "../lib/auth.js";

const router = Router();

/**
 * GET /api/homeowner/projects/:projectId
 * Returns the one-page view: status line + recent homeowner-visible photos + updates.
 * Auth: must be invited to this project.
 */
router.get("/projects/:projectId", authenticateHomeowner, async (req, res, next) => {
  try {
    const { projectId } = req.params;
    const projectResult = await query(
      `SELECT p.id, p.name, p.address, p.current_status_text, p.updated_at,
              b.name AS builder_name, b.brand_color, b.logo_url
         FROM projects p
         JOIN builders b ON b.id = p.builder_id
        WHERE p.id = $1`,
      [projectId]
    );
    if (projectResult.rows.length === 0) return res.status(404).json({ error: "Not found" });

    const photosResult = await query(
      `SELECT id, url, thumbnail_url, width, height, taken_at
         FROM photos
        WHERE project_id = $1
        ORDER BY taken_at DESC
        LIMIT 60`,
      [projectId]
    );

    const updatesResult = await query(
      `SELECT n.id, n.cleaned_text, n.raw_text, n.created_at
         FROM notes n
         JOIN dispatches d ON d.note_id = n.id
        WHERE n.project_id = $1 AND n.homeowner_visible = TRUE
        GROUP BY n.id
        ORDER BY n.created_at DESC
        LIMIT 20`,
      [projectId]
    );

    res.json({
      ok: true,
      project: projectResult.rows[0],
      photos: photosResult.rows,
      updates: updatesResult.rows.map((u) => ({
        id: u.id,
        text: u.cleaned_text || u.raw_text,
        created_at: u.created_at,
      })),
    });
  } catch (err) { next(err); }
});

export default router;
