import { tquery as q } from "../db/client.js";

const CALLBACK_URL = process.env.PROPOSALS_STAGE_CALLBACK_URL?.trim() || "";
const CALLBACK_TOKEN = process.env.PROPOSALS_STAGE_CALLBACK_TOKEN?.trim() || "";
const CALLBACK_TIMEOUT_MS = Number(process.env.PROPOSALS_CALLBACK_TIMEOUT_MS || 5000);

const TERMINAL_STATUSES = new Set(["sent", "skipped"]);
const VALID_EVENT_TYPES = new Set([
  "proposal.viewed",
  "proposal.signed",
  "proposal.paid",
  "proposal.handoff",
]);

function getOccurredAt(doc, eventType) {
  if (eventType === "proposal.viewed") return doc.viewed_at || doc.updated_at || new Date().toISOString();
  if (eventType === "proposal.signed") return doc.signed_at || doc.updated_at || new Date().toISOString();
  if (eventType === "proposal.paid") return doc.paid_at || doc.updated_at || new Date().toISOString();
  return doc.updated_at || new Date().toISOString();
}

function getStageHint(eventType) {
  if (eventType === "proposal.viewed") return "proposal_viewed";
  if (eventType === "proposal.signed") return "proposal_signed";
  if (eventType === "proposal.paid") return "proposal_paid";
  if (eventType === "proposal.handoff") return "client_onboarding_started";
  return "proposal_updated";
}

function serializeDocument(doc) {
  return {
    id: doc.id,
    slug: doc.slug,
    client_id: doc.client_id || null,
    type: doc.type,
    status: doc.status,
    title: doc.title,
    client_name: doc.client_name,
    client_email: doc.client_email,
    client_company: doc.client_company || null,
    client_phone: doc.client_phone || null,
    airtable_record_id: doc.airtable_record_id || null,
    total_amount: doc.total_amount,
    deposit_amount: doc.deposit_amount,
    created_at: doc.created_at,
    sent_at: doc.sent_at,
    viewed_at: doc.viewed_at,
    signed_at: doc.signed_at,
    paid_at: doc.paid_at,
  };
}

export function isSupportedProposalEvent(eventType) {
  return VALID_EVENT_TYPES.has(eventType);
}

export function buildProposalEventPayload(doc, eventType, extra = {}) {
  return {
    source: "proposals-api",
    event_type: eventType,
    stage_hint: getStageHint(eventType),
    occurred_at: getOccurredAt(doc, eventType),
    document: serializeDocument(doc),
    lead: {
      airtable_record_id: doc.airtable_record_id || null,
      client_id: doc.client_id || null,
      email: doc.client_email,
    },
    ...extra,
  };
}

async function ensureDeliveryRow(doc, eventType, payload) {
  const deliveryTarget = CALLBACK_URL || "disabled";
  const idempotencyKey = `proposal:${doc.id}:${eventType}`;

  await q(
    `INSERT INTO document_event_deliveries
       (document_id, event_type, delivery_target, idempotency_key, payload)
     VALUES ($1, $2, $3, $4, $5::jsonb)
     ON CONFLICT (idempotency_key) DO UPDATE
       SET payload = EXCLUDED.payload,
           delivery_target = EXCLUDED.delivery_target,
           updated_at = now()`,
    [doc.id, eventType, deliveryTarget, idempotencyKey, JSON.stringify(payload)]
  );

  return { deliveryTarget, idempotencyKey };
}

async function loadDelivery(idempotencyKey) {
  const { rows } = await q(
    "SELECT * FROM document_event_deliveries WHERE idempotency_key = $1",
    [idempotencyKey]
  );
  return rows[0] || null;
}

async function markDeliverySkipped(idempotencyKey, reason) {
  const { rows } = await q(
    `UPDATE document_event_deliveries
       SET status = 'skipped',
           delivered_at = COALESCE(delivered_at, now()),
           last_error = $2,
           updated_at = now()
     WHERE idempotency_key = $1
       AND status IN ('pending', 'failed')
     RETURNING *`,
    [idempotencyKey, reason]
  );
  return rows[0] || null;
}

async function claimDelivery(idempotencyKey) {
  const { rows } = await q(
    `UPDATE document_event_deliveries
       SET status = 'sending',
           attempts = attempts + 1,
           last_error = NULL,
           updated_at = now()
     WHERE idempotency_key = $1
       AND status IN ('pending', 'failed')
     RETURNING *`,
    [idempotencyKey]
  );
  return rows[0] || null;
}

async function markDeliverySent(idempotencyKey, responseCode) {
  const { rows } = await q(
    `UPDATE document_event_deliveries
       SET status = 'sent',
           delivered_at = COALESCE(delivered_at, now()),
           last_response_code = $2,
           updated_at = now()
     WHERE idempotency_key = $1
     RETURNING *`,
    [idempotencyKey, responseCode]
  );
  return rows[0] || null;
}

async function markDeliveryFailed(idempotencyKey, responseCode, errorText) {
  const { rows } = await q(
    `UPDATE document_event_deliveries
       SET status = 'failed',
           last_response_code = $2,
           last_error = $3,
           updated_at = now()
     WHERE idempotency_key = $1
     RETURNING *`,
    [idempotencyKey, responseCode, errorText]
  );
  return rows[0] || null;
}

export async function deliverProposalEvent(doc, eventType, extra = {}) {
  if (!isSupportedProposalEvent(eventType)) {
    throw new Error(`Unsupported proposal event: ${eventType}`);
  }

  const payload = buildProposalEventPayload(doc, eventType, extra);
  const { deliveryTarget, idempotencyKey } = await ensureDeliveryRow(doc, eventType, payload);
  const existing = await loadDelivery(idempotencyKey);

  if (existing && TERMINAL_STATUSES.has(existing.status)) {
    return { ok: true, delivery: existing, skipped: existing.status === "skipped" };
  }

  if (!CALLBACK_URL) {
    const skipped = await markDeliverySkipped(
      idempotencyKey,
      "PROPOSALS_STAGE_CALLBACK_URL not configured"
    );
    return { ok: true, delivery: skipped, skipped: true };
  }

  const claimed = await claimDelivery(idempotencyKey);
  if (!claimed) {
    const current = await loadDelivery(idempotencyKey);
    return {
      ok: Boolean(current && TERMINAL_STATUSES.has(current.status)),
      delivery: current,
      skipped: Boolean(current && current.status === "sending"),
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CALLBACK_TIMEOUT_MS);

  try {
    const response = await fetch(deliveryTarget, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
        "X-Brandedflow-Event": eventType,
        ...(CALLBACK_TOKEN ? { Authorization: `Bearer ${CALLBACK_TOKEN}` } : {}),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const text = await response.text();
      const failed = await markDeliveryFailed(
        idempotencyKey,
        response.status,
        text || `callback responded ${response.status}`
      );
      return { ok: false, delivery: failed };
    }

    const sent = await markDeliverySent(idempotencyKey, response.status);
    return { ok: true, delivery: sent };
  } catch (error) {
    clearTimeout(timeout);
    const failed = await markDeliveryFailed(
      idempotencyKey,
      null,
      error.name === "AbortError" ? "callback timed out" : error.message
    );
    return { ok: false, delivery: failed };
  }
}
