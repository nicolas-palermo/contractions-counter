# Implementation Plan: Contraction Counter App

**Branch**: `001-contraction-counter` | **Date**: 2026-03-16 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-contraction-counter/spec.md`

## Summary

Build a mobile-first contraction counter web app using Next.js 15 (App Router) with Supabase for remote persistence. The app is local-first: all operations write to localStorage instantly for offline reliability, with background sync to Supabase via API Routes. Cross-device access uses shareable session codes (nanoid). The UI follows the warm aesthetic from the draft with Tailwind CSS v4 custom theme. A lightweight PWA service worker ensures the app shell loads offline.

## Technical Context

**Language/Version**: TypeScript 5.x
**Primary Dependencies**: Next.js 15 (App Router), React 19, Tailwind CSS v4, @supabase/supabase-js, nanoid, Serwist
**Storage**: localStorage (canonical, offline-first) + Supabase PostgreSQL (sync/backup)
**Testing**: Vitest + React Testing Library (unit/component), Playwright (E2E)
**Target Platform**: Mobile-first web (PWA), also desktop browsers
**Project Type**: Web application (Next.js)
**Performance Goals**: <2s startup, <200ms all actions, 60fps animations, 100ms timer tick
**Constraints**: <100MB RAM, offline-capable, one-handed operation, Spanish (Argentina) UI
**Scale/Scope**: Single user per session, low volume (~100s of contractions per session)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Research Check

| Principle | Status | Evidence |
|-----------|--------|----------|
| I. Code Quality First | PASS | TypeScript for type safety. ESLint + Prettier enforced. Single-responsibility hooks and components. |
| II. User Experience Consistency | PASS | Single-page app with large 180px button. Warm design language via Tailwind theme. DM Serif Display + DM Sans fonts. One-handed operation. Spanish UI. |
| III. Performance & Reliability | PASS | localStorage-first for instant actions (<200ms). PWA for offline app shell. Timer uses timestamps (not intervals) for accuracy across background transitions. |
| IV. Simplicity & YAGNI | PASS | No state management library. No Supabase auth. No abstractions beyond custom hooks. Standard Next.js patterns. |
| V. Skill-First Workflow | PASS | Following speckit pipeline: specify → plan → tasks → implement. |

### Post-Design Check

| Principle | Status | Evidence |
|-----------|--------|----------|
| I. Code Quality First | PASS | Clear separation: components (UI), hooks (logic), lib (utilities), types (contracts). No dead code by design. |
| II. User Experience Consistency | PASS | Tailwind CSS v4 theme enforces consistent colors/typography/spacing across all components. |
| III. Performance & Reliability | PASS | localStorage writes are synchronous (<1ms). API routes debounced for sync. PWA caches app shell. Timer persists start time for recovery. |
| IV. Simplicity & YAGNI | PASS | 4 API routes, 4 custom hooks, ~8 components. No ORM, no middleware, no complex state. Data model: 2 tables. |
| V. Skill-First Workflow | PASS | Plan produced by /speckit.plan. Tasks to follow via /speckit.tasks. |

**Gate result**: ALL PASS. No violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/001-contraction-counter/
├── plan.md              # This file
├── spec.md              # Feature specification
├── research.md          # Phase 0: technology decisions
├── data-model.md        # Phase 1: database schema + local storage schema
├── quickstart.md        # Phase 1: setup instructions
├── contracts/
│   └── api-routes.md    # Phase 1: API route contracts
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 output (created by /speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── layout.tsx              # Server Component: fonts, metadata, SW registration
│   ├── page.tsx                # Server Component: renders <ContractionApp />
│   ├── globals.css             # Tailwind v4 imports + @theme (warm palette)
│   ├── join/
│   │   └── [code]/
│   │       └── page.tsx        # Join session by entering code
│   └── api/
│       └── sessions/
│           ├── route.ts        # POST /api/sessions (create session)
│           └── [code]/
│               ├── route.ts    # GET, DELETE /api/sessions/[code]
│               ├── sync/
│               │   └── route.ts # POST /api/sessions/[code]/sync
│               └── contractions/
│                   └── [id]/
│                       └── route.ts # DELETE contraction
├── components/
│   ├── contraction-app.tsx     # 'use client' — main interactive shell
│   ├── contraction-button.tsx  # Start/stop circular button with pulse animation
│   ├── timer-display.tsx       # Live elapsed time (breathe animation)
│   ├── stats-cards.tsx         # Average duration & frequency cards
│   ├── contraction-list.tsx    # History list with delete per item
│   ├── hospital-alert.tsx      # Two-level alert (informational + urgent)
│   ├── share-button.tsx        # Web Share API / clipboard fallback
│   ├── reset-dialog.tsx        # Reset confirmation dialog
│   └── session-code.tsx        # Display/copy session code for sharing
├── hooks/
│   ├── use-contractions.ts     # Contractions state + localStorage read/write
│   ├── use-timer.ts            # Timer state: start/stop, 100ms tick, recovery
│   ├── use-supabase-sync.ts   # Background sync: debounced push, pull on join
│   └── use-hospital-alert.ts  # Alert level computation (none/info/urgent)
├── lib/
│   ├── supabase.ts             # Supabase client (service role, server-side only)
│   ├── storage.ts              # localStorage wrapper with typed read/write
│   ├── format.ts               # formatDuration, formatTime, formatInterval
│   └── session-code.ts         # nanoid generator (6-char, no-lookalike)
└── types/
    └── contraction.ts          # Contraction, LocalStorageData, AlertLevel types

public/
├── manifest.json               # PWA manifest
└── sw.js                       # Service worker (app shell caching)

tests/
├── unit/
│   ├── format.test.ts          # Formatting utility tests
│   ├── hospital-alert.test.ts  # Alert level computation tests
│   └── session-code.test.ts    # Code generation tests
├── component/
│   ├── contraction-button.test.tsx
│   ├── timer-display.test.tsx
│   └── hospital-alert.test.tsx
└── e2e/
    ├── tracking-flow.spec.ts   # Full start/stop/history flow
    └── offline.spec.ts         # Offline persistence test
```

**Structure Decision**: Single Next.js project. No monorepo, no separate backend. API routes handle the thin server layer for Supabase access. All interactive UI is Client Components. Server Components are limited to layout and page shells.

## Complexity Tracking

> No violations found. No complexity justifications needed.
