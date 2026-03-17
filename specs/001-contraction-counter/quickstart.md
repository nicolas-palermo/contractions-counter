# Quickstart: Contraction Counter App

**Branch**: `001-contraction-counter` | **Date**: 2026-03-16

## Prerequisites

- Node.js 20+ (LTS)
- npm or pnpm
- Supabase account (free tier sufficient)

## 1. Initialize Next.js Project

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

This sets up:
- Next.js 15 with App Router
- TypeScript
- Tailwind CSS v4
- ESLint
- `src/` directory structure
- `@/*` import alias

## 2. Install Dependencies

```bash
npm install @supabase/supabase-js nanoid serwist
npm install -D vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom jsdom playwright @playwright/test
```

| Package | Purpose |
|---------|---------|
| `@supabase/supabase-js` | Supabase client (used server-side only in API routes) |
| `nanoid` | Session code generation |
| `serwist` | PWA service worker tooling |
| `vitest` | Unit test runner |
| `@testing-library/react` | Component testing |
| `playwright` | E2E testing |

## 3. Supabase Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Run the SQL migration from `specs/001-contraction-counter/data-model.md` in the Supabase SQL Editor
3. Copy your project credentials

## 4. Environment Variables

Create `.env.local`:

```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

**Important**: No `NEXT_PUBLIC_` prefix — these are server-side only.

## 5. Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout (fonts, metadata, SW registration)
│   ├── page.tsx                # Main page (renders ContractionApp)
│   ├── globals.css             # Tailwind imports + custom theme
│   ├── manifest.json           # PWA manifest (or public/)
│   ├── join/
│   │   └── [code]/
│   │       └── page.tsx        # Join session by code
│   └── api/
│       └── sessions/
│           ├── route.ts        # POST /api/sessions
│           └── [code]/
│               ├── route.ts    # GET, DELETE /api/sessions/[code]
│               ├── sync/
│               │   └── route.ts # POST /api/sessions/[code]/sync
│               └── contractions/
│                   └── [id]/
│                       └── route.ts # DELETE /api/sessions/[code]/contractions/[id]
├── components/
│   ├── contraction-app.tsx     # Main client component shell
│   ├── contraction-button.tsx  # Start/stop button
│   ├── timer-display.tsx       # Live elapsed timer
│   ├── stats-cards.tsx         # Average duration & frequency
│   ├── contraction-list.tsx    # History list
│   ├── hospital-alert.tsx      # Two-level alert system
│   ├── share-button.tsx        # Share/copy functionality
│   ├── reset-dialog.tsx        # Reset confirmation
│   └── session-code.tsx        # Display/share session code
├── hooks/
│   ├── use-contractions.ts     # Core state + localStorage persistence
│   ├── use-timer.ts            # Timer with 100ms tick
│   ├── use-supabase-sync.ts   # Background sync to Supabase
│   └── use-hospital-alert.ts  # Two-level alert computation
├── lib/
│   ├── supabase.ts             # Supabase server client (service role)
│   ├── storage.ts              # localStorage wrapper
│   ├── format.ts               # Duration/time formatting utils
│   └── session-code.ts         # nanoid session code generator
└── types/
    └── contraction.ts          # TypeScript interfaces
```

## 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 7. Run Tests

```bash
# Unit & component tests
npx vitest

# E2E tests
npx playwright test
```

## Key Configuration Files

- `postcss.config.mjs` — PostCSS with `@tailwindcss/postcss`
- `vitest.config.ts` — Vitest with React plugin and jsdom
- `playwright.config.ts` — Playwright with webServer for Next.js
- `.env.local` — Supabase credentials (server-side only)
