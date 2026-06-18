-- ADR-001 — app_runtime role + grants (committed source of truth).
--
-- The non-owner, NOBYPASSRLS request role is the load-bearing control behind forced RLS.
-- It was created out-of-band in Neon (2026-06-11) and existed only there + in operator memory —
-- so a rebuild/branch/restore would come up WITHOUT it, and RLS would silently not enforce.
-- This migration makes the role + its grants reproducible from the repo. Verified to match live
-- 2026-06-14: app_runtime rolbypassrls=false, rolcanlogin=true, non-super, CRUD on all schemas.
--
-- Run as the OWNER/migrator (DATABASE_URL). Idempotent — safe to re-run.
-- NOTE: the role PASSWORD is an operational secret and is intentionally NOT in this file.
--   Set it out-of-band:  ALTER ROLE app_runtime WITH PASSWORD '<secret>';
--   then point APP_RUNTIME_DATABASE_URL at it. The runtime self-test refuses to boot if the
--   resolved role can bypass RLS (see _platform/bf-signal/db/client.js assertNonBypassRole()).

-- 1. Role: login-capable, cannot bypass RLS, no superuser/createdb/createrole.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_runtime') THEN
    CREATE ROLE app_runtime LOGIN NOBYPASSRLS NOSUPERUSER NOCREATEDB NOCREATEROLE;
  ELSE
    ALTER ROLE app_runtime LOGIN NOBYPASSRLS NOSUPERUSER NOCREATEDB NOCREATEROLE;
  END IF;
END $$;

-- 2. Schema access. app_runtime reads/writes tenant data; it never owns or alters schema.
DO $$
DECLARE s text;
BEGIN
  FOREACH s IN ARRAY ARRAY['public', 'bfcs', 'fieldflow'] LOOP
    IF EXISTS (SELECT 1 FROM information_schema.schemata WHERE schema_name = s) THEN
      EXECUTE format('GRANT USAGE ON SCHEMA %I TO app_runtime', s);
      EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA %I TO app_runtime', s);
      EXECUTE format('GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA %I TO app_runtime', s);
      -- Future tables/sequences created by the owner are auto-granted (so a new table can never
      -- silently land ungranted and break the runtime, nor land grant-less and skip the role).
      EXECUTE format(
        'ALTER DEFAULT PRIVILEGES IN SCHEMA %I GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_runtime', s);
      EXECUTE format(
        'ALTER DEFAULT PRIVILEGES IN SCHEMA %I GRANT USAGE, SELECT ON SEQUENCES TO app_runtime', s);
    END IF;
  END LOOP;
END $$;

-- app_runtime is deliberately NOT granted any DDL (CREATE/ALTER/DROP). Schema changes run as the
-- owner/migrator only. This is what keeps "agent/runtime code can never reshape the database."
