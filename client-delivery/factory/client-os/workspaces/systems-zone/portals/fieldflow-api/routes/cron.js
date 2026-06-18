import { Router } from "express";
import { query } from "../db/client.js";
import { sendNoConfirmAlert } from "../lib/email.js";
import { captureException } from "../lib/logging.js";

const router = Router();

const CRON_KEY = process.env.FIELDFLOW_CRON_KEY || "";
const AIRTABLE_TOKEN = process.env.AIRTABLE_PERSONAL_ACCESS_TOKEN || process.env.AIRTABLE_BROAD_PERSONAL_ACCESS_TOKEN || "";
const AIRTABLE_BASE = process.env.AIRTABLE_MASTER_BASE_ID || "appYXzdeB0MUlwqFN";
const AIRTABLE_TRADES_TABLE = process.env.AIRTABLE_TRADES_TABLE || "tblndMQPcCfEdqoot";

function requireCronKey(req, res, next) {
  if (!CRON_KEY) return res.status(500).json({ error: "FIELDFLOW_CRON_KEY not configured" });
  const key = req.headers["x-cron-key"] || "";
  if (key !== CRON_KEY) return res.status(401).json({ error: "Unauthorized" });
  next();
}

/**
 * POST /cron/check-no-confirm-2hr
 * Called by n8n every 10 minutes. Finds dispatches sent > 2 hours ago with at least
 * one unconfirmed recipient, and emails the super (once per dispatch).
 */
router.post("/check-no-confirm-2hr", requireCronKey, async (_req, res) => {
  try {
    const { rows: stuck } = await query(
      `SELECT d.id AS dispatch_id, d.project_id, d.approved_by,
              p.name AS project_name,
              u.email AS super_email, u.name AS super_name,
              array_agg(r.trade_name) AS pending_trades
         FROM dispatches d
         JOIN projects p ON p.id = d.project_id
         JOIN users u ON u.id = d.approved_by
         JOIN dispatch_recipients r ON r.dispatch_id = d.id
        WHERE d.sent_at < now() - interval '2 hours'
          AND d.status IN ('sent', 'partially_confirmed')
          AND r.response IS NULL
          AND NOT EXISTS (
            SELECT 1 FROM alerts a
             WHERE a.user_id = d.approved_by
               AND a.type = 'no_confirm_2hr'
               AND (a.payload->>'dispatch_id') = d.id::text
          )
        GROUP BY d.id, p.name, u.email, u.name`
    );

    for (const row of stuck) {
      try {
        await sendNoConfirmAlert({
          to: row.super_email,
          superName: row.super_name,
          dispatchId: row.dispatch_id,
          projectName: row.project_name,
          pendingTrades: row.pending_trades,
        });
        await query(
          `INSERT INTO alerts (user_id, type, payload)
           VALUES ($1, 'no_confirm_2hr', $2::jsonb)`,
          [row.approved_by, JSON.stringify({
            dispatch_id: row.dispatch_id,
            project_id: row.project_id,
            pending_trades: row.pending_trades,
          })]
        );
      } catch (err) {
        captureException(err, { stage: "no_confirm_alert", dispatch_id: row.dispatch_id });
      }
    }

    res.json({ ok: true, alerts_sent: stuck.length });
  } catch (err) {
    captureException(err, { stage: "check-no-confirm-2hr" });
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /cron/sync-trades
 * Pulls active rows from the Airtable "FieldFlow Trades" table and upserts into
 * fieldflow.trades_cache. Called by n8n every 5 minutes. Keeps Airtable as the
 * source of truth without needing a Postgres credential in n8n.
 */
router.post("/sync-trades", requireCronKey, async (_req, res) => {
  try {
    if (!AIRTABLE_TOKEN) {
      return res.status(500).json({ error: "AIRTABLE token not configured" });
    }
    let offset;
    const records = [];
    do {
      const url = new URL(`https://api.airtable.com/v0/${AIRTABLE_BASE}/${AIRTABLE_TRADES_TABLE}`);
      url.searchParams.set("filterByFormula", "{Active}=TRUE()");
      url.searchParams.set("pageSize", "100");
      if (offset) url.searchParams.set("offset", offset);
      const r = await fetch(url, {
        headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}` },
      });
      if (!r.ok) throw new Error(`Airtable ${r.status}: ${await r.text().catch(() => "")}`);
      const j = await r.json();
      records.push(...(j.records || []));
      offset = j.offset;
    } while (offset);

    let upserted = 0;
    for (const rec of records) {
      const f = rec.fields || {};
      await query(
        `INSERT INTO fieldflow.trades_cache
           (airtable_record_id, builder_id, name, contact_name, phone, email, trade_category, last_synced_at)
         VALUES ($1, (SELECT id FROM fieldflow.builders WHERE slug = $2 LIMIT 1), $3, $4, $5, $6, $7, now())
         ON CONFLICT (airtable_record_id) DO UPDATE SET
           name = EXCLUDED.name,
           contact_name = EXCLUDED.contact_name,
           phone = EXCLUDED.phone,
           email = EXCLUDED.email,
           trade_category = EXCLUDED.trade_category,
           last_synced_at = now()`,
        [
          rec.id,
          f["Builder Slug"] || "branded-flow",
          f["Name"] || "",
          f["Contact Name"] || null,
          f["Phone"] || null,
          f["Email"] || null,
          f["Trade Category"] || null,
        ]
      );
      upserted++;
    }

    res.json({ ok: true, airtable_rows: records.length, upserted });
  } catch (err) {
    captureException(err, { stage: "sync-trades" });
    res.status(500).json({ error: err.message });
  }
});

export default router;
