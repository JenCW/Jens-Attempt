import { Router } from "express";
import { stripe } from "../lib/stripe.js";
import { tquery as q } from "../db/client.js";
import { markAirtableClientPaid } from "../lib/airtable.js";
import { notifyJenniferPaid } from "../lib/email.js";
import { deliverProposalEvent } from "../lib/events.js";
import { triggerProposalHandoff } from "../lib/onboarding-handoff.js";

const router = Router();

// NOTE: This route must be registered with express.raw() middleware
// BEFORE app.use(express.json()) in index.js

router.post("/stripe", async (req, res) => {
  if (!stripe) {
    return res.status(400).json({ error: "Stripe not configured" });
  }

  const sig = req.headers["stripe-signature"];
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secret) {
    console.error("STRIPE_WEBHOOK_SECRET not set");
    return res.status(500).json({ error: "Webhook secret not configured" });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, secret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err.message);
    return res.status(400).json({ error: `Webhook error: ${err.message}` });
  }

  if (event.type === "payment_intent.succeeded") {
    const pi = event.data.object;
    const documentId = pi.metadata?.document_id;

    if (!documentId) {
      console.warn("payment_intent.succeeded: no document_id in metadata");
      return res.json({ received: true });
    }

    try {
      const { rows } = await q(
        `UPDATE documents SET
           paid_at               = now(),
           status                = 'paid',
           stripe_payment_status = 'succeeded'
         WHERE id = $1 AND status = 'signed'
         RETURNING *`,
        [documentId]
      );

      if (!rows.length) {
        console.warn(`payment_intent.succeeded: document ${documentId} not in signed state`);
        return res.json({ received: true });
      }

      const doc = rows[0];
      console.log(`payment_intent.succeeded: document ${doc.slug} marked paid`);

      const handoff = await triggerProposalHandoff(doc);
      if (!handoff.ok) {
        console.warn(`proposal handoff failed for ${doc.slug}: ${handoff.reason || handoff.result?.reason || "unknown"}`);
      }

      const sideEffects = await Promise.allSettled([
        markAirtableClientPaid(doc),
        notifyJenniferPaid(doc),
        deliverProposalEvent(doc, "proposal.paid"),
        handoff.ok
          ? deliverProposalEvent(doc, "proposal.handoff", {
              handoff: handoff.result || handoff.handoff,
            })
          : Promise.resolve(null),
      ]);

      for (const effect of sideEffects) {
        if (effect.status === "rejected") {
          console.warn("paid side effect failed:", effect.reason?.message || effect.reason);
        } else if (effect.value && effect.value.ok === false) {
          console.warn("paid side effect returned failure");
        }
      }
    } catch (err) {
      console.error("payment_intent.succeeded handler error:", err);
      // Still return 200 to Stripe — we'll investigate manually
    }
  }

  if (event.type === "payment_intent.payment_failed") {
    const pi = event.data.object;
    const documentId = pi.metadata?.document_id;
    if (documentId) {
      await q(
        "UPDATE documents SET stripe_payment_status = 'failed' WHERE id = $1",
        [documentId]
      ).catch((e) => console.warn("payment_failed update error:", e.message));
    }
  }

  res.json({ received: true });
});

export default router;
