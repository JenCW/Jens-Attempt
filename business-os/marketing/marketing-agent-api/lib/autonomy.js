/**
 * Marketing intake autonomy — drafts hit the approval queue only when intake is live.
 * Default: paused (pre-go-live). Cron and synthesize still run; queue stays untouched.
 */

export const DEFAULT_AUTONOMY_STATE = {
  /** When false, radar/inputs/calendar return drafts but do not append to the approval queue. */
  intakeLive: false,
  intakePauseReason: "Pre-go-live: intake paused until Jen confirms go-live.",
  goLiveAt: null,
  scheduledGoLiveAt: null,
  lastDailyPulseAt: null,
  lastSummaryAt: null,
  lastSummaryOk: true,
  hardStops: {
    moneyMovementBlocked: true,
    productionDeployBlocked: true,
    unsanctionedOutboundBlocked: true,
  },
};

export function envForcesIntakeLive() {
  return (
    String(process.env.MARKETING_INTAKE_LIVE || "").toLowerCase() === "true"
  );
}

export function scheduledGoLiveFromEnv() {
  const raw = process.env.MARKETING_GO_LIVE_AT;
  if (!raw || !String(raw).trim()) return null;
  const ts = Date.parse(String(raw).trim());
  return Number.isFinite(ts) ? new Date(ts).toISOString() : null;
}

export function mergeAutonomyState(existing) {
  const base = {
    ...DEFAULT_AUTONOMY_STATE,
    ...(existing || {}),
    hardStops: {
      ...DEFAULT_AUTONOMY_STATE.hardStops,
      ...((existing && existing.hardStops) || {}),
    },
  };
  if (base.scheduledGoLiveAt == null) {
    base.scheduledGoLiveAt = scheduledGoLiveFromEnv();
  }
  if (typeof base.intakeLive !== "boolean") {
    base.intakeLive = false;
  }
  return base;
}

/** @param {{ autonomy: object, dryRunRequested?: boolean }} */
export function resolveIntakeMode({ autonomy, dryRunRequested = false }) {
  if (dryRunRequested) {
    return {
      mode: "dry-run",
      enqueue: false,
      reason: "Explicit dry-run — drafts returned only, not queued.",
    };
  }
  if (envForcesIntakeLive()) {
    return {
      mode: "live",
      enqueue: true,
      reason: "MARKETING_INTAKE_LIVE=true",
    };
  }
  if (autonomy.intakeLive) {
    return { mode: "live", enqueue: true, reason: "intakeLive" };
  }
  return {
    mode: "paused",
    enqueue: false,
    reason:
      autonomy.intakePauseReason || DEFAULT_AUTONOMY_STATE.intakePauseReason,
  };
}

export function dryRunRequested(req) {
  const q = String(req?.query?.dryRun || "").toLowerCase();
  const b = req?.body?.dryRun;
  return (
    q === "true" ||
    q === "1" ||
    b === true ||
    String(b || "").toLowerCase() === "true"
  );
}
