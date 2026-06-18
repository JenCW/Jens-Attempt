-- B&F Context Stream schema
-- Run via: node db/migrate.js

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS vector;

CREATE SCHEMA IF NOT EXISTS bfcs;

-- Directives (the canonical SOPs)
CREATE TABLE IF NOT EXISTS bfcs.directives (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  status        text not null check (status in ('draft','active','archived')) default 'draft',
  current_version_id uuid,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- Versioned content for each directive
CREATE TABLE IF NOT EXISTS bfcs.directive_versions (
  id            uuid primary key default gen_random_uuid(),
  directive_id  uuid references bfcs.directives(id) on delete cascade,
  content       text not null,
  created_by    text not null,
  created_at    timestamptz default now(),
  approved_by   text,
  approved_at   timestamptz
);

-- Add FK from directives.current_version_id → directive_versions.id (deferred to avoid circular dep)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'directives_current_version_id_fkey'
    AND table_schema = 'bfcs'
  ) THEN
    ALTER TABLE bfcs.directives
      ADD CONSTRAINT directives_current_version_id_fkey
      FOREIGN KEY (current_version_id)
      REFERENCES bfcs.directive_versions(id)
      DEFERRABLE INITIALLY DEFERRED;
  END IF;
END $$;

-- Execution log
CREATE TABLE IF NOT EXISTS bfcs.executions (
  id              uuid primary key default gen_random_uuid(),
  directive_id    uuid,
  executor        text not null,
  status          text not null,
  result_summary  text,
  created_at      timestamptz default now()
);

-- Session log
CREATE TABLE IF NOT EXISTS bfcs.sessions (
  id          uuid primary key default gen_random_uuid(),
  agent       text not null,
  task        text,
  created_at  timestamptz default now()
);

-- Session wrap — cross-session handoff written by /wrap, read by /prime.
-- Supports multiple parallel open threads via status field.
--   status: 'open' (work still in flight) / 'closed' (wrapped) / 'superseded' (older row for same branch).
-- /sessions/open returns all rows where status='open' so /prime can surface every in-flight thread,
-- not just the most recently closed one.
CREATE TABLE IF NOT EXISTS bfcs.session_wraps (
  id              uuid primary key default gen_random_uuid(),
  topic           text,
  branch          text,
  status          text not null default 'closed' check (status in ('open', 'closed', 'superseded')),
  completed       jsonb not null default '[]',
  next_session    text not null,
  lessons         jsonb not null default '[]',
  contract        jsonb default null,
  created_at      timestamptz default now()
);

CREATE INDEX IF NOT EXISTS idx_session_wraps_created ON bfcs.session_wraps(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_session_wraps_status_branch ON bfcs.session_wraps(status, branch);
CREATE INDEX IF NOT EXISTS idx_session_wraps_status_created ON bfcs.session_wraps(status, created_at DESC);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_directives_status ON bfcs.directives(status);
CREATE INDEX IF NOT EXISTS idx_directive_versions_directive_id ON bfcs.directive_versions(directive_id);
CREATE INDEX IF NOT EXISTS idx_executions_directive_id ON bfcs.executions(directive_id);
CREATE INDEX IF NOT EXISTS idx_sessions_agent ON bfcs.sessions(agent);

-- RAG: semantic index over markdown and structured sources
-- Embedder: Voyage AI voyage-3 → 1024 dims (Anthropic's recommended)
CREATE TABLE IF NOT EXISTS bfcs.rag_chunks (
  id            uuid primary key default gen_random_uuid(),
  source        text not null default 'markdown',
  file_path     text not null,
  chunk_index   int  not null,
  content       text not null,
  content_hash  text not null,
  token_count   int,
  embedding     vector(1024),
  metadata      jsonb default '{}'::jsonb,
  updated_at    timestamptz default now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_rag_chunks_file_chunk
  ON bfcs.rag_chunks(file_path, chunk_index);

CREATE INDEX IF NOT EXISTS idx_rag_chunks_source
  ON bfcs.rag_chunks(source);

-- HNSW index for cosine similarity (pgvector 0.5+). Safe to re-run.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = 'bfcs'
      AND indexname = 'idx_rag_chunks_embedding_hnsw'
  ) THEN
    EXECUTE 'CREATE INDEX idx_rag_chunks_embedding_hnsw
             ON bfcs.rag_chunks
             USING hnsw (embedding vector_cosine_ops)';
  END IF;
END $$;

-- 2026-04-20: confidence field on memory_nodes so stored facts can be tagged
-- high/medium/low. Default 'high' preserves pre-existing rows. Idempotent —
-- only runs if the table exists (created outside this schema file on Neon).
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_name = 'memory_nodes'
  ) THEN
    -- Column
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_name = 'memory_nodes' AND column_name = 'confidence'
    ) THEN
      EXECUTE 'ALTER TABLE memory_nodes ADD COLUMN confidence text NOT NULL DEFAULT ''high''';
    END IF;

    -- Check constraint
    IF NOT EXISTS (
      SELECT 1 FROM information_schema.table_constraints
      WHERE constraint_name = 'memory_nodes_confidence_check'
    ) THEN
      EXECUTE 'ALTER TABLE memory_nodes ADD CONSTRAINT memory_nodes_confidence_check CHECK (confidence IN (''high'', ''medium'', ''low''))';
    END IF;
  END IF;
END $$;

-- 2026-04-28: BF Agent Bridge v0.1 — Claude Code <-> ChatGPT relay.
-- Two endpoints (POST /bridge/message, GET /bridge/inbox). Pending until read,
-- then flips to delivered. v0.2 will add approval workflow, threading, ACKs.
CREATE TABLE IF NOT EXISTS bfcs.bridge_messages (
  id            uuid primary key default gen_random_uuid(),
  from_actor    text not null,
  to_actor      text not null,
  body          text not null,
  status        text not null default 'pending'
                check (status in ('pending', 'delivered')),
  created_at    timestamptz default now(),
  delivered_at  timestamptz
);

CREATE INDEX IF NOT EXISTS idx_bridge_messages_to_status
  ON bfcs.bridge_messages(to_actor, status);
CREATE INDEX IF NOT EXISTS idx_bridge_messages_created
  ON bfcs.bridge_messages(created_at DESC);
