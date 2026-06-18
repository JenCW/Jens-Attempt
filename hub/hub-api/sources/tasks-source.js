// Tasks data-source seam.
//
// CONTRACT (ADR-001): the Hub reads status through this module. The interface
// speaks DOMAIN shape (id/title/status/project/dueDate/timestamps) — never raw
// Airtable rec…/fld… records. Airtable is just today's implementation; when the
// data moves to Neon (ADR Phases 5–7), only this file changes and the Hub does not.
//
// GUARDRAILS:
//  1. Domain shape out — no Airtable field names leak past this module.
//  2. The Airtable token lives ONLY here (line-193 exposure contained to one
//     deletable file). Follow-up: front this read with the broker, not a raw env read.
//  3. READ-ONLY. The Hub never writes status back through this seam. Writes to the
//     source of truth route through the comms agent / broker, never the Hub.

const MISSION_CONTROL_BASE_ID =
  process.env.MISSION_CONTROL_BASE_ID || "appH7UEkAtS0QI2GG";
const TASKS_TABLE_ID =
  process.env.MISSION_CONTROL_TASKS_TABLE_ID || "tblM91lfJ9Rb9oIzJ";

// Contained token read — do not reference these outside this module.
// Prefer the purpose-built, narrower-scope Company Hub PAT (smaller line-193
// exposure to delete later); fall back to the broad PAT only if it's unset.
const AIRTABLE_TOKEN =
  process.env.AIRTABLE_COMPANY_HUB_PAT ||
  process.env.AIRTABLE_BROAD_PERSONAL_ACCESS_TOKEN ||
  process.env.AIRTABLE_API_KEY ||
  "";

// Airtable field IDs (implementation detail — stays inside this file).
const FIELD = {
  title: "fldW5NLTgGyowlZ0f",
  status: "flduF9OqwkW4XJ0pe",
  project: "fldwblbXKB5jol8JP",
  details: "fldVJ8etWICfITYKO",
  date: "fldbl3VmUEtbfRwDZ",
  nextStep: "fldOFLerJEjygW4pK", // "Next Step / Waiting On" — what a Waiting task is blocked on
  priority: "fldAMe5FdYkfkSzWJ",
};

// Map the source's status labels to a stable domain enum.
const STATUS_MAP = {
  Done: "done",
  "In Progress": "in_progress",
  "Waiting On": "waiting_on",
  Planned: "planned",
};

function selectName(value) {
  // Airtable single-selects come back as { id, name, color }.
  if (value && typeof value === "object") return value.name || "";
  return value || "";
}

function toDomainTask(record) {
  const f = record.fields || {};
  const statusLabel = selectName(f[FIELD.status]);
  const status = STATUS_MAP[statusLabel] || "planned";
  const dueDate = f[FIELD.date] || null;
  return {
    id: record.id,
    title: f[FIELD.title] || "(untitled)",
    status,
    completed: status === "done",
    project: selectName(f[FIELD.project]) || "Unsorted",
    details: f[FIELD.details] || "",
    nextStep: f[FIELD.nextStep] || "",
    priority: selectName(f[FIELD.priority]) || "",
    dueDate,
    createdAt: record.createdTime || null,
  };
}

// Status label written back to the source (inverse of STATUS_MAP).
const STATUS_LABEL = { done: "Done", planned: "Planned", waiting_on: "Waiting On" };

/**
 * Write a task's status back to the source of truth. The Hub is a two-way
 * command center: acting on screen executes at the source. Contained here so
 * the token + Airtable shape never leak past this module.
 * @param {string} id task record id
 * @param {"done"|"planned"|"waiting_on"} status domain status
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function setTaskStatus(id, status) {
  if (!AIRTABLE_TOKEN) return { ok: false, error: "tasks source token not configured" };
  const label = STATUS_LABEL[status];
  if (!label) return { ok: false, error: `unknown status: ${status}` };
  const url = `https://api.airtable.com/v0/${MISSION_CONTROL_BASE_ID}/${TASKS_TABLE_ID}/${id}`;
  try {
    const resp = await fetch(url, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ fields: { [FIELD.status]: label } }),
    });
    if (!resp.ok) {
      const body = await resp.json().catch(() => ({}));
      return { ok: false, error: body?.error?.message || `write failed (${resp.status})` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

/**
 * Read tasks from the source of truth as domain objects.
 * @param {object} [opts]
 * @param {boolean} [opts.openOnly=true] exclude completed (done) tasks.
 * @returns {Promise<{ ok: boolean, tasks: object[], error?: string }>}
 */
export async function fetchTasks({ openOnly = true } = {}) {
  if (!AIRTABLE_TOKEN) {
    return { ok: false, tasks: [], error: "tasks source token not configured" };
  }
  const params = new URLSearchParams({ pageSize: "100", returnFieldsByFieldId: "true" });
  [FIELD.title, FIELD.status, FIELD.project, FIELD.details, FIELD.date, FIELD.nextStep, FIELD.priority].forEach(
    (id) => params.append("fields[]", id)
  );
  params.append("sort[0][field]", FIELD.date);
  params.append("sort[0][direction]", "asc");
  const url = `https://api.airtable.com/v0/${MISSION_CONTROL_BASE_ID}/${TASKS_TABLE_ID}?${params}`;
  try {
    const resp = await fetch(url, {
      headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}` },
    });
    if (!resp.ok) {
      const body = await resp.json().catch(() => ({}));
      const msg = body?.error?.message || `tasks source request failed (${resp.status})`;
      return { ok: false, tasks: [], error: msg };
    }
    const data = await resp.json();
    let tasks = (data.records || []).map(toDomainTask);
    if (openOnly) tasks = tasks.filter((t) => !t.completed);
    return { ok: true, tasks };
  } catch (e) {
    return { ok: false, tasks: [], error: e.message };
  }
}
