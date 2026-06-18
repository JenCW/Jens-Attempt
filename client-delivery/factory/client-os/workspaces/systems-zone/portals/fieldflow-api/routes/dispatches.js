import { Router } from "express";
import { query, withTransaction } from "../db/client.js";
import { routeNote } from "../lib/ai-routing.js";
import { generateConfirmToken } from "../lib/tokens.js";
import { fireDispatchWebhook } from "../lib/n8n.js";
import { captureException } from "../lib/logging.js";

const router = Router();

/**
 * POST /api/dispatches/draft
 * Body: { project_id, raw_text, photo_ids?: string[] }
 * Creates a note + asks Claude for a routing suggestion. Does NOT send anything.
 */
router.post("/draft", async (req, res, next) => {
  try {
    const { project_id, raw_text, photo_ids = [] } = req.body || {};
    if (!project_id || !raw_text) {
      return res.status(400).json({ error: "project_id and raw_text are required" });
    }

    // Authorize project
    const { rows: projectRows } = await query(
      `SELECT id, name FROM projects WHERE id = $1 AND builder_id = $2`,
      [project_id, req.user.builder_id]
    );
    if (projectRows.length === 0) return res.status(404).json({ error: "Project not found" });
    const project = projectRows[0];

    // Get project trades
    const { rows: trades } = await query(
      `SELECT t.id, t.name, t.trade_category, t.phone, t.email
         FROM project_trades pt
         JOIN trades_cache t ON t.id = pt.trade_id
        WHERE pt.project_id = $1`,
      [project_id]
    );

    // AI routing with fallback baked in
    const ai = await routeNote({ rawText: raw_text, projectName: project.name, trades });

    // Persist note + attach photos
    const { rows: noteRows } = await query(
      `INSERT INTO notes (project_id, author_user_id, raw_text, cleaned_text, homeowner_visible)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, project_id, raw_text, cleaned_text, homeowner_visible, created_at`,
      [project_id, req.user.id, raw_text, ai.cleaned_text, ai.homeowner_visible]
    );
    const note = noteRows[0];

    if (photo_ids.length > 0) {
      await query(
        `UPDATE photos SET note_id = $1
          WHERE id = ANY($2::uuid[]) AND project_id = $3 AND note_id IS NULL`,
        [note.id, photo_ids, project_id]
      );
    }

    res.json({
      ok: true,
      note,
      routing: {
        suggested_trade_ids: ai.suggested_trade_ids,
        urgency: ai.urgency,
        fallback_used: ai.fallback_used,
        reason: ai.reason,
      },
      trades, // send full trade list so super can edit the selection
    });
  } catch (err) { next(err); }
});

/**
 * POST /api/dispatches/send
 * Body: { note_id, trade_ids: string[], urgency?, idempotency_key }
 * Creates the dispatch + recipients, fires n8n. Idempotent on idempotency_key.
 */
router.post("/send", async (req, res, next) => {
  try {
    const { note_id, trade_ids, urgency, idempotency_key, override_message, homeowner_visible } = req.body || {};
    if (!note_id || !Array.isArray(trade_ids) || trade_ids.length === 0 || !idempotency_key) {
      return res.status(400).json({ error: "note_id, trade_ids[], and idempotency_key are required" });
    }

    // Super may edit the AI-cleaned message or flip homeowner_visible before sending.
    if (typeof override_message === "string" && override_message.trim().length > 0) {
      await query(`UPDATE notes SET cleaned_text = $1 WHERE id = $2`, [override_message, note_id]);
    }
    if (typeof homeowner_visible === "boolean") {
      await query(`UPDATE notes SET homeowner_visible = $1 WHERE id = $2`, [homeowner_visible, note_id]);
    }

    // Idempotency: if this key already exists, return the existing dispatch.
    const { rows: existing } = await query(
      `SELECT id, note_id, project_id, status FROM dispatches WHERE idempotency_key = $1`,
      [idempotency_key]
    );
    if (existing.length > 0) {
      return res.json({ ok: true, dispatch: existing[0], idempotent_replay: true });
    }

    // Authorize note → project → builder
    const { rows: noteRows } = await query(
      `SELECT n.id, n.project_id, n.cleaned_text, n.raw_text, n.homeowner_visible, p.builder_id, p.name AS project_name
         FROM notes n
         JOIN projects p ON p.id = n.project_id
        WHERE n.id = $1`,
      [note_id]
    );
    if (noteRows.length === 0) return res.status(404).json({ error: "Note not found" });
    const note = noteRows[0];
    if (note.builder_id !== req.user.builder_id) {
      return res.status(403).json({ error: "Note not in your builder" });
    }

    // Resolve trade contacts
    const { rows: trades } = await query(
      `SELECT id, name, phone, email
         FROM trades_cache
        WHERE id = ANY($1::uuid[]) AND builder_id = $2`,
      [trade_ids, req.user.builder_id]
    );
    if (trades.length === 0) return res.status(400).json({ error: "No valid trades selected" });

    // Create dispatch + recipients in one transaction
    const { dispatch, recipients } = await withTransaction(async (client) => {
      const d = await client.query(
        `INSERT INTO dispatches (note_id, project_id, idempotency_key, ai_suggested, final_trades, urgency, approved_by, status, sent_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'sent', now())
         RETURNING id, note_id, project_id, status, sent_at`,
        [
          note.id,
          note.project_id,
          idempotency_key,
          JSON.stringify([]),
          JSON.stringify(trades.map((t) => t.id)),
          urgency || "this_week",
          req.user.id,
        ]
      );
      const dispatch = d.rows[0];

      const recipientRows = [];
      for (const t of trades) {
        const token = generateConfirmToken();
        const r = await client.query(
          `INSERT INTO dispatch_recipients
             (dispatch_id, trade_id, trade_name, phone, email, confirm_token, delivery_status)
           VALUES ($1, $2, $3, $4, $5, $6, 'queued')
           RETURNING id, trade_name, phone, email, confirm_token, delivery_status`,
          [dispatch.id, t.id, t.name, t.phone, t.email, token]
        );
        recipientRows.push(r.rows[0]);
      }
      return { dispatch, recipients: recipientRows };
    });

    // Fire n8n (SMS + email fanout). If it fails, the dispatch still exists — we log.
    try {
      await fireDispatchWebhook({
        dispatch_id: dispatch.id,
        project_id: note.project_id,
        project_name: note.project_name,
        message: note.cleaned_text || note.raw_text,
        urgency: urgency || "this_week",
        recipients: recipients.map((r) => ({
          recipient_id: r.id,
          trade_name: r.trade_name,
          phone: r.phone,
          email: r.email,
          confirm_url: `${(process.env.PUBLIC_APP_URL || "https://fieldflow.brandedandflow.com").replace(/\/$/, "")}/t/${r.confirm_token}`,
        })),
      });
    } catch (err) {
      captureException(err, { stage: "n8n_fire", dispatch_id: dispatch.id });
      // Mark all recipients as failed-to-send so super sees the banner
      await query(
        `UPDATE dispatch_recipients SET delivery_status = 'failed' WHERE dispatch_id = $1`,
        [dispatch.id]
      );
      return res.status(502).json({
        ok: false,
        error: "Dispatch saved but fanout webhook failed — super should check n8n",
        dispatch,
      });
    }

    res.json({
      ok: true,
      dispatch,
      recipients: recipients.map((r) => ({
        id: r.id,
        trade_name: r.trade_name,
        phone: r.phone,
        email: r.email,
        delivery_status: r.delivery_status,
      })),
    });
  } catch (err) { next(err); }
});

/**
 * GET /api/dispatches?project_id=...
 */
router.get("/", async (req, res, next) => {
  try {
    const projectId = req.query.project_id;
    if (!projectId) return res.status(400).json({ error: "project_id required" });

    // Authorize
    const { rows: proj } = await query(
      `SELECT id FROM projects WHERE id = $1 AND builder_id = $2`,
      [projectId, req.user.builder_id]
    );
    if (proj.length === 0) return res.status(404).json({ error: "Not found" });

    const { rows } = await query(
      `SELECT d.id, d.status, d.urgency, d.sent_at, d.created_at,
              n.cleaned_text, n.raw_text, n.homeowner_visible,
              (SELECT json_agg(json_build_object(
                'id', r.id,
                'trade_name', r.trade_name,
                'delivery_status', r.delivery_status,
                'response', r.response,
                'responded_at', r.responded_at
              )) FROM dispatch_recipients r WHERE r.dispatch_id = d.id) AS recipients
         FROM dispatches d
         JOIN notes n ON n.id = d.note_id
        WHERE d.project_id = $1
        ORDER BY d.created_at DESC
        LIMIT 50`,
      [projectId]
    );
    res.json({ ok: true, dispatches: rows });
  } catch (err) { next(err); }
});

export default router;
