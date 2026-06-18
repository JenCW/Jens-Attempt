const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });
const express = require("express");
const pool = require("./db/client");
const { ownerConnect, assertNonBypassRole } = require("./db/client");

const app = express();
app.use(express.json());

// Routes
app.use("/", require("./routes/health"));
app.use("/", require("./routes/bootstrap"));
app.use("/", require("./routes/executions"));
app.use("/", require("./routes/sessions"));
app.use("/api/memory", require("./routes/memory"));
app.use("/", require("./routes/rag"));
app.use("/", require("./routes/bridge"));

// 404 fallback
app.use((req, res) => {
  res
    .status(404)
    .json({ ok: false, error: `No route: ${req.method} ${req.path}` });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("[server] Unhandled error:", err);
  res.status(500).json({ ok: false, error: "Internal server error" });
});

// Boot-time DDL runs as the owner/migrator (DATABASE_URL), not the app_runtime request role.
async function runMigrations() {
  const fs = require("fs");
  const path = require("path");
  const sql = fs.readFileSync(path.join(__dirname, "db/schema.sql"), "utf8");
  const client = ownerConnect();
  await client.connect();
  try {
    await client.query(sql);
    console.log("[startup] Migrations applied (as owner).");
  } catch (err) {
    console.error("[startup] Migration error:", err.message);
  } finally {
    await client.end();
  }
}

const PORT = process.env.PORT || 3100;

// Keep Render free-tier services warm
const https = require("https");
const WARMUP_URLS = [
  "https://bf-context-stream.onrender.com/health",
  "https://brandedflow.onrender.com/health",
  "https://n8n-automation-r6iy.onrender.com/healthz",
  "https://bf-broker.onrender.com/health",
];
const WARMUP_INTERVAL_MS = 5 * 60 * 1000;

function warmupPing(url) {
  https
    .get(url, (res) => {
      console.log(`[warmup] ${url} → ${res.statusCode}`);
    })
    .on("error", (err) => {
      console.error(`[warmup] ${url} error: ${err.message}`);
    });
}

setInterval(() => {
  WARMUP_URLS.forEach(warmupPing);
}, WARMUP_INTERVAL_MS);

// Halt before listening if the request role can bypass RLS — fail closed, never serve insecure.
assertNonBypassRole()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[bf-context-stream] Listening on port ${PORT}`);
      runMigrations().catch((err) => {
        console.error("[startup] Migration failed (non-fatal):", err.message);
      });
    });
  })
  .catch((err) => {
    console.error(`[startup] ${err.message}`);
    process.exit(1);
  });
