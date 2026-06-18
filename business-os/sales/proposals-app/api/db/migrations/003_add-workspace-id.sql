-- proposals-app migration 003 — tenant key (workspace_id) for forced RLS (ADR-001 H1b)
--
-- Adds the canonical platform tenant key to the three client-PII tables, backfills every
-- existing row to tenant-zero (branded+Flow itself), then makes it NOT NULL. RLS is enabled
-- in 004; FORCE is held until 006 (after the live cross-tenant negative test passes).
--
-- MUST deploy together with the withTenant()-wrapped routes — once 004 enables RLS, any query
-- without app.workspace_id set returns zero rows. Backfill is non-negotiable: skipping it leaves
-- NULL workspace_id rows that RLS hides (looks like total data loss).
SET search_path = fieldflow, public;

-- tenant-zero: same workspace_id used platform-wide (bf-Signal memory tables, etc.).
ALTER TABLE documents                 ADD COLUMN IF NOT EXISTS workspace_id UUID;
ALTER TABLE document_event_deliveries ADD COLUMN IF NOT EXISTS workspace_id UUID;
ALTER TABLE document_handoffs         ADD COLUMN IF NOT EXISTS workspace_id UUID;

-- Backfill: documents → tenant-zero; child tables inherit their parent document's workspace.
UPDATE documents
   SET workspace_id = '0d16948a-223f-48cc-9eaf-73c8c5a26f42'::uuid
 WHERE workspace_id IS NULL;
UPDATE document_event_deliveries c
   SET workspace_id = d.workspace_id
  FROM documents d
 WHERE c.document_id = d.id AND c.workspace_id IS NULL;
UPDATE document_handoffs c
   SET workspace_id = d.workspace_id
  FROM documents d
 WHERE c.document_id = d.id AND c.workspace_id IS NULL;
-- Any orphan child rows (should not exist — FK ON DELETE CASCADE) → tenant-zero.
UPDATE document_event_deliveries SET workspace_id = '0d16948a-223f-48cc-9eaf-73c8c5a26f42'::uuid WHERE workspace_id IS NULL;
UPDATE document_handoffs         SET workspace_id = '0d16948a-223f-48cc-9eaf-73c8c5a26f42'::uuid WHERE workspace_id IS NULL;

-- DEFAULT tenant-zero eases the single-tenant transition window. NOT an isolation hole:
-- the RLS WITH CHECK in 004 still requires the active app.workspace_id to match the row,
-- so a write with no tenant context is rejected, not silently defaulted into tenant-zero.
ALTER TABLE documents                 ALTER COLUMN workspace_id SET DEFAULT '0d16948a-223f-48cc-9eaf-73c8c5a26f42'::uuid;
ALTER TABLE document_event_deliveries ALTER COLUMN workspace_id SET DEFAULT '0d16948a-223f-48cc-9eaf-73c8c5a26f42'::uuid;
ALTER TABLE document_handoffs         ALTER COLUMN workspace_id SET DEFAULT '0d16948a-223f-48cc-9eaf-73c8c5a26f42'::uuid;

ALTER TABLE documents                 ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE document_event_deliveries ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE document_handoffs         ALTER COLUMN workspace_id SET NOT NULL;

CREATE INDEX IF NOT EXISTS idx_documents_workspace_id                 ON documents (workspace_id);
CREATE INDEX IF NOT EXISTS idx_document_event_deliveries_workspace_id ON document_event_deliveries (workspace_id);
CREATE INDEX IF NOT EXISTS idx_document_handoffs_workspace_id         ON document_handoffs (workspace_id);
