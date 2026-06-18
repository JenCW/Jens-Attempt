-- Self-Hosted ContextStream-Compatible Memory Database Schema
-- PostgreSQL (for use with Neon or other PostgreSQL databases)
--
-- This schema replicates ContextStream's memory model for self-hosting:
-- - Nodes (facts, decisions, preferences, constraints, habits, lessons)
-- - Events (session history, implementations, notes, decisions, etc.)
-- - Tasks & Todos
-- - Docs & Diagrams
-- - Session transcripts
--
-- Scoped by workspace_id and project_id for multi-tenant support.

-- ==================== Core Tables ====================

-- Workspaces
CREATE TABLE IF NOT EXISTS workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Projects (within workspaces)
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==================== Memory Nodes ====================

CREATE TYPE node_type AS ENUM (
  'fact',
  'decision',
  'preference',
  'constraint',
  'habit',
  'lesson'
);

CREATE TABLE IF NOT EXISTS memory_nodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  node_type node_type NOT NULL,
  title VARCHAR(500) NOT NULL,
  content TEXT NOT NULL,
  tags TEXT[], -- Array of tags for filtering
  superseded_by UUID REFERENCES memory_nodes(id) ON DELETE SET NULL,
  superseded_at TIMESTAMP WITH TIME ZONE,
  supersede_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  
  -- Indexes for fast lookups
  CONSTRAINT node_type_check CHECK (node_type IN ('fact', 'decision', 'preference', 'constraint', 'habit', 'lesson'))
);

CREATE INDEX idx_nodes_workspace ON memory_nodes(workspace_id);
CREATE INDEX idx_nodes_project ON memory_nodes(project_id);
CREATE INDEX idx_nodes_type ON memory_nodes(node_type);
CREATE INDEX idx_nodes_tags ON memory_nodes USING GIN(tags);
CREATE INDEX idx_nodes_superseded ON memory_nodes(superseded_by) WHERE superseded_by IS NOT NULL;

-- ==================== Events ====================

CREATE TYPE event_type AS ENUM (
  'decision',
  'preference',
  'insight',
  'note',
  'implementation',
  'task',
  'bug',
  'feature',
  'plan',
  'correction',
  'lesson',
  'warning',
  'frustration',
  'conversation',
  'session_snapshot'
);

CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  event_type event_type NOT NULL,
  title VARCHAR(500) NOT NULL,
  content TEXT,
  tags TEXT[],
  importance VARCHAR(20) DEFAULT 'medium', -- low, medium, high, critical
  metadata JSONB, -- Flexible metadata storage
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_events_workspace ON events(workspace_id);
CREATE INDEX idx_events_project ON events(project_id);
CREATE INDEX idx_events_type ON events(event_type);
CREATE INDEX idx_events_created ON events(created_at DESC);
CREATE INDEX idx_events_tags ON events USING GIN(tags);
CREATE INDEX idx_events_metadata ON events USING GIN(metadata);

-- ==================== Tasks ====================

CREATE TYPE task_status AS ENUM (
  'pending',
  'in_progress',
  'completed',
  'blocked',
  'cancelled'
);

CREATE TABLE IF NOT EXISTS memory_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  plan_id UUID, -- Reference to plan (if from a plan)
  plan_step_id VARCHAR(255), -- Step ID within plan
  title VARCHAR(500) NOT NULL,
  description TEXT,
  status task_status NOT NULL DEFAULT 'pending',
  priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, urgent
  order_index INT,
  tags TEXT[],
  code_refs JSONB, -- Array of {file_path, symbol_name?, line_range?}
  blocked_reason TEXT,
  due_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tasks_workspace ON memory_tasks(workspace_id);
CREATE INDEX idx_tasks_project ON memory_tasks(project_id);
CREATE INDEX idx_tasks_status ON memory_tasks(status);
CREATE INDEX idx_tasks_plan ON memory_tasks(plan_id) WHERE plan_id IS NOT NULL;
CREATE INDEX idx_tasks_order ON memory_tasks(order_index) WHERE order_index IS NOT NULL;

-- ==================== Todos ====================

CREATE TABLE IF NOT EXISTS memory_todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, urgent
  status VARCHAR(20) DEFAULT 'pending', -- pending, completed
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_todos_workspace ON memory_todos(workspace_id);
CREATE INDEX idx_todos_project ON memory_todos(project_id);
CREATE INDEX idx_todos_status ON memory_todos(status);

-- ==================== Docs ====================

CREATE TYPE doc_type AS ENUM (
  'roadmap',
  'spec',
  'general'
);

CREATE TABLE IF NOT EXISTS docs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  title VARCHAR(500) NOT NULL,
  content TEXT NOT NULL,
  doc_type doc_type NOT NULL DEFAULT 'general',
  is_personal BOOLEAN DEFAULT FALSE,
  metadata JSONB, -- For roadmap milestones, etc.
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_docs_workspace ON docs(workspace_id);
CREATE INDEX idx_docs_project ON docs(project_id);
CREATE INDEX idx_docs_type ON docs(doc_type);

-- ==================== Diagrams ====================

CREATE TYPE diagram_type AS ENUM (
  'flowchart',
  'sequence',
  'class',
  'er',
  'gantt',
  'mindmap',
  'pie',
  'other'
);

CREATE TABLE IF NOT EXISTS diagrams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  title VARCHAR(500) NOT NULL,
  content TEXT NOT NULL, -- Mermaid or other diagram syntax
  diagram_type diagram_type NOT NULL,
  is_personal BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_diagrams_workspace ON diagrams(workspace_id);
CREATE INDEX idx_diagrams_project ON diagrams(project_id);

-- ==================== Session Transcripts ====================

CREATE TABLE IF NOT EXISTS session_transcripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  session_id VARCHAR(255) NOT NULL,
  client_name VARCHAR(255), -- "Cursor", "VS Code", "CLI", etc.
  title VARCHAR(500),
  started_at TIMESTAMP WITH TIME ZONE NOT NULL,
  ended_at TIMESTAMP WITH TIME ZONE,
  messages JSONB NOT NULL, -- Array of messages
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_transcripts_workspace ON session_transcripts(workspace_id);
CREATE INDEX idx_transcripts_project ON session_transcripts(project_id);
CREATE INDEX idx_transcripts_session ON session_transcripts(session_id);
CREATE INDEX idx_transcripts_started ON session_transcripts(started_at DESC);

-- ==================== Plans ====================

CREATE TYPE plan_status AS ENUM (
  'draft',
  'active',
  'completed',
  'archived'
);

CREATE TABLE IF NOT EXISTS plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  title VARCHAR(500) NOT NULL,
  steps JSONB NOT NULL, -- Array of plan steps
  status plan_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_plans_workspace ON plans(workspace_id);
CREATE INDEX idx_plans_project ON plans(project_id);
CREATE INDEX idx_plans_status ON plans(status);

-- ==================== Lessons ====================

CREATE TYPE lesson_severity AS ENUM (
  'low',
  'medium',
  'high',
  'critical'
);

CREATE TYPE lesson_category AS ENUM (
  'workflow',
  'code_quality',
  'verification',
  'communication',
  'project_specific'
);

CREATE TABLE IF NOT EXISTS lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  title VARCHAR(500) NOT NULL,
  trigger TEXT NOT NULL, -- What caused the problem
  impact TEXT NOT NULL, -- What went wrong
  prevention TEXT NOT NULL, -- How to prevent it
  severity lesson_severity NOT NULL DEFAULT 'medium',
  category lesson_category NOT NULL,
  keywords TEXT[], -- For searching
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_lessons_workspace ON lessons(workspace_id);
CREATE INDEX idx_lessons_project ON lessons(project_id);
CREATE INDEX idx_lessons_severity ON lessons(severity);
CREATE INDEX idx_lessons_category ON lessons(category);
CREATE INDEX idx_lessons_keywords ON lessons USING GIN(keywords);

-- ==================== Full-Text Search ====================

-- Add full-text search support for memory nodes and events
ALTER TABLE memory_nodes ADD COLUMN search_vector tsvector;
ALTER TABLE events ADD COLUMN search_vector tsvector;
ALTER TABLE docs ADD COLUMN search_vector tsvector;

CREATE INDEX idx_nodes_search ON memory_nodes USING GIN(search_vector);
CREATE INDEX idx_events_search ON events USING GIN(search_vector);
CREATE INDEX idx_docs_search ON docs USING GIN(search_vector);

-- Triggers to automatically update search vectors
CREATE OR REPLACE FUNCTION update_search_vector_nodes() RETURNS trigger AS $$
BEGIN
  NEW.search_vector = to_tsvector('english', COALESCE(NEW.title, '') || ' ' || COALESCE(NEW.content, ''));
  RETURN NEW;
END
$$ LANGUAGE plpgsql;

CREATE TRIGGER tsvector_update_nodes BEFORE INSERT OR UPDATE
  ON memory_nodes FOR EACH ROW EXECUTE FUNCTION update_search_vector_nodes();

CREATE OR REPLACE FUNCTION update_search_vector_events() RETURNS trigger AS $$
BEGIN
  NEW.search_vector = to_tsvector('english', COALESCE(NEW.title, '') || ' ' || COALESCE(NEW.content, ''));
  RETURN NEW;
END
$$ LANGUAGE plpgsql;

CREATE TRIGGER tsvector_update_events BEFORE INSERT OR UPDATE
  ON events FOR EACH ROW EXECUTE FUNCTION update_search_vector_events();

CREATE OR REPLACE FUNCTION update_search_vector_docs() RETURNS trigger AS $$
BEGIN
  NEW.search_vector = to_tsvector('english', COALESCE(NEW.title, '') || ' ' || COALESCE(NEW.content, ''));
  RETURN NEW;
END
$$ LANGUAGE plpgsql;

CREATE TRIGGER tsvector_update_docs BEFORE INSERT OR UPDATE
  ON docs FOR EACH ROW EXECUTE FUNCTION update_search_vector_docs();

-- ==================== Update Triggers ====================

CREATE OR REPLACE FUNCTION update_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_nodes_updated_at BEFORE UPDATE
  ON memory_nodes FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_memory_tasks_updated_at BEFORE UPDATE
  ON memory_tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_memory_todos_updated_at BEFORE UPDATE
  ON memory_todos FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_docs_updated_at BEFORE UPDATE
  ON docs FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_diagrams_updated_at BEFORE UPDATE
  ON diagrams FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_plans_updated_at BEFORE UPDATE
  ON plans FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ==================== Sample Data (for testing) ====================

-- Insert BrandedFlow workspace
INSERT INTO workspaces (id, name, description) VALUES
  ('0d16948a-223f-48cc-9eaf-73c8c5a26f42', 'BrandedFlow', 'BrandedFlow main workspace')
  ON CONFLICT (id) DO NOTHING;

-- Insert brandedflow project
INSERT INTO projects (id, workspace_id, name, description) VALUES
  ('bb2cc23e-93db-481e-b8d1-99314e4f4a08', '0d16948a-223f-48cc-9eaf-73c8c5a26f42', 'brandedflow', 'Main BrandedFlow project')
  ON CONFLICT (id) DO NOTHING;

-- ==================== Views for Common Queries ====================

-- Active tasks view
CREATE OR REPLACE VIEW active_memory_tasks AS
SELECT * FROM memory_tasks
WHERE status IN ('pending', 'in_progress')
ORDER BY 
  CASE priority
    WHEN 'urgent' THEN 1
    WHEN 'high' THEN 2
    WHEN 'medium' THEN 3
    WHEN 'low' THEN 4
  END,
  order_index NULLS LAST,
  created_at;

-- Recent events view
CREATE OR REPLACE VIEW recent_events AS
SELECT * FROM events
ORDER BY created_at DESC
LIMIT 100;

-- All decisions (from nodes and events)
CREATE OR REPLACE VIEW all_decisions AS
SELECT 
  'node' as source,
  id,
  workspace_id,
  project_id,
  title,
  content,
  tags,
  created_at
FROM memory_nodes
WHERE node_type = 'decision' AND superseded_by IS NULL
UNION ALL
SELECT 
  'event' as source,
  id,
  workspace_id,
  project_id,
  title,
  content,
  tags,
  created_at
FROM events
WHERE event_type = 'decision'
ORDER BY created_at DESC;
