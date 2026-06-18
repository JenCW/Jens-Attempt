-- FieldFlow v1 — initial schema
-- Runs idempotently; safe to re-apply.
-- All FieldFlow tables live in the `fieldflow` schema so they never collide
-- with other apps sharing the same Neon database (e.g. proposals-app).

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE SCHEMA IF NOT EXISTS fieldflow;
SET search_path TO fieldflow, public;

-- ── Enums ────────────────────────────────────────────────────────────────────
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('super', 'admin', 'pm');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE dispatch_status AS ENUM ('draft', 'sent', 'partially_confirmed', 'all_confirmed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE delivery_status AS ENUM ('queued', 'sent', 'delivered', 'failed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE recipient_response AS ENUM ('got_it', 'cant_do_it');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE alert_type AS ENUM ('no_confirm_2hr', 'dispatch_failed', 'ai_fallback_used');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ── Trigger helper ──────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ── Builders ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS builders (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name           TEXT        NOT NULL,
  slug           TEXT        UNIQUE NOT NULL,
  brand_color    TEXT        DEFAULT '#1AAEC7',
  logo_url       TEXT,
  timezone       TEXT        NOT NULL DEFAULT 'America/Los_Angeles',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
DROP TRIGGER IF EXISTS builders_updated_at ON builders;
CREATE TRIGGER builders_updated_at BEFORE UPDATE ON builders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── Users (super/admin/pm) ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  builder_id     UUID        NOT NULL REFERENCES builders(id) ON DELETE CASCADE,
  email          TEXT        UNIQUE NOT NULL,
  name           TEXT        NOT NULL,
  phone          TEXT,
  role           user_role   NOT NULL DEFAULT 'super',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
DROP TRIGGER IF EXISTS users_updated_at ON users;
CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE INDEX IF NOT EXISTS idx_users_builder ON users (builder_id);

-- ── Projects ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS projects (
  id                    UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  builder_id            UUID        NOT NULL REFERENCES builders(id) ON DELETE CASCADE,
  slug                  TEXT        UNIQUE NOT NULL,
  name                  TEXT        NOT NULL,
  address               TEXT,
  homeowner_email       TEXT        NOT NULL,
  homeowner_name        TEXT,
  current_status_text   TEXT        DEFAULT '',
  archived              BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);
DROP TRIGGER IF EXISTS projects_updated_at ON projects;
CREATE TRIGGER projects_updated_at BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE INDEX IF NOT EXISTS idx_projects_builder ON projects (builder_id);
CREATE INDEX IF NOT EXISTS idx_projects_homeowner_email ON projects (homeowner_email);

-- ── Homeowner invites (server-side allowlist) ───────────────────────────────
CREATE TABLE IF NOT EXISTS homeowner_invites (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id     UUID        NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  email          TEXT        NOT NULL,
  invited_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (project_id, email)
);
CREATE INDEX IF NOT EXISTS idx_homeowner_invites_email ON homeowner_invites (email);

-- ── Trades cache (Airtable → Postgres, one-way sync) ────────────────────────
CREATE TABLE IF NOT EXISTS trades_cache (
  id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  builder_id          UUID        NOT NULL REFERENCES builders(id) ON DELETE CASCADE,
  airtable_record_id  TEXT        UNIQUE NOT NULL,
  name                TEXT        NOT NULL,
  contact_name        TEXT,
  phone               TEXT,
  email               TEXT,
  trade_category      TEXT,
  last_synced_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_trades_cache_builder ON trades_cache (builder_id);

-- ── Project ↔ trade (which trades are active on a project) ──────────────────
CREATE TABLE IF NOT EXISTS project_trades (
  project_id  UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  trade_id    UUID NOT NULL REFERENCES trades_cache(id) ON DELETE CASCADE,
  added_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (project_id, trade_id)
);

-- ── Notes (what the super captured) ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notes (
  id                 UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id         UUID        NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  author_user_id     UUID        REFERENCES users(id) ON DELETE SET NULL,
  raw_text           TEXT        NOT NULL,
  cleaned_text       TEXT,
  homeowner_visible  BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_notes_project ON notes (project_id, created_at DESC);

-- ── Dispatches (the approved Send) ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS dispatches (
  id                 UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
  note_id            UUID            NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  project_id         UUID            NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  idempotency_key    TEXT            UNIQUE NOT NULL,
  ai_suggested       JSONB           NOT NULL DEFAULT '[]',
  ai_fallback_used   BOOLEAN         NOT NULL DEFAULT FALSE,
  final_trades       JSONB           NOT NULL DEFAULT '[]',
  urgency            TEXT,
  approved_by        UUID            REFERENCES users(id) ON DELETE SET NULL,
  status             dispatch_status NOT NULL DEFAULT 'draft',
  sent_at            TIMESTAMPTZ,
  created_at         TIMESTAMPTZ     NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ     NOT NULL DEFAULT now()
);
DROP TRIGGER IF EXISTS dispatches_updated_at ON dispatches;
CREATE TRIGGER dispatches_updated_at BEFORE UPDATE ON dispatches
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE INDEX IF NOT EXISTS idx_dispatches_project ON dispatches (project_id, created_at DESC);

-- ── Dispatch recipients (one row per trade per dispatch) ────────────────────
CREATE TABLE IF NOT EXISTS dispatch_recipients (
  id                  UUID              PRIMARY KEY DEFAULT gen_random_uuid(),
  dispatch_id         UUID              NOT NULL REFERENCES dispatches(id) ON DELETE CASCADE,
  trade_id            UUID              REFERENCES trades_cache(id) ON DELETE SET NULL,
  trade_name          TEXT              NOT NULL,
  phone               TEXT,
  email               TEXT,
  confirm_token       TEXT              UNIQUE NOT NULL,
  token_consumed_at   TIMESTAMPTZ,
  delivery_status     delivery_status   NOT NULL DEFAULT 'queued',
  delivery_attempts   INTEGER           NOT NULL DEFAULT 0,
  delivered_at        TIMESTAMPTZ,
  response            recipient_response,
  responded_at        TIMESTAMPTZ,
  responded_ip        TEXT,
  responded_ua        TEXT,
  created_at          TIMESTAMPTZ       NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_recipients_dispatch ON dispatch_recipients (dispatch_id);
CREATE INDEX IF NOT EXISTS idx_recipients_token ON dispatch_recipients (confirm_token);

-- ── Photos ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS photos (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id     UUID        NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  note_id        UUID        REFERENCES notes(id) ON DELETE SET NULL,
  url            TEXT        NOT NULL,
  thumbnail_url  TEXT,
  width          INTEGER,
  height         INTEGER,
  bytes          INTEGER,
  uploaded_by    UUID        REFERENCES users(id) ON DELETE SET NULL,
  taken_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_photos_project ON photos (project_id, taken_at DESC);

-- ── Alerts (super's alert list) ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS alerts (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type           alert_type  NOT NULL,
  payload        JSONB       NOT NULL DEFAULT '{}',
  read_at        TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_alerts_user ON alerts (user_id, created_at DESC);

-- ── Rate-limit tracking for public confirm endpoint ─────────────────────────
CREATE TABLE IF NOT EXISTS confirm_rate_log (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  ip          TEXT        NOT NULL,
  token_tried TEXT        NOT NULL,
  succeeded   BOOLEAN     NOT NULL DEFAULT FALSE,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_confirm_rate_log_ip_time ON confirm_rate_log (ip, attempted_at DESC);
