-- proposals-app migration 006 — FORCE row-level security (ADR-001 H1b — FINAL step)
--
-- RUN ONLY after the live cross-tenant negative test passes (insert a fake-workspace row,
-- query as app_runtime with tenant-zero context, confirm zero rows). FORCE binds the table
-- OWNER too, so even owner connections can no longer bypass tenant isolation — this is the
-- permanent ADR model. Until this runs, the owner role can still see all rows.
SET search_path = fieldflow, public;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['documents','document_event_deliveries','document_handoffs']::text[] LOOP
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
  END LOOP;
END $$;
