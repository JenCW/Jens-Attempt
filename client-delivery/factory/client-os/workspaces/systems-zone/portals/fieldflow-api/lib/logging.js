import * as Sentry from "@sentry/node";

const SENTRY_DSN = process.env.SENTRY_DSN || "";
const ENV = process.env.NODE_ENV || "development";

export function initLogging() {
  if (!SENTRY_DSN) {
    console.warn("[logging] SENTRY_DSN not set — errors will only log to stdout");
    return;
  }
  Sentry.init({
    dsn: SENTRY_DSN,
    environment: ENV,
    tracesSampleRate: 0.1,
  });
  console.log("[logging] Sentry initialized");
}

export function captureException(err, context = {}) {
  console.error("[error]", err?.message || err, context);
  if (SENTRY_DSN) {
    Sentry.captureException(err, { extra: context });
  }
}

export function captureMessage(msg, context = {}) {
  console.log("[info]", msg, context);
  if (SENTRY_DSN) {
    Sentry.captureMessage(msg, { extra: context });
  }
}

export function sentryErrorHandler(err, _req, res, _next) {
  captureException(err);
  const status = err.status || 500;
  res.status(status).json({ error: status >= 500 ? "Internal server error" : err.message });
}
