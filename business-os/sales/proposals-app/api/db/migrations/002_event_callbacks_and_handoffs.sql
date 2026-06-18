ALTER TABLE documents
  ADD COLUMN IF NOT EXISTS client_id TEXT;

CREATE INDEX IF NOT EXISTS idx_documents_client_id ON documents (client_id);

CREATE TABLE IF NOT EXISTS document_event_deliveries (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id       UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  event_type        TEXT NOT NULL,
  delivery_target   TEXT NOT NULL,
  idempotency_key   TEXT NOT NULL UNIQUE,
  status            TEXT NOT NULL DEFAULT 'pending',
  attempts          INTEGER NOT NULL DEFAULT 0,
  delivered_at      TIMESTAMPTZ,
  last_response_code INTEGER,
  last_error        TEXT,
  payload           JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS document_event_deliveries_updated_at ON document_event_deliveries;
CREATE TRIGGER document_event_deliveries_updated_at
  BEFORE UPDATE ON document_event_deliveries
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX IF NOT EXISTS idx_document_event_deliveries_document
  ON document_event_deliveries (document_id);
CREATE INDEX IF NOT EXISTS idx_document_event_deliveries_status
  ON document_event_deliveries (status);

CREATE TABLE IF NOT EXISTS document_handoffs (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id      UUID NOT NULL UNIQUE REFERENCES documents(id) ON DELETE CASCADE,
  client_id        TEXT NOT NULL,
  proposal_status  TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'pending',
  attempts         INTEGER NOT NULL DEFAULT 0,
  artifact_path    TEXT,
  profile_path     TEXT,
  payload          JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_error       TEXT,
  triggered_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at     TIMESTAMPTZ,
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS document_handoffs_updated_at ON document_handoffs;
CREATE TRIGGER document_handoffs_updated_at
  BEFORE UPDATE ON document_handoffs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX IF NOT EXISTS idx_document_handoffs_client_id
  ON document_handoffs (client_id);
CREATE INDEX IF NOT EXISTS idx_document_handoffs_status
  ON document_handoffs (status);
