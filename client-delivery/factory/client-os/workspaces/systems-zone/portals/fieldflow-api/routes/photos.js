import { Router } from "express";
import { query } from "../db/client.js";

const router = Router();

/**
 * POST /api/photos
 * Body: { project_id, url, thumbnail_url, width?, height?, bytes? }
 * The frontend already uploaded the photo to Netlify Blobs (with EXIF stripped)
 * and pushes just the URL metadata here. This endpoint is record-only.
 */
router.post("/", async (req, res, next) => {
  try {
    const { project_id, url, thumbnail_url, width, height, bytes } = req.body || {};
    if (!project_id || !url) {
      return res.status(400).json({ error: "project_id and url required" });
    }

    const proj = await query(
      `SELECT id FROM projects WHERE id = $1 AND builder_id = $2`,
      [project_id, req.user.builder_id]
    );
    if (proj.rows.length === 0) return res.status(404).json({ error: "Project not found" });

    const ins = await query(
      `INSERT INTO photos (project_id, url, thumbnail_url, width, height, bytes, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, project_id, url, thumbnail_url, width, height, taken_at`,
      [project_id, url, thumbnail_url || url, width || null, height || null, bytes || null, req.user.id]
    );
    res.json({ ok: true, photo: ins.rows[0] });
  } catch (err) { next(err); }
});

/**
 * GET /api/photos?project_id=...  (staff read)
 */
router.get("/", async (req, res, next) => {
  try {
    const projectId = req.query.project_id;
    if (!projectId) return res.status(400).json({ error: "project_id required" });

    const proj = await query(
      `SELECT id FROM projects WHERE id = $1 AND builder_id = $2`,
      [projectId, req.user.builder_id]
    );
    if (proj.rows.length === 0) return res.status(404).json({ error: "Not found" });

    const list = await query(
      `SELECT id, url, thumbnail_url, width, height, taken_at
         FROM photos
        WHERE project_id = $1
        ORDER BY taken_at DESC
        LIMIT 200`,
      [projectId]
    );
    res.json({ ok: true, photos: list.rows });
  } catch (err) { next(err); }
});

export default router;
