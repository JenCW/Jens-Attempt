#!/usr/bin/env node
/**
 * branded+flow Proposals & Contracts API
 * Handles document CRUD, signature capture, Stripe payments, and event notifications.
 */

import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { pool, assertSecurePosture } from "./db/client.js";
import { requireAdminKey } from "./lib/auth.js";
import documentsRouter from "./routes/documents.js";
import publicRouter from "./routes/public.js";
import webhooksRouter from "./routes/webhooks.js";

const PORT = process.env.PORT || 4003;
const app = express();

// ── CORS ─────────────────────────────────────────────────────────────────────
app.use(cors({ origin: true, credentials: true }));

// ── Stripe webhook MUST use raw body — register BEFORE express.json() ────────
app.use("/webhooks", express.raw({ type: "application/json" }), webhooksRouter);

// ── Body parsing (all other routes) ─────────────────────────────────────────
app.use(express.json({ limit: "5mb" })); // 5mb for base64 signature images

// ── Rate limiting on public routes ──────────────────────────────────────────
const publicLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/p", publicLimiter);

// ── Health ───────────────────────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "proposals-api", ts: new Date().toISOString() });
});

// ── Admin routes (key-protected) ─────────────────────────────────────────────
app.use("/admin/documents", requireAdminKey, documentsRouter);

// ── Public client-facing routes ──────────────────────────────────────────────
app.use("/p", publicRouter);

// ── 404 ──────────────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error("unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ── Startup ───────────────────────────────────────────────────────────────────
async function start() {
  try {
    await pool.query("SELECT 1");
    console.log("✓ Database connected");
    await assertSecurePosture();
  } catch (err) {
    console.error("✗ Database boot self-test failed:", err.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`✓ proposals-api running on port ${PORT}`);
  });
}

start();
