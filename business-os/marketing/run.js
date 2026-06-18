/**
 * Marketing Agent Runner — business-os/marketing/run.js
 *
 * Runs end-to-end monthly marketing flow through marketing-agent-api:
 * 1) monthly strategy + content calendar generation
 * 2) channel content creation (LinkedIn, Instagram, Facebook, Blog)
 * 3) signal + competitor scan refresh
 * 4) Monday topics check-in draft
 * 5) approval queue handoff (approval gate remains active)
 * 6) publish readiness status snapshot
 * 7) deterministic status artifacts for Hub consumption
 */

const fs = require("fs");
const path = require("path");
const { createReport, writeStatus } = require("../_lib/runtime");

const MARKETING_API_BASE =
  process.env.MARKETING_AGENT_API_BASE || "http://localhost:4002";
const OUTPUT_PATH = path.join(
  __dirname,
  "../../hub/outputs/company/marketing/status.json",
);
const WORKFLOW_OUTPUT_DIR = path.join(__dirname, "outputs");
const WORKFLOW_STATUS_PATH = path.join(
  WORKFLOW_OUTPUT_DIR,
  "monthly-workflow-status.json",
);
const WORKFLOW_LOG_PATH = path.join(
  WORKFLOW_OUTPUT_DIR,
  "monthly-workflow-log.json",
);

function writeJson(fp, data) {
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, JSON.stringify(data, null, 2));
}

function appendRunLog(entry) {
  let existing = { runs: [] };
  try {
    existing = JSON.parse(fs.readFileSync(WORKFLOW_LOG_PATH, "utf-8"));
  } catch {
    existing = { runs: [] };
  }

  existing.runs.unshift(entry);
  existing.runs = existing.runs.slice(0, 100);
  writeJson(WORKFLOW_LOG_PATH, existing);
}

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
  let body = {};
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      throw new Error(
        `${endpoint} ${res.status}: non-JSON response (${text.slice(0, 120)})`,
      );
    }
  }
  if (!res.ok) {
    throw new Error(
      `${endpoint} ${res.status}: ${JSON.stringify(body).slice(0, 240)}`,
    );
  }

  return body;
}

function buildChannelSummary(queueItems = []) {
  const channels = {};
  for (const item of queueItems) {
    const platform = item.platform || "unknown";
    if (!channels[platform]) {
      channels[platform] = {
        pending: 0,
        approved: 0,
        published: 0,
        blocked: 0,
        total: 0,
      };
    }
    channels[platform].total += 1;
    if (item.status === "pending") channels[platform].pending += 1;
    else if (item.status === "approved-pending-publish")
      channels[platform].approved += 1;
    else if (item.status === "published") channels[platform].published += 1;
    else if (item.status === "publish-blocked") channels[platform].blocked += 1;
  }
  return channels;
}

async function writeSummaryHeartbeat(summary) {
  const heartbeatPath = path.join(
    __dirname,
    "marketing-agent-api/data/autonomy-heartbeat.json",
  );
  const payload = { at: new Date().toISOString(), summary };
  try {
    fs.mkdirSync(path.dirname(heartbeatPath), { recursive: true });
    fs.writeFileSync(heartbeatPath, JSON.stringify(payload, null, 2));
    return { heartbeat: payload };
  } catch (err) {
    console.warn("[marketing] Heartbeat write failed:", err.message);
    return { heartbeat: null };
  }
}

async function run() {
  const report = createReport("marketing");
  const startedAt = new Date().toISOString();
  const now = new Date();
  const isMonday = now.getDay() === 1;

  try {
    const autonomy = await apiFetch("/autonomy/status").catch(() => ({
      state: { intakeLive: false },
    }));
    const intakeLive = autonomy?.state?.intakeLive === true;

    const [strategyRun, calendarRun, scan, radarSynth] = await Promise.all([
      apiFetch("/strategy/run", { method: "POST", body: JSON.stringify({}) }),
      apiFetch("/calendar/generate", {
        method: "POST",
        body: JSON.stringify({}),
      }),
      apiFetch("/radar/scan", {
        method: "POST",
        body: JSON.stringify({ cadence: "tri-weekly-or-daily" }),
      }),
      apiFetch("/radar/synthesize", {
        method: "POST",
        body: JSON.stringify({}),
      }).catch((err) => {
        console.warn("[marketing] Radar synthesize skipped:", err.message);
        return { ok: false, skipped: true, drafts: [] };
      }),
    ]);

    let topicsCheckIn = null;
    if (isMonday) {
      topicsCheckIn = await apiFetch("/strategy/run", {
        method: "POST",
        body: JSON.stringify({ reason: "weekly-monday-checkin" }),
      }).catch((err) => {
        console.warn(
          "[marketing] Monday topics check-in skipped:",
          err.message,
        );
        return null;
      });
    }

    const queue = await apiFetch(
      "/queue?status=pending,approved,approved-pending-publish,publish-blocked,published",
    );
    const generated =
      (calendarRun.posts || []).length + (radarSynth.drafts || []).length;
    const monthly = {
      generated,
      plan: { linkedin: 12, instagram: 8, facebook: 8, blog: 4 },
      monthlyStrategyDraft: {
        status: strategyRun.recommendations?.length ? "ready" : "pending",
      },
      monthlyCalendarDraft: {
        status: (calendarRun.posts || []).length ? "ready" : "pending",
      },
    };
    const workflowStatus = { channels: buildChannelSummary(queue.queue || []) };

    const pendingApprovals = (queue.queue || []).filter(
      (item) => item.status === "pending",
    ).length;
    const approvedWaiting = (queue.queue || []).filter(
      (item) => item.status === "approved-pending-publish",
    ).length;
    const blockedPublishes = (queue.queue || []).filter(
      (item) => item.status === "publish-blocked",
    ).length;

    const artifact = {
      timestamp: new Date().toISOString(),
      runType: "monthly-operating-flow",
      approvalGateActive: true,
      generated: monthly.generated || 0,
      plan: monthly.plan || {},
      monthlyStrategyDraftStatus:
        monthly.monthlyStrategyDraft?.status || "pending",
      monthlyCalendarDraftStatus:
        monthly.monthlyCalendarDraft?.status || "pending",
      signalsScanned: scan.count || 0,
      topicCheckIn: topicsCheckIn
        ? {
            created: true,
            status: topicsCheckIn.checkIn?.status || "pending",
            id: topicsCheckIn.checkIn?.id || null,
          }
        : {
            created: false,
            status: "not-monday",
            id: null,
          },
      queueSummary: {
        pendingApprovals,
        approvedWaitingToPublish: approvedWaiting,
        blockedPublishes,
        totalQueueItems: (queue.queue || []).length,
      },
      channels: workflowStatus.channels || {},
      source: {
        api: MARKETING_API_BASE,
        workflowStatusPath: "/workflow/status",
        cadence: "monthly strategy/calendar + weekly Monday topics check-in",
      },
    };

    const nextStep =
      pendingApprovals > 0
        ? "Review and approve strategy, calendar, topics, and content drafts."
        : approvedWaiting > 0
          ? "Publish approved drafts."
          : "Keep signal and competitor scans running; run Monday topics check-in.";
    const heartbeatSummary = {
      ran: {
        workflow: "monthly-operating-flow",
        generatedDrafts: artifact.generated,
        signalsScanned: artifact.signalsScanned,
        mondayTopicCheckInCreated: artifact.topicCheckIn.created,
      },
      queuedForApproval: {
        pendingApprovals,
        approvedWaitingToPublish: approvedWaiting,
        blockedPublishes,
      },
      next: nextStep,
    };
    const heartbeat = await writeSummaryHeartbeat(heartbeatSummary);

    writeJson(WORKFLOW_STATUS_PATH, artifact);
    appendRunLog({
      startedAt,
      finishedAt: new Date().toISOString(),
      ok: true,
      artifact,
      heartbeatAt: heartbeat?.heartbeat?.at || null,
    });

    report.summary = {
      intakeLive,
      generatedDrafts: artifact.generated,
      monthlyStrategyDraftStatus: artifact.monthlyStrategyDraftStatus,
      monthlyCalendarDraftStatus: artifact.monthlyCalendarDraftStatus,
      signalsScanned: artifact.signalsScanned,
      mondayTopicCheckInCreated: artifact.topicCheckIn.created,
      pendingApprovals,
      approvedWaitingToPublish: approvedWaiting,
      blockedPublishes,
      totalQueueItems: artifact.queueSummary.totalQueueItems,
      heartbeatAt: heartbeat?.heartbeat?.at || null,
    };
    report.signal = intakeLive
      ? `${artifact.generated} monthly drafts generated · ${pendingApprovals} awaiting approval · ${approvedWaiting} ready to publish`
      : `Monthly flow ran (intake paused) · ${artifact.generated} draft(s) dry-run only · ${pendingApprovals} legacy pending in queue`;
    report.severity =
      intakeLive && (blockedPublishes > 0 || pendingApprovals > 0)
        ? "warn"
        : "ok";

    if (intakeLive && pendingApprovals > 0) {
      report.doThisToday.push({
        severity: "warn",
        text: `${pendingApprovals} draft${pendingApprovals > 1 ? "s are" : " is"} waiting for approval before publishing`,
        dept: "Marketing",
      });
    }
  } catch (err) {
    const failure = {
      startedAt,
      finishedAt: new Date().toISOString(),
      ok: false,
      error: err.message,
    };
    appendRunLog(failure);

    report.ok = false;
    report.signal = `Marketing workflow error: ${err.message}`;
    report.severity = "error";
  }

  writeStatus(OUTPUT_PATH, report, "marketing");
}

run();
