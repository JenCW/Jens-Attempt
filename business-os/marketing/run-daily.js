/**
 * Marketing daily pulse — business-os/marketing/run-daily.js
 *
 * Render cron (or manual): scan signals → synthesize angle/drafts.
 * When intake is paused (default), synthesize does NOT enqueue real drafts.
 *
 * Go-live: POST https://marketing-agent-api.onrender.com/autonomy/go-live
 *   body: { "confirm": "go-live" }
 * Or set MARKETING_INTAKE_LIVE=true on the Render env group when Jen says Monday is go.
 */

const path = require("path");
const { createReport, writeStatus } = require("../_lib/runtime");

const MARKETING_API_BASE =
  process.env.MARKETING_AGENT_API_URL ||
  process.env.MARKETING_AGENT_API_BASE ||
  "https://marketing-agent-api.onrender.com";
const OUTPUT_PATH = path.join(
  __dirname,
  "../../hub/outputs/company/marketing/status.json",
);

const MARKETING_API_KEY = (process.env.MARKETING_AGENT_API_KEYS || "")
  .split(",")[0]
  .trim();

async function apiFetch(endpoint, options = {}) {
  const res = await fetch(`${MARKETING_API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(MARKETING_API_KEY ? { "x-api-key": MARKETING_API_KEY } : {}),
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let json = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    const err = new Error(
      json.error || json.details || res.statusText || `HTTP ${res.status}`,
    );
    err.status = res.status;
    err.body = json;
    throw err;
  }
  return json;
}

async function run() {
  const report = createReport("marketing");
  const startedAt = new Date().toISOString();

  try {
    const autonomy = await apiFetch("/autonomy/status");
    const intakeLive = autonomy?.state?.intakeLive === true;
    const isMonday = new Date().getDay() === 1;

    const scan = await apiFetch("/radar/scan", {
      method: "POST",
      body: JSON.stringify({ cadence: "daily" }),
    });

    let synth = { ok: false, skipped: true, enqueued: false, drafts: [] };
    try {
      synth = await apiFetch("/radar/synthesize", {
        method: "POST",
        body: JSON.stringify({}),
      });
    } catch (err) {
      console.warn("[marketing-daily] synthesize failed:", err.message);
      synth = { ok: false, error: err.message, enqueued: false };
    }

    let mondayCheckIn = null;
    if (isMonday) {
      mondayCheckIn = await apiFetch("/strategy/run", {
        method: "POST",
        body: JSON.stringify({ reason: "weekly-monday-checkin" }),
      }).catch((err) => {
        console.warn("[marketing-daily] Monday check-in skipped:", err.message);
        return null;
      });
    }

    await apiFetch("/autonomy/heartbeat", {
      method: "POST",
      body: JSON.stringify({
        summary: {
          ran: {
            workflow: "daily-content-radar",
            signalsScanned: scan.count || 0,
            synthesizeSkipped: !!synth.skipped,
            draftCount: Array.isArray(synth.drafts) ? synth.drafts.length : 0,
            enqueued: !!synth.enqueued,
            intakeMode: synth.intakeMode || (intakeLive ? "live" : "paused"),
            mondayTopicCheckIn: mondayCheckIn?.checkIn?.id || null,
          },
          queuedForApproval: {},
          next: intakeLive
            ? "Review new drafts in the Approval Queue."
            : "Intake paused — pulse ran without adding to your queue. Call POST /autonomy/go-live when ready.",
        },
      }),
    }).catch((err) =>
      console.warn("[marketing-daily] heartbeat:", err.message),
    );

    const queue = await apiFetch(
      "/queue?status=pending,approved,approved-pending-publish,publish-blocked",
    ).catch(() => ({ queue: [] }));
    const pendingApprovals = (queue.queue || []).filter(
      (p) => p.status === "pending",
    ).length;
    const draftCount = Array.isArray(synth.drafts) ? synth.drafts.length : 0;

    report.summary = {
      intakeLive,
      goLiveAt: autonomy?.state?.goLiveAt || null,
      scheduledGoLiveAt: autonomy?.state?.scheduledGoLiveAt || null,
      lastDailyPulseAt: startedAt,
      signalsScanned: scan.count || 0,
      lastScanAt: scan.lastScanAt || null,
      synthesizeSkipped: !!synth.skipped,
      synthesizeReason: synth.reason || synth.message || null,
      draftsProduced: draftCount,
      draftsEnqueued: synth.enqueued ? draftCount : 0,
      intakeMode: synth.intakeMode || (intakeLive ? "live" : "paused"),
      pendingApprovals,
      heartbeatAt: autonomy?.heartbeat?.at || null,
      mondayTopicCheckIn: mondayCheckIn?.checkIn?.id || null,
    };

    if (!intakeLive) {
      report.signal =
        draftCount > 0 && !synth.skipped
          ? `Daily pulse OK (intake paused) — ${draftCount} draft(s) dry-run only, ${scan.count || 0} signals`
          : `Daily pulse OK (intake paused) — ${scan.count || 0} signals scanned, queue untouched`;
      report.severity = "ok";
    } else if (synth.enqueued && draftCount > 0) {
      report.signal = `${draftCount} new draft(s) ready for approval · ${scan.count || 0} signals scanned`;
      report.severity = "ok";
      report.doThisToday.push({
        severity: "info",
        text: `${draftCount} marketing draft(s) landed today — review Approval Queue`,
        dept: "Marketing",
      });
    } else if (intakeLive && pendingApprovals > 0) {
      report.signal = `${pendingApprovals} draft(s) still awaiting approval`;
      report.severity = "warn";
    } else {
      report.signal = `Daily pulse complete — ${scan.count || 0} signals, no new drafts today`;
      report.severity = "ok";
    }
  } catch (err) {
    report.ok = false;
    report.severity = "error";
    report.signal = `Marketing daily pulse failed: ${err.message}`;
    console.error("[marketing-daily]", err);
  }

  writeStatus(OUTPUT_PATH, report, "marketing-daily");
}

run();
