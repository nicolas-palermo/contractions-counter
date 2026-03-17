# API Routes Contract: Contraction Counter App

**Branch**: `001-contraction-counter` | **Date**: 2026-03-16

All routes are Next.js App Router Route Handlers under `app/api/`. All routes use the Supabase service role key server-side. No client-side Supabase access.

## POST /api/sessions

Create a new session.

**Request**:
```json
{
  "code": "V7bK4r"
}
```

**Response (201)**:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "code": "V7bK4r",
  "created_at": "2026-03-16T10:30:00.000Z"
}
```

**Response (409)** — Code already exists:
```json
{
  "error": "Session code already exists"
}
```

**Validation**:
- `code` must be exactly 6 characters, alphanumeric (no-lookalike alphabet)

---

## GET /api/sessions/[code]

Retrieve a session and all its contractions by session code.

**Response (200)**:
```json
{
  "session": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "code": "V7bK4r",
    "created_at": "2026-03-16T10:30:00.000Z"
  },
  "contractions": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "start_time": 1742123400000,
      "duration_ms": 52000
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440002",
      "start_time": 1742123100000,
      "duration_ms": 48000
    }
  ]
}
```

**Response (404)**:
```json
{
  "error": "Session not found"
}
```

**Validation**:
- `code` path parameter must be exactly 6 characters

---

## POST /api/sessions/[code]/sync

Sync contractions from client to server. Uses upsert semantics — existing contractions (by ID) are updated, new ones are inserted.

**Request**:
```json
{
  "contractions": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "start_time": 1742123400000,
      "duration_ms": 52000
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440002",
      "start_time": 1742123100000,
      "duration_ms": 48000
    }
  ]
}
```

**Response (200)**:
```json
{
  "synced": 2,
  "session_updated_at": "2026-03-16T11:00:00.000Z"
}
```

**Response (404)** — Session not found:
```json
{
  "error": "Session not found"
}
```

**Validation**:
- `code` path parameter must be exactly 6 characters
- Each contraction must have: `id` (UUID), `start_time` (positive integer), `duration_ms` (non-negative integer)
- Maximum 1000 contractions per sync request

---

## DELETE /api/sessions/[code]/contractions/[id]

Delete a single contraction from a session.

**Response (200)**:
```json
{
  "deleted": true
}
```

**Response (404)**:
```json
{
  "error": "Contraction not found"
}
```

---

## DELETE /api/sessions/[code]

Reset a session — deletes all contractions (session record is preserved for the code to remain valid).

**Response (200)**:
```json
{
  "reset": true,
  "contractions_deleted": 12
}
```

**Response (404)**:
```json
{
  "error": "Session not found"
}
```

---

## Error Format

All errors follow the same shape:

```json
{
  "error": "Human-readable error message"
}
```

HTTP status codes:
- `200` — Success
- `201` — Created
- `400` — Invalid request (malformed body, validation failure)
- `404` — Resource not found
- `409` — Conflict (duplicate session code)
- `500` — Server error (Supabase unavailable, etc.)
