# Research: Contraction Counter App

**Branch**: `001-contraction-counter` | **Date**: 2026-03-16

## Decision Log

### 1. Framework & Rendering Strategy

**Decision**: Next.js 15 App Router with thin Server Component shell; all interactive UI as Client Components.

**Rationale**: The app is fundamentally interactive (timers, localStorage, state management). Server Components handle layout, metadata, and fonts only. The `page.tsx` renders a single `<ContractionApp />` Client Component. This gives App Router benefits (file routing, metadata API, error boundaries) without fighting the interactive nature.

**Alternatives considered**:
- Pages Router — deprecated pattern, no benefit for new projects
- Remix/Vite SPA — viable but user explicitly requested Next.js
- Pure React SPA — loses SSR for fast initial paint and file-based routing

### 2. Offline-First Architecture

**Decision**: localStorage as canonical store; background sync to Supabase via Next.js API Routes (Route Handlers).

**Rationale**: Constitution mandates full offline functionality with zero data loss and <200ms action latency. All user actions write to localStorage instantly. A background sync hook pushes changes to Supabase when online. If sync fails, data is safe locally.

**Sync flow**:
```
User action → localStorage (instant) → UI updates
                    ↓
              [when online, debounced]
                    ↓
              POST /api/sync (session_code + contractions)
                    ↓
              API Route → Supabase (service role key)
```

**Alternatives considered**:
- Direct client-side Supabase — requires anon key + permissive RLS, security risk
- Server Actions — awkward for background sync operations; designed for form mutations
- RxDB/PowerSync — over-engineered for single-user, write-local-read-remote pattern

### 3. Supabase Access Without Auth

**Decision**: No Supabase auth. All database access through API Routes using the service role key server-side. Session codes as the access mechanism.

**Rationale**: The app needs no user accounts. The service role key stays server-side only (no `NEXT_PUBLIC_` prefix). API Routes validate session codes and payloads before writing. RLS can be fully restrictive since only the service role bypasses it.

**Alternatives considered**:
- Supabase anonymous sign-ins — creates real auth.users records, risk of bot abuse, unnecessary complexity
- Anon key with permissive RLS — any client could read/write any session if they guess the code format
- Client-side with RLS on session_id — still requires exposing anon key and writing complex RLS policies

### 4. PWA

**Decision**: Yes, lightweight PWA with manifest + simple service worker for app shell caching.

**Rationale**: Without a service worker, opening the app offline shows a browser error page even though data is in localStorage — the HTML/JS/CSS wouldn't load. A service worker caching the app shell solves this. Also enables "Add to Home Screen" for quick one-tap access during labor.

**Scope**: Cache app shell assets only. Data caching handled by localStorage. Use Serwist (maintained successor to next-pwa) or a hand-written ~30-line service worker.

**Alternatives considered**:
- No PWA — breaks offline requirement (app shell won't load without network)
- Full PWA with push notifications — over-engineered, YAGNI

### 5. State Management

**Decision**: React `useState` + custom hooks. No external state library.

**Rationale**: Single-screen app with simple state: timer (running/stopped/elapsed), contractions array, session code, sync status. No cross-page state, no deeply nested prop drilling. Custom hooks encapsulate logic cleanly: `useTimer()`, `useContractions()`, `useSupabaseSync()`, `useHospitalAlert()`.

**Alternatives considered**:
- Zustand (~3KB) — reasonable but not needed; YAGNI principle
- Context API — adds unnecessary boilerplate for state that doesn't need to be shared across distant components
- Redux — wildly over-engineered for this scope

### 6. Testing Stack

**Decision**: Vitest + React Testing Library for unit/component tests. Playwright for E2E.

**Rationale**: Next.js 15 officially recommends Vitest. It's 3-4x faster than Jest, ESM-native, and has built-in watch mode. React Testing Library is the standard for component testing. Playwright is recommended over Cypress for Next.js E2E.

**Key test areas**:
- Unit: formatting utils, alert level computation, session code generation
- Component: timer display, contraction list, alert visibility
- E2E: full start/stop flow, offline persistence, session code sharing

### 7. Styling

**Decision**: Tailwind CSS v4 with custom theme variables for the warm color palette.

**Rationale**: Tailwind v4 is CSS-first configuration (no tailwind.config.ts needed), 70% smaller production output, 5x faster builds. The draft's inline styles translate to Tailwind CSS custom properties in `globals.css` via `@theme`. This replaces scattered inline styles with a consistent, reusable design system.

**Custom theme setup**:
```css
@import "tailwindcss";
@theme {
  --color-warm-50: #FDF6F0;
  --color-warm-100: #F5EDE4;
  --color-warm-200: #EDE3D8;
  --color-warm-text: #5C4A3A;
  --color-warm-muted: #A89580;
  --color-warm-accent: #E8796E;
  --color-warm-accent-dark: #D4625A;
  --font-serif: 'DM Serif Display', serif;
  --font-sans: 'DM Sans', sans-serif;
}
```

**Alternatives considered**:
- CSS Modules — works but no utility-first benefits; more CSS to write
- Inline styles (as in draft) — not maintainable, no responsive utilities, no design tokens
- styled-components — runtime CSS-in-JS, performance cost, not recommended with Server Components

### 8. Session Codes

**Decision**: `nanoid` with no-lookalike alphabet, 6-character codes, uppercase for display.

**Rationale**: nanoid is 118 bytes, zero dependencies, crypto-secure. The no-lookalike alphabet excludes ambiguous characters (1/l/I, 0/O/o) for easy verbal sharing. 6 chars with 57-char alphabet = ~34.3 billion combinations — collision probability is effectively zero for this app's scale.

**Alternatives considered**:
- UUID v4 — 36 characters, far too long for verbal sharing
- Custom random string — reinventing nanoid with less security
- Incremental IDs — predictable, no security

## Technology Stack Summary

| Component | Choice | Version |
|-----------|--------|---------|
| Framework | Next.js (App Router) | 15.x |
| Language | TypeScript | 5.x |
| Runtime | React | 19.x |
| Styling | Tailwind CSS | 4.x |
| Database | Supabase (PostgreSQL) | Latest |
| Local Storage | localStorage API | Web standard |
| Session Codes | nanoid | 5.x |
| PWA | Serwist (or manual SW) | Latest |
| Testing (Unit) | Vitest + React Testing Library | Latest |
| Testing (E2E) | Playwright | Latest |
| Fonts | DM Serif Display + DM Sans | Google Fonts |
