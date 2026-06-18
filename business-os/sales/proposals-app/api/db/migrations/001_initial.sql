-- proposals-app: initial schema
-- Run once against the Neon neondb database

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$ BEGIN
  CREATE TYPE doc_type AS ENUM ('proposal', 'contract');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE doc_status AS ENUM ('draft', 'sent', 'viewed', 'signed', 'paid', 'archived');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS documents (
  -- Identity
  id                     UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                   VARCHAR(16) UNIQUE NOT NULL,

  -- Classification
  type                   doc_type    NOT NULL DEFAULT 'proposal',
  status                 doc_status  NOT NULL DEFAULT 'draft',

  -- Client
  client_name            TEXT        NOT NULL,
  client_email           TEXT        NOT NULL,
  client_company         TEXT,
  client_phone           TEXT,
  airtable_record_id     TEXT,

  -- Content
  title                  TEXT        NOT NULL,
  intro                  TEXT,
  sections               JSONB       NOT NULL DEFAULT '[]',
  phases                 JSONB       NOT NULL DEFAULT '[]',
  terms                  TEXT,

  -- Pricing (cents)
  total_amount           INTEGER     NOT NULL DEFAULT 0,
  deposit_amount         INTEGER     NOT NULL DEFAULT 0,

  -- Lineage
  converted_from_id      UUID        REFERENCES documents(id) ON DELETE SET NULL,

  -- Timestamps
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_at                TIMESTAMPTZ,
  viewed_at              TIMESTAMPTZ,
  view_count             INTEGER     NOT NULL DEFAULT 0,
  signed_at              TIMESTAMPTZ,
  paid_at                TIMESTAMPTZ,

  -- Signature
  signature_type         TEXT,
  signature_data         TEXT,
  signature_ip           TEXT,
  signature_user_agent   TEXT,

  -- Stripe
  stripe_payment_intent_id    TEXT,
  stripe_payment_status       TEXT,
  stripe_checkout_session_id  TEXT,

  -- Internal
  internal_notes         TEXT
);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS documents_updated_at ON documents;
CREATE TRIGGER documents_updated_at
  BEFORE UPDATE ON documents
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE INDEX IF NOT EXISTS idx_documents_slug        ON documents (slug);
CREATE INDEX IF NOT EXISTS idx_documents_status      ON documents (status);
CREATE INDEX IF NOT EXISTS idx_documents_type        ON documents (type);
CREATE INDEX IF NOT EXISTS idx_documents_client_email ON documents (client_email);
