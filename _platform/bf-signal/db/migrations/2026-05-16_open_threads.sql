-- 2026-05-16 — Multi-session open-threads support.
-- Adds topic/branch/status to session_wraps so multiple parallel sessions can
-- be tracked and surfaced via /sessions/open instead of a single last-wrap row.
--
-- Status meanings:
--   open       — work still in flight on this topic/branch
--   closed     — work wrapped up; this thread is done
--   superseded — older row for same branch; a newer wrap took its place
--
-- Existing rows default to 'closed' so they don't appear in the open digest.

ALTER TABLE bfcs.session_wraps
  ADD COLUMN IF NOT EXISTS topic  text,
  ADD COLUMN IF NOT EXISTS branch text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'closed'
    CHECK (status IN ('open', 'closed', 'superseded'));

CREATE INDEX IF NOT EXISTS idx_session_wraps_status_branch
  ON bfcs.session_wraps(status, branch);

CREATE INDEX IF NOT EXISTS idx_session_wraps_status_created
  ON bfcs.session_wraps(status, created_at DESC);
