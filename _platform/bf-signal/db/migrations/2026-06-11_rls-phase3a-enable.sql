-- ADR-001 Phase 3a — STEP 7: enable row-level security + tenant-isolation policy.
-- Run as the OWNER/migrator (DATABASE_URL). Idempotent. Reversible (see the rollback block).
--
-- After this runs, RLS applies to non-owner roles (app_runtime). The owner still bypasses
-- until the FORCE migration. So: apply this, verify the app + cross-tenant negative test as
-- app_runtime, THEN apply 2026-06-11_rls-phase3a-force.sql.
--
-- Predicate uses NULLIF(current_setting('app.workspace_id', true), '')::uuid. missing_ok=true
-- avoids an error when the GUC was never set; NULLIF('') handles the case where a custom GUC,
-- once set in a session, reads back as '' (empty) after the transaction ends. Either way the
-- predicate is NULL → ZERO rows. Fail closed: a query that forgets to open a tenant transaction
-- sees nothing, never another tenant's rows.

DO $$
DECLARE
  t text;
  owned_tables text[] := ARRAY[
    'memory_nodes', 'events', 'memory_tasks', 'memory_todos',
    'docs', 'lessons', 'plans', 'projects',
    'diagrams', 'session_transcripts'
  ];
BEGIN
  FOREACH t IN ARRAY owned_tables LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON public.%I', t);
    EXECUTE format($f$
      CREATE POLICY tenant_isolation ON public.%I
        USING (workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid)
        WITH CHECK (workspace_id = NULLIF(current_setting('app.workspace_id', true), '')::uuid)
    $f$, t);
    RAISE NOTICE 'RLS enabled + tenant_isolation policy on public.%', t;
  END LOOP;
END $$;

-- Rollback (only if a problem surfaces before FORCE):
-- DO $$
-- DECLARE t text; tbls text[] := ARRAY['memory_nodes','events','memory_tasks','memory_todos','docs','lessons','plans','projects','diagrams','session_transcripts','action_ledger'];
-- BEGIN
--   FOREACH t IN ARRAY tbls LOOP
--     EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON public.%I', t);
--     EXECUTE format('ALTER TABLE public.%I DISABLE ROW LEVEL SECURITY', t);
--   END LOOP;
-- END $$;
