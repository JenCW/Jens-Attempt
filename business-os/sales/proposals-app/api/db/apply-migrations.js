import fs from "fs/promises";
import path from "path";
import pg from "pg";
import { fileURLToPath } from "url";

const { Pool } = pg;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.join(__dirname, "migrations");

if (!process.env.DATABASE_URL) {
  console.error("ERROR: DATABASE_URL is required");
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function ensureMigrationTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
}

async function listMigrations() {
  const entries = await fs.readdir(MIGRATIONS_DIR);
  return entries.filter((name) => name.endsWith(".sql")).sort();
}

async function applyMigration(client, filename) {
  const migrationId = filename.replace(/\.sql$/, "");
  const exists = await client.query(
    "SELECT 1 FROM schema_migrations WHERE id = $1 LIMIT 1",
    [migrationId]
  );

  if (exists.rowCount > 0) {
    return { migrationId, skipped: true };
  }

  const sqlPath = path.join(MIGRATIONS_DIR, filename);
  const sql = await fs.readFile(sqlPath, "utf8");

  await client.query("BEGIN");
  try {
    await client.query(sql);
    await client.query("INSERT INTO schema_migrations (id) VALUES ($1)", [migrationId]);
    await client.query("COMMIT");
    return { migrationId, skipped: false };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}

async function run() {
  const client = await pool.connect();
  try {
    await ensureMigrationTable(client);
    const migrations = await listMigrations();

    if (!migrations.length) {
      console.log("No migrations found.");
      return;
    }

    for (const filename of migrations) {
      const result = await applyMigration(client, filename);
      if (result.skipped) {
        console.log(`SKIP ${result.migrationId}`);
      } else {
        console.log(`APPLY ${result.migrationId}`);
      }
    }

    console.log("Migrations complete.");
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch((error) => {
  console.error("Migration failed:", error.message);
  process.exit(1);
});
