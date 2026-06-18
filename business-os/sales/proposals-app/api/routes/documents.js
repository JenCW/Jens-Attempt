import { Router } from "express";
import { tquery as q } from "../db/client.js";
import { generateSlug } from "../lib/slug.js";
import { sendDocumentLink } from "../lib/email.js";
import { deliverProposalEvent, isSupportedProposalEvent } from "../lib/events.js";
import { triggerProposalHandoff } from "../lib/onboarding-handoff.js";

const router = Router();

// ADR-001 H1b: q() = tenant-scoped query (runs inside a withTenant tx so RLS resolves).
async function loadDocument(documentId) {
  const { rows } = await q("SELECT * FROM documents WHERE id = $1", [documentId]);
  return rows[0] || null;
}

// List documents — GET /admin/documents?type=proposal&status=sent
router.get("/", async (req, res) => {
  try {
    const conditions = [];
    const params = [];

    if (req.query.type) {
      params.push(req.query.type);
      conditions.push(`type = $${params.length}`);
    }
    if (req.query.status) {
      params.push(req.query.status);
      conditions.push(`status = $${params.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const { rows } = await q(
      `SELECT id, slug, type, status, client_name, client_email, client_company,
              client_id, title, total_amount, deposit_amount, created_at, sent_at, viewed_at,
              view_count, signed_at, paid_at
       FROM documents
       ${where}
       ORDER BY created_at DESC`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error("GET /admin/documents:", err);
    res.status(500).json({ error: err.message });
  }
});

// Get single document — GET /admin/documents/:id
router.get("/:id", async (req, res) => {
  try {
    const { rows } = await q(
      "SELECT * FROM documents WHERE id = $1",
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error("GET /admin/documents/:id:", err);
    res.status(500).json({ error: err.message });
  }
});

// Create document — POST /admin/documents
router.post("/", async (req, res) => {
  try {
    const {
      type = "proposal",
      client_name,
      client_email,
      client_company,
      client_phone,
      client_id,
      airtable_record_id,
      title,
      intro,
      sections = [],
      phases = [],
      terms,
      total_amount = 0,
      deposit_amount = 0,
      internal_notes,
    } = req.body;

    if (!client_name || !client_email || !title) {
      return res.status(400).json({ error: "client_name, client_email, and title are required" });
    }

    const slug = await generateSlug();

    const { rows } = await q(
      `INSERT INTO documents
         (slug, type, client_name, client_email, client_company, client_phone,
          client_id, airtable_record_id, title, intro, sections, phases, terms,
          total_amount, deposit_amount, internal_notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
       RETURNING *`,
      [
        slug, type, client_name, client_email, client_company, client_phone,
        client_id || null, airtable_record_id, title, intro,
        JSON.stringify(sections), JSON.stringify(phases),
        terms, total_amount, deposit_amount, internal_notes,
      ]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("POST /admin/documents:", err);
    res.status(500).json({ error: err.message });
  }
});

// Update document — PATCH /admin/documents/:id
router.patch("/:id", async (req, res) => {
  try {
    const allowed = [
      "type", "client_name", "client_email", "client_company", "client_phone",
      "client_id", "airtable_record_id", "title", "intro", "sections", "phases", "terms",
      "total_amount", "deposit_amount", "internal_notes",
    ];

    const updates = [];
    const params = [];

    for (const key of allowed) {
      if (key in req.body) {
        params.push(
          key === "sections" || key === "phases"
            ? JSON.stringify(req.body[key])
            : req.body[key]
        );
        updates.push(`${key} = $${params.length}`);
      }
    }

    if (!updates.length) {
      return res.status(400).json({ error: "No valid fields to update" });
    }

    params.push(req.params.id);
    const { rows } = await q(
      `UPDATE documents SET ${updates.join(", ")} WHERE id = $${params.length} RETURNING *`,
      params
    );
    if (!rows.length) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error("PATCH /admin/documents/:id:", err);
    res.status(500).json({ error: err.message });
  }
});

// Soft-delete — DELETE /admin/documents/:id
router.delete("/:id", async (req, res) => {
  try {
    const { rows } = await q(
      "UPDATE documents SET status = 'archived' WHERE id = $1 RETURNING id",
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: "Not found" });
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /admin/documents/:id:", err);
    res.status(500).json({ error: err.message });
  }
});

// Send to client — POST /admin/documents/:id/send
router.post("/:id/send", async (req, res) => {
  try {
    const { rows } = await q(
      "UPDATE documents SET status = 'sent', sent_at = now() WHERE id = $1 AND status = 'draft' RETURNING *",
      [req.params.id]
    );

    if (!rows.length) {
      // Already sent or not found — get current state
      const current = await q("SELECT * FROM documents WHERE id = $1", [req.params.id]);
      if (!current.rows.length) return res.status(404).json({ error: "Not found" });
      const doc = current.rows[0];
      // Re-send is allowed (idempotent)
      await sendDocumentLink(doc);
      return res.json({ ok: true, doc });
    }

    const doc = rows[0];
    await sendDocumentLink(doc);
    res.json({ ok: true, doc });
  } catch (err) {
    console.error("POST /admin/documents/:id/send:", err);
    res.status(500).json({ error: err.message });
  }
});

// Convert proposal → contract — POST /admin/documents/:id/convert
router.post("/:id/convert", async (req, res) => {
  try {
    const { rows: srcRows } = await q(
      "SELECT * FROM documents WHERE id = $1 AND type = 'proposal'",
      [req.params.id]
    );
    if (!srcRows.length) {
      return res.status(404).json({ error: "Proposal not found" });
    }

    const src = srcRows[0];
    const slug = await generateSlug();

    const { rows } = await q(
      `INSERT INTO documents
         (slug, type, status, client_name, client_email, client_company, client_phone,
          client_id, airtable_record_id, title, intro, sections, phases, terms,
          total_amount, deposit_amount, converted_from_id)
       VALUES ($1,'contract','draft',$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
       RETURNING *`,
      [
        slug, src.client_name, src.client_email, src.client_company, src.client_phone,
        src.client_id,
        src.airtable_record_id,
        `Contract — ${src.title}`,
        src.intro, JSON.stringify(src.sections), JSON.stringify(src.phases),
        src.terms, src.total_amount, src.deposit_amount, src.id,
      ]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("POST /admin/documents/:id/convert:", err);
    res.status(500).json({ error: err.message });
  }
});

// Retry delivery for a proposal lifecycle event — POST /admin/documents/:id/events/:eventType/retry
router.post("/:id/events/:eventType/retry", async (req, res) => {
  try {
    const eventType = decodeURIComponent(req.params.eventType);
    if (!isSupportedProposalEvent(eventType)) {
      return res.status(400).json({ error: "Unsupported event type" });
    }

    const doc = await loadDocument(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });

    const result = await deliverProposalEvent(doc, eventType);
    res.json({ ok: result.ok, delivery: result.delivery || null, skipped: result.skipped || false });
  } catch (err) {
    console.error("POST /admin/documents/:id/events/:eventType/retry:", err);
    res.status(500).json({ error: err.message });
  }
});

// Retry onboarding handoff — POST /admin/documents/:id/handoff/retry
router.post("/:id/handoff/retry", async (req, res) => {
  try {
    const doc = await loadDocument(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });

    const handoff = await triggerProposalHandoff(doc);
    if (handoff.ok) {
      await deliverProposalEvent(doc, "proposal.handoff", {
        handoff: handoff.result || handoff.handoff,
      });
    }

    res.json(handoff);
  } catch (err) {
    console.error("POST /admin/documents/:id/handoff/retry:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
