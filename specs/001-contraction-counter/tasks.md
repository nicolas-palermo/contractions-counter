# Tasks: Contraction Counter App

**Input**: Design documents from `/specs/001-contraction-counter/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/api-routes.md

**Tests**: Not explicitly requested — test tasks omitted. Test infrastructure is set up in Phase 1 for future use.

**Organization**: Tasks grouped by user story. US1 (Track) and US6-local (Persistence) are combined as Phase 3 since they are interdependent P1 stories. US6-remote (Supabase Sync) is a separate phase since it depends on all local features being complete.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize Next.js project, install dependencies, configure tooling

- [x] T001 Initialize Next.js 15 project with TypeScript, Tailwind CSS v4, ESLint, App Router, and src/ directory using `npx create-next-app@latest`; configure Prettier with `.prettierrc` and integrate with ESLint
- [x] T002 Install runtime dependencies: `@supabase/supabase-js`, `nanoid`, `serwist` and dev dependencies: `vitest`, `@vitejs/plugin-react`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `playwright`, `@playwright/test`, `prettier`
- [x] T003 [P] Configure Tailwind v4 custom theme with warm color palette (`--color-warm-50` through `--color-warm-accent-dark`), DM Serif Display and DM Sans font imports, and custom animation keyframes (pulse, fadeIn, breathe) in src/app/globals.css
- [x] T004 [P] Define TypeScript interfaces (`Contraction`, `LocalStorageData`, `ActiveContraction`, `AlertLevel`) in src/types/contraction.ts per data-model.md local storage schema
- [x] T005 [P] Implement formatting utilities (`formatDuration`, `formatTime`, `formatInterval`) in src/lib/format.ts matching the draft's display format (e.g., "2m 05s", "10:30:45")
- [x] T006 [P] Create typed localStorage wrapper (`loadData`, `saveData`, `clearData`) in src/lib/storage.ts using the `contractions-data` key and `LocalStorageData` interface
- [x] T007 [P] Create session code generator using nanoid with no-lookalike alphabet (6 chars) in src/lib/session-code.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before any user story

**CRITICAL**: No user story work can begin until this phase is complete

- [x] T008 Create root layout with DM Serif Display + DM Sans Google Fonts, Spanish `<html lang="es-AR">`, viewport meta for mobile, and app metadata in src/app/layout.tsx
- [x] T009 [P] Create Supabase server client using service role key (from `process.env.SUPABASE_SERVICE_ROLE_KEY`, NOT `NEXT_PUBLIC_`) in src/lib/supabase.ts
- [x] T010 [P] Create SQL migration file with sessions and contractions tables, indexes, RLS policies (deny all for anon), and update timestamp trigger in supabase/migrations/001_initial_schema.sql per data-model.md
- [x] T011 [P] Create .env.local.example with `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` placeholders (no `NEXT_PUBLIC_` prefix) and add `.env.local` to .gitignore
- [x] T012 [P] Configure Vitest with React plugin and jsdom environment in vitest.config.ts

**Checkpoint**: Foundation ready — user story implementation can now begin

---

## Phase 3: User Story 1 — Track a Contraction + User Story 6 — Local Persistence (Priority: P1) MVP

**Goal**: User can tap a button to start/stop tracking a contraction with a live timer. All data persists in localStorage including in-progress contraction recovery on app reopen.

**Independent Test**: Tap Start → see live timer → tap Stop → contraction appears in history. Close app → reopen → data is intact. Close during active timer → reopen → timer resumes.

### Implementation

- [x] T013 [US1] Implement `useTimer` hook in src/hooks/use-timer.ts: manages `isActive`, `startTime`, `elapsed` state; 100ms `setInterval` tick using `Date.now() - startTime` for accuracy; persists `activeContraction.startTime` to localStorage on start; recovers in-progress timer on mount from localStorage; clears `activeContraction` on stop
- [x] T014 [US1] Implement `useContractions` hook in src/hooks/use-contractions.ts: manages contractions array state; loads from localStorage on mount; saves to localStorage on every change; provides `addContraction(startTime, durationMs)`, `removeContraction(id)`, `resetAll()` functions; generates UUID client-side for each contraction ID
- [x] T015 [P] [US1] Create `ContractionButton` component in src/components/contraction-button.tsx: 180px circular button; radial gradient background (warm pink idle, deeper pink active); shows "Contracción" when idle, "Parar" when active; pulse animation when active; `onClick` calls timer start/stop; uppercase text, DM Sans font
- [x] T016 [P] [US1] Create `TimerDisplay` component in src/components/timer-display.tsx: shows formatted elapsed time using `formatDuration`; DM Serif Display font at 40px; coral color (`warm-accent`); breathe animation; hidden when timer is idle; 48px container height for layout stability
- [x] T017 [US1] Create `ContractionApp` client component in src/components/contraction-app.tsx with `'use client'` directive: composes `useTimer`, `useContractions` hooks; renders header ("Contracciones" title, subtitle with contraction count or "Presioná el botón cuando empiece"), `TimerDisplay`, `ContractionButton`; warm gradient background; max-width 480px centered; loading state while localStorage loads
- [x] T018 [US1] Create main page in src/app/page.tsx as Server Component that renders `<ContractionApp />` — thin wrapper, no logic

**Checkpoint**: At this point, users can track contractions with a live timer. Data persists in localStorage across page reloads. In-progress contractions recover on reopen. This is the MVP.

---

## Phase 4: User Story 2 — View Statistics and History (Priority: P2)

**Goal**: User sees average duration, average frequency, and a detailed history list of all recorded contractions.

**Independent Test**: Record 3+ contractions → verify stats cards show correct averages → verify history list shows each contraction with time, duration, and interval.

### Implementation

- [x] T019 [P] [US2] Create `StatsCards` component in src/components/stats-cards.tsx: two-column grid; left card shows "Duración Prom." with `formatDuration(avgDuration)`; right card shows "Frecuencia Prom." with `formatInterval(avgInterval)` or "—" if <2 contractions; glass-morphism style (white 70% opacity, backdrop blur, rounded-2xl); DM Serif Display for values; fade-in animation; only renders when contractions.length > 0
- [x] T020 [P] [US2] Create `ContractionList` component in src/components/contraction-list.tsx: renders newest-first list; each item shows `formatTime(startTime)`, duration via `formatDuration`, interval via `formatInterval` (computed from consecutive start times); "Historial" heading with DM Serif Display; glass-morphism card per item; fade-in animation on newest item; receives contractions array as prop
- [x] T021 [US2] Integrate `StatsCards` and `ContractionList` into `ContractionApp` in src/components/contraction-app.tsx: add average computation (avgDuration, avgInterval, intervals array) derived from contractions; render `StatsCards` after button area; render `ContractionList` below stats; pass computed values as props

**Checkpoint**: Users can see statistics and full contraction history. Stats update immediately when contractions change.

---

## Phase 5: User Story 3 — Hospital Alert (Priority: P2)

**Goal**: Two-level alert system — informational notice when <=5min intervals begin, urgent hospital alert after 2 hours of sustained <=5min intervals.

**Independent Test**: Record contractions at <=5min intervals → informational notice appears. Simulate 2h of sustained <=5min intervals → urgent alert appears. Record one >5min interval → alerts disappear.

### Implementation

- [x] T022 [US3] Implement `useHospitalAlert` hook in src/hooks/use-hospital-alert.ts: accepts contractions array; computes intervals between consecutive contractions; determines alert level: "none" (no <=5min intervals), "informational" (most recent interval <=5min), "urgent" (continuous <=5min intervals sustained for >=2 hours); finds sustained frequency start time by walking backward through contractions from newest; returns `{ alertLevel, sustainedSince, avgInterval }`
- [x] T023 [P] [US3] Create `HospitalAlert` component in src/components/hospital-alert.tsx: receives `alertLevel`, `sustainedSince`, `avgInterval` as props; Level 1 (informational): subtle warm-toned banner with message "Contracciones frecuentes" and current avg interval; Level 2 (urgent): prominent coral-to-red gradient banner with "Hora de ir!" emoji hospital icon, elapsed time since sustained start, and current frequency; fade-in animation; renders nothing when alertLevel is "none"
- [x] T024 [US3] Integrate `useHospitalAlert` and `HospitalAlert` into `ContractionApp` in src/components/contraction-app.tsx: call hook with contractions array; render `HospitalAlert` between stats and contraction list

**Checkpoint**: Hospital alerts appear correctly based on contraction patterns. Both levels render and dismiss as expected.

---

## Phase 6: User Story 4 — Share Contraction Record (Priority: P3)

**Goal**: User can share or copy a formatted text summary of all contraction data.

**Independent Test**: Record contractions → tap "Compartir registro" → formatted text is shared via native share dialog or copied to clipboard with confirmation feedback.

### Implementation

- [x] T025 [US4] Create `ShareButton` component in src/components/share-button.tsx: generates formatted text summary (date in es-AR locale, total count, avg duration, avg frequency, per-contraction detail with time/duration/interval); tries `navigator.share()` first, falls back to `navigator.clipboard.writeText()`; shows status feedback ("Copiado al portapapeles", "Compartido", "No se pudo compartir") with 2.5s auto-dismiss; receives contractions, avgDuration, avgInterval as props; share icon SVG; glass-morphism button style
- [x] T026 [US4] Integrate `ShareButton` into `ContractionApp` in src/components/contraction-app.tsx: render after stats cards, before hospital alert; only visible when contractions.length > 0; pass contractions and computed stats as props

**Checkpoint**: Share/copy works on mobile (native share) and desktop (clipboard). Feedback is immediate and clear.

---

## Phase 7: User Story 5 — Manage Contraction Data (Priority: P3)

**Goal**: User can delete individual contractions and reset all data with confirmation.

**Independent Test**: Record contractions → delete one → verify it's removed and stats update → tap "Reiniciar" → confirm → all data cleared.

### Implementation

- [x] T027 [P] [US5] Create `ResetDialog` component in src/components/reset-dialog.tsx: modal-style overlay with glass-morphism background; "Borrar todas las contracciones?" text; "Cancelar" outlined button and "Sí, borrar" coral filled button; fade-in animation; receives `onConfirm` and `onCancel` callbacks
- [x] T028 [US5] Add delete button (× icon) to each contraction item in `ContractionList` in src/components/contraction-list.tsx: subtle muted-color button aligned right; calls `onRemove(id)` callback; no confirmation for individual deletes (fast interaction under stress)
- [x] T029 [US5] Integrate `ResetDialog` and delete functionality into `ContractionApp` in src/components/contraction-app.tsx: add `showReset` state; "Reiniciar" text button in history header; wire `removeContraction` from `useContractions` to list `onRemove`; wire `resetAll` to dialog confirm; reset clears contractions, timer, and dialog state

**Checkpoint**: Individual delete and full reset both work correctly. Reset requires confirmation. Stats recalculate after deletions.

---

## Phase 8: User Story 6 (Remote) — Supabase Sync & Cross-Device Access (Priority: P1)

**Goal**: Contraction data syncs to Supabase for backup. User gets a shareable session code to access data from another device.

**Independent Test**: Record contractions → session code is displayed → verify data syncs to Supabase → enter session code on another device/tab → data loads correctly.

### Implementation

- [x] T030 [P] [US6] Implement POST /api/sessions route in src/app/api/sessions/route.ts: validate 6-char code from request body; insert into sessions table using Supabase service role client; return 201 with session data or 409 on duplicate code
- [x] T031 [P] [US6] Implement GET and DELETE /api/sessions/[code] routes in src/app/api/sessions/[code]/route.ts: GET fetches session + all contractions ordered by start_time DESC; DELETE removes all contractions for the session (preserves session record); return 404 if session code not found
- [x] T032 [P] [US6] Implement POST /api/sessions/[code]/sync route in src/app/api/sessions/[code]/sync/route.ts: validate contractions array (max 1000, each with UUID id, positive start_time, non-negative duration_ms); upsert contractions using INSERT ON CONFLICT (id) DO UPDATE; return synced count and updated_at timestamp
- [x] T033 [P] [US6] Implement DELETE /api/sessions/[code]/contractions/[id] route in src/app/api/sessions/[code]/contractions/[id]/route.ts: delete single contraction by id within the session; return 404 if not found
- [x] T034 [US6] Implement `useSupabaseSync` hook in src/hooks/use-supabase-sync.ts: on mount, generate session code (nanoid) if none in localStorage; create session via POST /api/sessions on first sync; debounce sync (2s after last change) via POST /api/sessions/[code]/sync; track sync status (idle/syncing/synced/error); listen for online/offline events (`navigator.onLine`, `window.addEventListener('online')`); provide `pullSession(code)` for cross-device join
- [x] T035 [P] [US6] Create `SessionCode` component in src/components/session-code.tsx: displays the 6-char session code; copy-to-clipboard button; shows sync status indicator (dot: green=synced, yellow=syncing, gray=offline); small, unobtrusive placement in header or footer area
- [x] T036 [US6] Create join session page in src/app/join/[code]/page.tsx: extract `code` from URL params; call `GET /api/sessions/[code]` to fetch remote data; save to localStorage and redirect to main page; show error state if session not found; show loading state while fetching
- [x] T037 [US6] Integrate `useSupabaseSync` and `SessionCode` into `ContractionApp` in src/components/contraction-app.tsx: call sync hook with contractions and session code; render `SessionCode` component; trigger sync after contraction add/delete/reset; wire remote delete to sync individual contraction deletions

**Checkpoint**: Data syncs to Supabase automatically. Session code is visible and copyable. Cross-device access works via /join/[code] URL.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: PWA setup, empty states, and final UX refinements

- [x] T038 Create PWA manifest with app name "Contracciones", theme color matching warm palette, display standalone, and app icons in public/manifest.json; add `<link rel="manifest">` to layout.tsx
- [x] T039 Configure Serwist for offline app shell caching (cache HTML, CSS, JS bundles on install; serve from cache with network fallback); generate service worker via Serwist config; register service worker in src/app/layout.tsx
- [x] T040 Add footer hint for empty state in `ContractionApp` in src/components/contraction-app.tsx: "Presioná Contracción cuando empiece y Parar cuando termine" with "Los datos se guardan automáticamente" subtitle; only visible when contractions.length === 0 and timer is idle
- [x] T041 Final review: verify all text is in Spanish (es-AR), all interactive elements have immediate visual feedback, button is 180px minimum, animations run at 60fps, app loads in <2s

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion — BLOCKS all user stories
- **US1+US6-local (Phase 3)**: Depends on Phase 2 — delivers MVP
- **US2 (Phase 4)**: Depends on Phase 3 (needs contractions data)
- **US3 (Phase 5)**: Depends on Phase 3 (needs contractions data); can run in parallel with Phase 4
- **US4 (Phase 6)**: Depends on Phase 4 (needs stats computations); can run in parallel with Phase 5
- **US5 (Phase 7)**: Depends on Phase 3 (modifies contractions); can run in parallel with Phases 4-6
- **US6-remote (Phase 8)**: Depends on Phase 3 (needs local data); can start after Phase 2 for API routes
- **Polish (Phase 9)**: Depends on all previous phases

### User Story Dependencies

```
Phase 1 (Setup) → Phase 2 (Foundation)
                        │
                        ▼
                  Phase 3 (US1+US6-local) ← MVP
                   │    │    │    │
                   ▼    ▼    ▼    ▼
              Phase 4  Phase 5  Phase 7  Phase 8 (API routes: T030-T033)
              (US2)    (US3)    (US5)        │
                │         │                  │
                ▼         │                  ▼
              Phase 6     │          Phase 8 (hooks+UI: T034-T037)
              (US4)       │
                │         │
                ▼         ▼
                  Phase 9 (Polish)
```

### Parallel Opportunities

**Within Phase 1**: T003, T004, T005, T006, T007 can all run in parallel (different files)

**Within Phase 2**: T009, T010, T011, T012 can all run in parallel (different files)

**Within Phase 3**: T015, T016 can run in parallel (different components); T013, T014 must precede T017

**After Phase 3 completes**: Phases 4, 5, 7 can all start in parallel (different components/hooks)

**Within Phase 8**: T030, T031, T032, T033, T035 can all run in parallel (different route/component files)

---

## Parallel Example: Phase 1 Setup

```bash
# All these touch different files — run simultaneously:
Task T003: "Configure Tailwind theme in src/app/globals.css"
Task T004: "Define TypeScript interfaces in src/types/contraction.ts"
Task T005: "Implement formatting utils in src/lib/format.ts"
Task T006: "Create localStorage wrapper in src/lib/storage.ts"
Task T007: "Create session code generator in src/lib/session-code.ts"
```

## Parallel Example: After Phase 3 (MVP)

```bash
# These phases can proceed simultaneously with different developers/agents:
Phase 4 (US2): "Stats cards and history list"
Phase 5 (US3): "Hospital alert system"
Phase 7 (US5): "Delete and reset functionality"
Phase 8 API (T030-T033): "Supabase API routes"
```

---

## Implementation Strategy

### MVP First (Phase 1 + 2 + 3)

1. Complete Phase 1: Setup (project, deps, theme, types, utils)
2. Complete Phase 2: Foundational (layout, Supabase client, migration, env)
3. Complete Phase 3: US1+US6-local (timer, contractions, button, persistence)
4. **STOP AND VALIDATE**: User can track contractions, data persists locally
5. Deploy preview if ready

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. Add US1+US6-local → **MVP! Track contractions with local persistence**
3. Add US2 → Stats and history visible
4. Add US3 → Hospital alerts active
5. Add US4 → Share functionality
6. Add US5 → Delete and reset
7. Add US6-remote → Supabase sync + session codes
8. Add Polish → PWA, offline shell, final refinements

Each increment delivers value without breaking previous stories.

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story
- US1 and US6(local) are combined in Phase 3 since persistence is inseparable from tracking
- US6(remote) is split into a later phase since local-first is sufficient for MVP
- All text must be in Spanish (es-AR) throughout
- Timer accuracy relies on `Date.now()` timestamps, not `setInterval` counting
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
