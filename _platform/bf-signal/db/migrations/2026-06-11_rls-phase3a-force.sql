-- ADR-001 Phase 3a — STEP 10: FORCE row-level security.  ACTIVE — reproduces live state.
--
-- Applied live 2026-06-11 (commit 6da0369, by hand in the Neon console); this migration is the
-- committed source of truth so a rebuild/branch/restore comes up FORCED, not silently open.
-- Verified live 2026-06-14: all 10 tables enable=true force=true.
--
-- FORCE applies RLS to the table OWNER too. Preconditions (now met): every owner-writer of these
-- tables is cut over to app_runtime + withTenant — bf-signal and MCP both run as app_runtime, and
-- the dead owner-raw-SQL writer (_platform/mcp-server/memory-routes.js) was deleted 2026-06-14.
-- The only remaining bypass is the Neon system roles, which the runtime never uses.
--
-- Run as the OWNER/migrator (DATABASE_URL). Idempotent — safe to re-run.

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
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', t);
    RAISE NOTICE 'RLS FORCED on public.%', t;
  END LOOP;
END $$;

-- Rollback:
-- DO $$
-- DECLARE t text; tbls text[] := ARRAY['memory_nodes','events','memory_tasks','memory_todos','docs','lessons','plans','projects','diagrams','session_transcripts','action_ledger'];
-- BEGIN
--   FOREACH t IN ARRAY tbls LOOP EXECUTE format('ALTER TABLE public.%I NO FORCE ROW LEVEL SECURITY', t); END LOOP;
-- END $$;
