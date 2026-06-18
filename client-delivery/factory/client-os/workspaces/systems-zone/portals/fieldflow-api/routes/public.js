import { Router } from "express";
import { query } from "../db/client.js";
import { checkConfirmRateLimit, logConfirmAttempt } from "../lib/tokens.js";

const router = Router();

/**
 * GET /public/t/:token
 * Resolve a confirm token to a readable payload so the no-login page can render.
 * Rate-limited per IP.
 */
router.get("/t/:token", async (req, res, next) => {
  const token = req.params.token || "";
  const ip = req.ip || req.headers["x-forwarded-for"] || "unknown";
  try {
    await checkConfirmRateLimit(query, ip, token);

    const { rows } = await query(
      `SELECT r.id, r.trade_name, r.response, r.token_consumed_at, r.responded_at,
              d.id AS dispatch_id, d.project_id,
              p.name AS project_name,
              n.cleaned_text, n.raw_text
         FROM dispatch_recipients r
         JOIN dispatches d ON d.id = r.dispatch_id
         JOIN notes n ON n.id = d.note_id
         JOIN projects p ON p.id = d.project_id
        WHERE r.confirm_token = $1
        LIMIT 1`,
      [token]
    );
    await logConfirmAttempt(query, ip, token, rows.length > 0);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Invalid or expired link" });
    }
    const r = rows[0];
    res.json({
      ok: true,
      trade_name: r.trade_name,
      project_name: r.project_name,
      message: r.cleaned_text || r.raw_text,
      already_responded: !!r.response,
      response: r.response,
    });
  } catch (err) {
    if (err.status === 429) return res.status(429).json({ error: err.message });
    next(err);
  }
});

/**
 * POST /public/t/:token
 * Body: { response: 'got_it' | 'cant_do_it' }
 * Records the confirmation (one-time use).
 */
router.post("/t/:token", async (req, res, next) => {
  const token = req.params.token || "";
  const ip = req.ip || req.headers["x-forwarded-for"] || "unknown";
  const ua = req.headers["user-agent"] || "";
  const response = req.body?.response;

  if (!["got_it", "cant_do_it"].includes(response)) {
    return res.status(400).json({ error: "response must be 'got_it' or 'cant_do_it'" });
  }

  try {
    await checkConfirmRateLimit(query, ip, token);

    // One-time use: only update rows where token_consumed_at IS NULL.
    const { rows } = await query(
      `UPDATE dispatch_recipients
          SET response = $1::recipient_response,
              responded_at = now(),
              responded_ip = $2,
              responded_ua = $3,
              token_consumed_at = now()
        WHERE confirm_token = $4 AND token_consumed_at IS NULL
        RETURNING id, dispatch_id, trade_name, response`,
      [response, ip, ua, token]
    );
    await logConfirmAttempt(query, ip, token, rows.length > 0);

    if (rows.length === 0) {
      return res.status(410).json({ error: "This link has already been used or is invalid" });
    }
    const recipient = rows[0];

    // Roll dispatch status if all confirmed
    await query(
      `UPDATE dispatches SET status = CASE
          WHEN NOT EXISTS (SELECT 1 FROM dispatch_recipients WHERE dispatch_id = $1 AND response IS NULL)
            THEN 'all_confirmed'::dispatch_status
          ELSE 'partially_confirmed'::dispatch_status
         END
        WHERE id = $1`,
      [recipient.dispatch_id]
    );

    res.json({ ok: true, response: recipient.response, trade_name: recipient.trade_name });
  } catch (err) {
    if (err.status === 429) return res.status(429).json({ error: err.message });
    next(err);
  }
});

export default router;
