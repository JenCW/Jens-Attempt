/**
 * Database Helper - SQLite (local) or Postgres (Neon) wrapper
 *
 * Why this exists:
 * - Local dev: SQLite file is easiest.
 * - Cloud persistent: use Postgres via DATABASE_URL (Neon recommended).
 *
 * This module provides a minimal, consistent API used by `_platform/mcp-server/index.js`:
 * - db.exec(sql)
 * - db.prepare(sql).run(...args)
 * - db.prepare(sql).get(...args)
 * - db.prepare(sql).all(...args)
 */

const sqlite3 = require('sqlite3').verbose();

let PgPool;
try {
  // eslint-disable-next-line global-require
  ({ Pool: PgPool } = require('pg'));
} catch (e) {
  PgPool = null;
}

function convertQmarkParamsToPg(sql) {
  let index = 0;
  return sql.replace(/\?/g, () => {
    index += 1;
    return `$${index}`;
  });
}

function shouldUsePgSsl(databaseUrl) {
  if (!databaseUrl) return false;
  if (databaseUrl.includes('sslmode=require')) return true;
  if (databaseUrl.includes('neon.tech')) return true;
  return false;
}

class Database {
  constructor(dbPathOrOptions) {
    const options = typeof dbPathOrOptions === 'string'
      ? { dbPath: dbPathOrOptions }
      : (dbPathOrOptions || {});

    this.dialect = options.databaseUrl ? 'postgres' : 'sqlite';

    if (this.dialect === 'postgres') {
      if (!PgPool) {
        throw new Error('Postgres requested (DATABASE_URL set) but dependency "pg" is not installed');
      }
      const ssl = shouldUsePgSsl(options.databaseUrl) ? { rejectUnauthorized: false } : undefined;
      this.pool = new PgPool({ connectionString: options.databaseUrl, ssl });
      this.db = null;
      return;
    }

    if (!options.dbPath) {
      throw new Error('SQLite dbPath is required when DATABASE_URL is not set');
    }

    this.pool = null;
    this.db = new sqlite3.Database(options.dbPath, (err) => {
      if (err) throw err;
    });
  }

  exec(sql) {
    if (this.dialect === 'postgres') {
      return this.pool.query(sql).then(() => undefined);
    }

    return new Promise((resolve, reject) => {
      this.db.exec(sql, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }

  prepare(sql) {
    if (this.dialect === 'postgres') {
      return new StatementPg(this.pool, sql);
    }
    return new StatementSqlite(this.db.prepare(sql));
  }

  close() {
    if (this.dialect === 'postgres') {
      return this.pool.end();
    }

    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
}

class StatementSqlite {
  constructor(stmt) {
    this.stmt = stmt;
  }

  run(...args) {
    return new Promise((resolve, reject) => {
      this.stmt.run(...args, function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ lastInsertRowid: this.lastID, changes: this.changes });
        }
      });
    });
  }

  get(...args) {
    return new Promise((resolve, reject) => {
      this.stmt.get(...args, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  all(...args) {
    return new Promise((resolve, reject) => {
      this.stmt.all(...args, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }
}

class StatementPg {
  constructor(pool, sql) {
    this.pool = pool;
    this.sql = sql;
  }

  async run(...args) {
    const sql = convertQmarkParamsToPg(this.sql);
    const result = await this.pool.query(sql, args);
    const insertedId = result?.rows?.[0]?.id ?? null;
    return { lastInsertRowid: insertedId, changes: result.rowCount };
  }

  async get(...args) {
    const sql = convertQmarkParamsToPg(this.sql);
    const result = await this.pool.query(sql, args);
    return result.rows[0];
  }

  async all(...args) {
    const sql = convertQmarkParamsToPg(this.sql);
    const result = await this.pool.query(sql, args);
    return result.rows;
  }
}

module.exports = Database;
