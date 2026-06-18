// Comms data-source seam.
//
// CONTRACT (ADR-001): the Hub reads triaged comms status through this module in
// DOMAIN shape — never raw Airtable rec…/fld… records. Airtable is today's
// implementation (Mission Control "Comms" table, written by the comms agent);
// when this moves to Neon, only this file changes.
//
// GUARDRAILS: domain shape out · token contained here only · READ-ONLY (the Hub
// never writes triage state back through this seam).

const MISSION_CONTROL_BASE_ID =
  process.env.MISSION_CONTROL_BASE_ID || "appH7UEkAtS0QI2GG";
const COMMS_TABLE_ID =
  process.env.MISSION_CONTROL_COMMS_TABLE_ID || "tbl4TGoKzACK51Pjg";

// Contained token read — prefer the narrow-scope Company Hub PAT.
const AIRTABLE_TOKEN =
  process.env.AIRTABLE_COMPANY_HUB_PAT ||
  process.env.AIRTABLE_BROAD_PERSONAL_ACCESS_TOKEN ||
  process.env.AIRTABLE_API_KEY ||
  "";

// Airtable field IDs (implementation detail — stays inside this file).
const FIELD = {
  subject: "fldtii6ro7En3bt15",
  from: "fld3siX8rD34K9uXB",
  account: "fld4jANMuodSStDxj",
  received: "fldFcDHX2VG1jL7jW",
  category: "fldopaqNZWHTpWNhY",
  priority: "fldhM57mg0nck3ZeZ",
  summary: "flduZttevSLXNS87j",
  suggestedAction: "fldkPbwsJ3YCtWTPt",
  draftStatus: "fldbJK0CQgsGzPUpa",
  needsJen: "fldYyQ8KxQIeW16OC",
  loggedAt: "fldYNlMdxkLjGt7C3",
};

function selectName(value) {
  if (value && typeof value === "object") return value.name || "";
  return value || "";
}

// Infer the channel from the sender so the Hub can show one unified message
// feed instead of an email-only list. email · text · lead (aggregated sources).
function inferChannel(from) {
  const s = String(from || "");
  if (s.includes("@")) return "email";
  if (/\d{3}/.test(s) || /phone|number|text|sms|voicemail/i.test(s)) return "text";
  return "lead";
}

function toDomainComm(record) {
  const f = record.fields || {};
  const from = f[FIELD.from] || "";
  return {
    id: record.id,
    subject: f[FIELD.subject] || "(no subject)",
    from,
    channel: inferChannel(from),
    account: selectName(f[FIELD.account]) || "",
    category: selectName(f[FIELD.category]) || "FYI",
    priority: selectName(f[FIELD.priority]) || "Low",
    summary: f[FIELD.summary] || "",
    suggestedAction: f[FIELD.suggestedAction] || "",
    draftStatus: selectName(f[FIELD.draftStatus]) || "",
    needsJen: f[FIELD.needsJen] === true,
    receivedAt: f[FIELD.received] || null,
    loggedAt: f[FIELD.loggedAt] || null,
  };
}

/**
 * Read triaged comms from the source of truth as domain objects.
 * @param {object} [opts]
 * @param {number} [opts.limit=40] max items to return.
 * @returns {Promise<{ ok: boolean, items: object[], error?: string }>}
 */
export async function fetchComms({ limit = 40 } = {}) {
  if (!AIRTABLE_TOKEN) {
    return { ok: false, items: [], error: "comms source token not configured" };
  }
  const params = new URLSearchParams({
    pageSize: String(Math.min(limit, 100)),
    returnFieldsByFieldId: "true",
  });
  Object.values(FIELD).forEach((id) => params.append("fields[]", id));
  params.append("sort[0][field]", FIELD.loggedAt);
  params.append("sort[0][direction]", "desc");
  const url = `https://api.airtable.com/v0/${MISSION_CONTROL_BASE_ID}/${COMMS_TABLE_ID}?${params}`;
  try {
    const resp = await fetch(url, {
      headers: { Authorization: `Bearer ${AIRTABLE_TOKEN}` },
    });
    if (!resp.ok) {
      const body = await resp.json().catch(() => ({}));
      const msg = body?.error?.message || `comms source request failed (${resp.status})`;
      return { ok: false, items: [], error: msg };
    }
    const data = await resp.json();
    const items = (data.records || []).map(toDomainComm);
    return { ok: true, items };
  } catch (e) {
    return { ok: false, items: [], error: e.message };
  }
}
