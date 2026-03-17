# Data Model: Contraction Counter App

**Branch**: `001-contraction-counter` | **Date**: 2026-03-16

## Entities

### Session

Represents a tracking period for one labor event. Identified by a short shareable code.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, auto-generated | Internal identifier |
| code | VARCHAR(6) | UNIQUE, NOT NULL | Shareable session code (nanoid, no-lookalike alphabet) |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | When the session was created |
| updated_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | Last modification timestamp (for sync) |

**Notes**:
- Code is generated client-side using nanoid and sent to the server on first sync.
- No foreign key to a user table — sessions are anonymous.

### Contraction

Represents a single recorded contraction within a session.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, auto-generated | Internal identifier |
| session_id | UUID | FK → sessions.id, NOT NULL | Parent session |
| start_time | BIGINT | NOT NULL | Unix timestamp in milliseconds when the contraction started |
| duration_ms | INTEGER | NOT NULL, >= 0 | Duration of the contraction in milliseconds |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT now() | When the record was created |

**Notes**:
- `start_time` is stored as milliseconds since epoch (BIGINT) to match the JavaScript `Date.now()` value used in the client. This avoids timezone conversion issues.
- Interval to the previous contraction is computed at read time, not stored.
- Ordering: contractions are displayed newest-first (ORDER BY start_time DESC).

## Computed Values (Client-Side Only)

These values are derived from the contractions array and are NOT stored in the database:

| Value | Computation | Used By |
|-------|-------------|---------|
| Interval | `contractions[i].start_time - contractions[i+1].start_time` (sorted newest-first) | History list, stats, alerts |
| Average Duration | `sum(duration_ms) / count` | Stats card |
| Average Interval | `sum(intervals) / count(intervals)` | Stats card |
| Sustained Frequency Start | First contraction in continuous sequence of <=5min intervals | Hospital alert (Level 2) |
| Sustained Frequency Duration | `now - sustained_frequency_start` | Hospital alert (Level 2) |

## Local Storage Schema

Data is stored in `localStorage` under the key `contractions-data`:

```typescript
interface LocalStorageData {
  sessionCode: string;           // 6-char nanoid
  contractions: LocalContraction[];
  activeContraction: {           // Present only when timer is running
    startTime: number;           // Unix ms timestamp
  } | null;
  lastSyncedAt: number | null;  // Unix ms timestamp of last successful sync
}

interface LocalContraction {
  id: string;                    // UUID generated client-side
  startTime: number;             // Unix ms timestamp
  durationMs: number;            // Duration in milliseconds
}
```

**Notes**:
- `activeContraction` persists the in-progress timer state so it can be recovered on app reopen (per FR-011b).
- `lastSyncedAt` tracks when data was last successfully pushed to Supabase, enabling incremental sync.
- IDs are generated client-side (UUID v4) to support offline creation. The server accepts these IDs on sync.

## State Transitions

### Timer State

```
IDLE ──[tap button]──→ RUNNING
  ↑                        │
  │                    [tap button]
  │                        │
  └───[contraction saved]──┘
```

- **IDLE**: No contraction in progress. Button shows "Contracción". `activeContraction` is `null`.
- **RUNNING**: Timer counting. Button shows "Parar". `activeContraction.startTime` is set and persisted to localStorage.
- On transition RUNNING → IDLE: A new contraction is added to the array with `durationMs = Date.now() - startTime`.

### Alert State

```
NONE ──[interval <= 5min]──→ INFORMATIONAL
  ↑                               │
  │                         [sustained 2h]
  │                               │
  │                         URGENT
  │                               │
  └──[interval > 5min]────────────┘
```

- **NONE**: No recent <=5min intervals.
- **INFORMATIONAL**: Most recent interval is <=5min. Shows subtle notice.
- **URGENT**: Continuous <=5min intervals sustained for 2+ hours. Shows prominent alert.
- Any interval >5min resets to NONE (clock resets).

## Sync Strategy

### Push (Local → Remote)

1. After each contraction is recorded, check if online.
2. If online, debounce 2 seconds, then POST all contractions to `/api/sync`.
3. The API Route upserts contractions (INSERT ON CONFLICT UPDATE) using the session code.
4. On success, update `lastSyncedAt`.
5. If offline, skip — data is safe locally. Retry on next online event.

### Pull (Remote → Local)

1. When user enters a session code on a new device, fetch from `GET /api/sessions/[code]`.
2. Replace local data with remote data.
3. This is a one-time operation for cross-device access, not continuous polling.

### Conflict Resolution

Local data always wins (per spec). The push operation uses upsert semantics — if a contraction with the same ID exists remotely, it is overwritten with local values.

## SQL Migrations

```sql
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
```
