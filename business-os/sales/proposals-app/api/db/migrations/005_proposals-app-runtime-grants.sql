-- proposals-app migration 005 — app_runtime grants on the proposals tables (ADR-001 H1b)
--
-- app_runtime already exists platform-wide (LOGIN, NOBYPASSRLS — the request role that makes
-- RLS enforce). This grants it CRUD on the fieldflow proposals tables + schema usage, and sets
-- default privileges so future fieldflow tables auto-grant. Idempotent; run as owner.
SET search_path = fieldflow, public;

GRANT USAGE ON SCHEMA fieldflow TO app_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE
  ON documents, document_event_deliveries, document_handoffs
  TO app_runtime;
ALTER DEFAULT PRIVILEGES IN SCHEMA fieldflow
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_runtime;
