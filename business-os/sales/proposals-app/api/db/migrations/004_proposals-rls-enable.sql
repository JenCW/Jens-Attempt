-- proposals-app migration 004 — ENABLE row-level security + tenant_isolation policy (ADR-001 H1b)
--
-- ENABLE (not FORCE — 006 forces, after the live negative test). The policy is fail-closed:
-- if app.workspace_id is unset/empty, NULLIF(...)::uuid is NULL and `workspace_id = NULL` is
-- never true, so the query sees ZERO rows. Mirrors the bf-Signal Phase 3a policy exactly.
SET search_path = fieldflow, public;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['documents','document_event_deliveries','document_handoffs']::text[] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON %I', t);
    EXECUTE format(
      'CREATE POLICY tenant_isolation ON %I '
      || 'USING (workspace_id = NULLIF(current_setting(''app.workspace_id'', true), '''')::uuid) '
      || 'WITH CHECK (workspace_id = NULLIF(current_setting(''app.workspace_id'', true), '''')::uuid)',
      t);
  END LOOP;
END $$;
