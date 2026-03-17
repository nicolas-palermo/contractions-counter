-- Create sessions table
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(6) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create contractions table
CREATE TABLE contractions (
  id UUID PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  start_time BIGINT NOT NULL,
  duration_ms INTEGER NOT NULL CHECK (duration_ms >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for session lookups by code
CREATE INDEX idx_sessions_code ON sessions(code);

-- Index for fetching contractions by session
CREATE INDEX idx_contractions_session_id ON contractions(session_id);

-- RLS: Deny all access from anon/authenticated roles
-- All access goes through API routes with service_role key
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE contractions ENABLE ROW LEVEL SECURITY;

-- Trigger to update sessions.updated_at on contraction changes
CREATE OR REPLACE FUNCTION update_session_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE sessions SET updated_at = now() WHERE id = NEW.session_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_session_timestamp
AFTER INSERT OR UPDATE ON contractions
FOR EACH ROW EXECUTE FUNCTION update_session_timestamp();
