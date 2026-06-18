import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { tquery as q } from "../db/client.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "../../../../..");

const require = createRequire(import.meta.url);
const TOOL_PATH = path.join(
  REPO_ROOT,
  "client-delivery-factory/workspaces/onboarding/tools/trigger-proposal-handoff.js"
);

let triggerProposalHandoffTool = null;
let triggerProposalHandoffToolError = null;

function loadHandoffTool() {
  if (triggerProposalHandoffTool || triggerProposalHandoffToolError) {
    return triggerProposalHandoffTool;
  }

  try {
    triggerProposalHandoffTool = require(TOOL_PATH);
    return triggerProposalHandoffTool;
  } catch (error) {
    triggerProposalHandoffToolError = error;
    return null;
  }
}

function inferClientId(doc) {
  if (doc.client_id) return doc.client_id;

  const source = doc.client_company || doc.client_name || doc.client_email || "";
  const localPart = String(source).split("@")[0];

  return localPart
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildToolParams(doc) {
  return {
    client_id: inferClientId(doc),
    business_name: doc.client_company || doc.client_name,
    contact_name: doc.client_name,
    contact_email: doc.client_email,
    contact_phone: doc.client_phone || null,
    airtable_record_id: doc.airtable_record_id || null,
    proposal_id: doc.id,
    proposal_slug: doc.slug,
    proposal_title: doc.title,
    proposal_status: doc.status,
    total_amount: doc.total_amount,
    deposit_amount: doc.deposit_amount,
  };
}

async function ensureHandoffRow(doc, clientId, payload) {
  await q(
    `INSERT INTO document_handoffs
       (document_id, client_id, proposal_status, payload)
     VALUES ($1, $2, $3, $4::jsonb)
     ON CONFLICT (document_id) DO UPDATE
       SET client_id = EXCLUDED.client_id,
           proposal_status = EXCLUDED.proposal_status,
           payload = EXCLUDED.payload,
           updated_at = now()`,
    [doc.id, clientId, doc.status, JSON.stringify(payload)]
  );
}

async function claimHandoff(docId) {
  const { rows } = await q(
    `UPDATE document_handoffs
       SET status = 'running',
           attempts = attempts + 1,
           last_error = NULL,
           updated_at = now()
     WHERE document_id = $1
       AND status IN ('pending', 'failed')
     RETURNING *`,
    [docId]
  );
  return rows[0] || null;
}

async function loadHandoff(docId) {
  const { rows } = await q(
    "SELECT * FROM document_handoffs WHERE document_id = $1",
    [docId]
  );
  return rows[0] || null;
}

async function completeHandoff(docId, result) {
  const { rows } = await q(
    `UPDATE document_handoffs
       SET status = 'complete',
           artifact_path = $2,
           profile_path = $3,
           completed_at = COALESCE(completed_at, now()),
           payload = $4::jsonb,
           updated_at = now()
     WHERE document_id = $1
     RETURNING *`,
    [
      docId,
      result.handoff_artifact_path || null,
      result.profile_path || null,
      JSON.stringify(result),
    ]
  );
  return rows[0] || null;
}

async function markManualRequired(docId, reason, payload = {}) {
  const { rows } = await q(
    `UPDATE document_handoffs
       SET status = 'manual_required',
           completed_at = COALESCE(completed_at, now()),
           last_error = $2,
           payload = $3::jsonb,
           updated_at = now()
     WHERE document_id = $1
     RETURNING *`,
    [docId, reason, JSON.stringify(payload)]
  );
  return rows[0] || null;
}

async function failHandoff(docId, errorText, payload) {
  const { rows } = await q(
    `UPDATE document_handoffs
       SET status = 'failed',
           last_error = $2,
           payload = $3::jsonb,
           updated_at = now()
     WHERE document_id = $1
     RETURNING *`,
    [docId, errorText, JSON.stringify(payload)]
  );
  return rows[0] || null;
}

export async function triggerProposalHandoff(doc) {
  if (!["signed", "paid"].includes(doc.status)) {
    return { ok: false, reason: `status ${doc.status} does not trigger onboarding` };
  }

  const params = buildToolParams(doc);
  if (!params.client_id) {
    return { ok: false, reason: "Unable to infer client_id from proposal document" };
  }

  await ensureHandoffRow(doc, params.client_id, params);
  const current = await loadHandoff(doc.id);

  if (current && current.status === "complete") {
    return { ok: true, already_complete: true, handoff: current };
  }

  const claimed = await claimHandoff(doc.id);
  if (!claimed) {
    const existing = await loadHandoff(doc.id);
    return { ok: Boolean(existing && existing.status === "complete"), handoff: existing };
  }

  const handoffTool = loadHandoffTool();
  if (!handoffTool || typeof handoffTool.execute !== "function") {
    const reason = triggerProposalHandoffToolError
      ? `handoff tool unavailable: ${triggerProposalHandoffToolError.message}`
      : "handoff tool unavailable";
    const manual = await markManualRequired(doc.id, reason, {
      reason,
      tool_path: TOOL_PATH,
    });
    return {
      ok: true,
      manual_required: true,
      handoff: manual,
      result: {
        ok: true,
        manual_required: true,
        status: "manual_required",
        reason,
      },
    };
  }

  try {
    const result = await handoffTool.execute(params, {
      PROJECT_ROOT: REPO_ROOT,
    });

    if (!result?.ok) {
      const failed = await failHandoff(doc.id, result?.reason || "handoff rejected", result || {});
      return { ok: false, handoff: failed, result };
    }

    const completed = await completeHandoff(doc.id, result);
    return { ok: true, handoff: completed, result };
  } catch (error) {
    const failed = await failHandoff(doc.id, error.message, { error: error.message });
    return { ok: false, handoff: failed, reason: error.message };
  }
}
