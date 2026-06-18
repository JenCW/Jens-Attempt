import { Router } from "express";
import { tquery as q } from "../db/client.js";
import { stripe } from "../lib/stripe.js";
import { notifyJenniferSigned } from "../lib/email.js";
import { deliverProposalEvent } from "../lib/events.js";
import { triggerProposalHandoff } from "../lib/onboarding-handoff.js";

const router = Router();

// ADR-001 H1b: q() = tenant-scoped query (see db/client.js tquery). Public links are by slug
// (globally unique); under the single tenant-zero tenant this scopes every read/write correctly.
// MULTI-TENANT FOLLOW-UP: /p/:slug is unauthenticated — when a 2nd tenant lands, resolve
// slug -> workspace_id via a tenant-agnostic SECURITY DEFINER lookup and scope to that.

// Sanitize doc for public consumption — never return signature_data, internal fields, or Stripe secrets
function sanitize(doc) {
  const {
    signature_data,
    signature_ip,
    signature_user_agent,
    internal_notes,
    client_id,
    airtable_record_id,
    stripe_payment_intent_id,
    stripe_checkout_session_id,
    ...safe
  } = doc;
  return safe;
}

// GET /p/:slug — fetch document for client view
router.get("/:slug", async (req, res) => {
  try {
    const { rows } = await q(
      "SELECT * FROM documents WHERE slug = $1 AND status != 'archived'",
      [req.params.slug]
    );
    if (!rows.length) return res.status(404).json({ error: "Document not found" });
    res.json(sanitize(rows[0]));
  } catch (err) {
    console.error("GET /p/:slug:", err);
    res.status(500).json({ error: err.message });
  }
});

// POST /p/:slug/view — record first client view
router.post("/:slug/view", async (req, res) => {
  try {
    const { rows } = await q(
      `UPDATE documents
       SET view_count = view_count + 1,
           viewed_at  = COALESCE(viewed_at, now()),
           status     = CASE WHEN status = 'sent' THEN 'viewed' ELSE status END
       WHERE slug = $1 AND status != 'archived'
       RETURNING *`,
      [req.params.slug]
    );

    if (!rows.length) {
      return res.status(404).json({ error: "Document not found" });
    }

    const doc = rows[0];
    const delivery = await deliverProposalEvent(doc, "proposal.viewed");
    if (!delivery.ok) {
      console.warn(`proposal.viewed delivery failed for ${doc.slug}`);
    }

    res.json({ ok: true });
  } catch (err) {
    console.error("POST /p/:slug/view:", err);
    res.status(500).json({ error: err.message });
  }
});

// POST /p/:slug/sign — capture signature + create Stripe PaymentIntent
router.post("/:slug/sign", async (req, res) => {
  try {
    const { type: sigType, data: sigData } = req.body;

    if (!sigType || !sigData) {
      return res.status(400).json({ error: "type and data are required" });
    }
    if (!["drawn", "typed"].includes(sigType)) {
      return res.status(400).json({ error: "type must be drawn or typed" });
    }

    // Fetch document
    const { rows } = await q(
      "SELECT * FROM documents WHERE slug = $1 AND status != 'archived'",
      [req.params.slug]
    );
    if (!rows.length) return res.status(404).json({ error: "Document not found" });

    const doc = rows[0];

    // Allow sign if status is sent or viewed (not already signed/paid)
    if (!["sent", "viewed"].includes(doc.status)) {
      return res.status(409).json({ error: "Document is not in a signable state", status: doc.status });
    }

    const ip = req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress;
    const ua = req.headers["user-agent"] || "";

    // Create Stripe PaymentIntent if deposit > 0
    let clientSecret = null;
    let paymentIntentId = null;

    if (stripe && doc.deposit_amount > 0) {
      const pi = await stripe.paymentIntents.create({
        amount: doc.deposit_amount,
        currency: "usd",
        metadata: {
          document_id: doc.id,
          document_slug: doc.slug,
          client_name: doc.client_name,
          client_email: doc.client_email,
          document_title: doc.title,
        },
        receipt_email: doc.client_email,
        description: `Deposit — ${doc.title}`,
      });
      clientSecret = pi.client_secret;
      paymentIntentId = pi.id;
    }

    // Save signature + update status
    const { rows: signedRows } = await q(
      `UPDATE documents SET
         signature_type = $1,
         signature_data = $2,
         signature_ip   = $3,
         signature_user_agent = $4,
         signed_at      = now(),
         status         = 'signed',
         stripe_payment_intent_id = COALESCE($5, stripe_payment_intent_id)
       WHERE slug = $6
       RETURNING *`,
      [sigType, sigData, ip, ua, paymentIntentId, req.params.slug]
    );

    const signedDoc = signedRows[0];
    if (!signedDoc) {
      return res.status(500).json({ error: "Failed to update document state" });
    }

    // Notify Jennifer
    notifyJenniferSigned(signedDoc).catch((e) =>
      console.warn("sign notification failed:", e.message)
    );

    const signedDelivery = await deliverProposalEvent(signedDoc, "proposal.signed");
    if (!signedDelivery.ok) {
      console.warn(`proposal.signed delivery failed for ${signedDoc.slug}`);
    }

    const handoff = await triggerProposalHandoff(signedDoc);
    if (!handoff.ok) {
      console.warn(`proposal handoff failed for ${signedDoc.slug}: ${handoff.reason || handoff.result?.reason || "unknown"}`);
    } else {
      const handoffDelivery = await deliverProposalEvent(signedDoc, "proposal.handoff", {
        handoff: handoff.result || handoff.handoff,
      });
      if (!handoffDelivery.ok) {
        console.warn(`proposal.handoff delivery failed for ${signedDoc.slug}`);
      }
    }

    res.json({
      ok: true,
      // If deposit > 0, return client_secret for Stripe Elements
      clientSecret: clientSecret || null,
      depositAmount: doc.deposit_amount,
    });
  } catch (err) {
    console.error("POST /p/:slug/sign:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
