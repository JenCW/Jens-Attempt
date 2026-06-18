import pg from "pg";

const { Pool } = pg;

const connectionString = process.env.FIELDFLOW_DATABASE_URL || process.env.DATABASE_URL;

if (!connectionString) {
  console.error("ERROR: FIELDFLOW_DATABASE_URL is required");
  process.exit(1);
}

export const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

// Every connection drawn from the pool starts with FieldFlow's schema first
// on the search path, so unqualified table names resolve to fieldflow.*
pool.on("connect", (client) => {
  client.query("SET search_path TO fieldflow, public").catch((err) => {
    console.error("pg pool: failed to set search_path:", err.message);
  });
});

pool.on("error", (err) => {
  console.error("pg pool error:", err.message);
});

export async function query(text, params) {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  if (duration > 1000) {
    console.warn(`slow query (${duration}ms):`, text.slice(0, 80));
  }
  return res;
}

export async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
