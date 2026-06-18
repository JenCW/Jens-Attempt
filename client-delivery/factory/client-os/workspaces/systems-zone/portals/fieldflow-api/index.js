#!/usr/bin/env node
/**
 * FieldFlow API — Small v1
 * Field comms for custom home builders.
 *
 * Architecture:
 *   - Frontend (PWA): portals/fieldflow-app (Vite + React, Netlify)
 *   - Auth: Netlify Identity JWT
 *   - DB: Neon Postgres (operational data)
 *   - Trade list source: Airtable → n8n sync into trades_cache every 5 min
 *   - SMS + email fanout: n8n webhook → Twilio + Resend
 *   - Photos: Bunny.net (EXIF stripped at upload)
 *   - AI routing: Anthropic Claude inline with 5s timeout + fallback
 */

import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";

import { pool } from "./db/client.js";
import { authenticateStaff } from "./lib/auth.js";
import { initLogging, sentryErrorHandler } from "./lib/logging.js";

import projectsRouter from "./routes/projects.js";
import dispatchesRouter from "./routes/dispatches.js";
import photosRouter from "./routes/photos.js";
import publicRouter from "./routes/public.js";
import homeownerRouter from "./routes/homeowner.js";
import alertsRouter from "./routes/alerts.js";
import cronRouter from "./routes/cron.js";

initLogging();

const PORT = process.env.PORT || 4004;
const app = express();

app.set("trust proxy", 1);
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "15mb" })); // photos arrive as base64

// ── Health ───────────────────────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "fieldflow-api",
    version: "0.1.0",
    ts: new Date().toISOString(),
  });
});

// ── Public (no login) — rate limited ─────────────────────────────────────────
const publicLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30, // per IP per minute
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/public", publicLimiter, publicRouter);

// ── Homeowner routes (per-project invite allowlist) ──────────────────────────
// authenticateHomeowner pulls :projectId from req.params or req.query and checks
// the invite allowlist before the router runs.
app.use("/api/homeowner", homeownerRouter);

// ── Cron (header-key protected) ──────────────────────────────────────────────
app.use("/cron", cronRouter);

// ── Staff (super/admin/pm) ───────────────────────────────────────────────────
app.use("/api/projects", authenticateStaff, projectsRouter);
app.use("/api/dispatches", authenticateStaff, dispatchesRouter);
app.use("/api/photos", authenticateStaff, photosRouter);
app.use("/api/alerts", authenticateStaff, alertsRouter);

// ── 404 ──────────────────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: "Not found" }));

// ── Errors ───────────────────────────────────────────────────────────────────
app.use(sentryErrorHandler);

// ── Startup ───────────────────────────────────────────────────────────────────
async function start() {
  try {
    await pool.query("SELECT 1");
    console.log("✓ fieldflow-api: database connected");
  } catch (err) {
    console.error("✗ fieldflow-api: database connection failed:", err.message);
    process.exit(1);
  }
  app.listen(PORT, () => {
    console.log(`✓ fieldflow-api listening on :${PORT}`);
  });
}
start();
