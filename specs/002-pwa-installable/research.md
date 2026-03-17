# Research: PWA Installable

**Feature**: 002-pwa-installable
**Date**: 2026-03-17

## R-001: Service Worker Approach — Serwist vs Manual vs next-pwa

**Decision**: Use `@serwist/next` with the existing `serwist` dependency.

**Rationale**:
- `serwist` is already a project dependency (v9.5.7). It is the maintained successor to `next-pwa`.
- `@serwist/next` provides a Next.js plugin (`withSerwist`) that auto-generates a production service worker from a TypeScript source file (`sw.ts`), with precaching of all build assets via `__SW_MANIFEST`.
- The current handwritten `sw.js` in `public/` only precaches `/` and `/manifest.json` — missing all CSS, JS chunks, fonts, and images. This is why offline doesn't fully work.
- Serwist's `defaultCache` provides sensible runtime caching strategies out of the box (cache-first for static, network-first for navigation).

**Alternatives considered**:
- **Manual `sw.js`** (current): Incomplete precache list, no build integration, no TypeScript, no automatic manifest injection. Would require manually listing every hashed asset filename — fragile and error-prone.
- **`@ducanh2912/next-pwa`**: The user referenced this. It works, but it's a separate package when `serwist` is already installed. Serwist is its spiritual successor with better TypeScript support and active maintenance.

## R-002: Service Worker Registration Strategy

**Decision**: Replace the manual `sw-register.tsx` client component with `@serwist/next`'s built-in registration via the `withSerwist` Next.js plugin.

**Rationale**:
- `@serwist/next` handles service worker registration automatically when configured via `withSerwist` in `next.config.ts`. The current manual `sw-register.tsx` would conflict or be redundant.
- The generated service worker path remains `/sw.js`, matching the current registration path.

**Alternatives considered**:
- Keep manual registration alongside `@serwist/next`: Would cause double registration. Not recommended.

## R-003: Cache Versioning Strategy

**Decision**: Use Serwist's built-in precache manifest versioning (`__SW_MANIFEST`) combined with `skipWaiting` and `clientsClaim`.

**Rationale**:
- Each build generates a new manifest with content-hashed entries. When assets change, the service worker detects the new manifest, precaches updated assets, and purges stale entries automatically.
- `skipWaiting: true` ensures the new service worker activates immediately.
- `clientsClaim: true` ensures the new service worker takes control of all open tabs.
- No custom cache versioning logic needed — the build pipeline handles it.

**Alternatives considered**:
- Manual CACHE_NAME versioning (current): Requires developer to remember to bump version string on every deploy. Error-prone.

## R-004: Icon Generation

**Decision**: Generate PNG icons programmatically using a build script with the `sharp` library, or create them manually in a design tool.

**Rationale**:
- The manifest references `icon-192.png` and `icon-512.png` but neither exists in `public/`.
- Icons need to match the app's branding: warm beige background (#FDF6F0), coral accent (#E8796E).
- Recommended sizes: 192x192 (standard), 512x512 (maskable/splash), 180x180 (apple-touch-icon).
- The icon should be a simple, recognizable symbol related to contractions/timing (e.g., a stylized timer or heartbeat wave).

**Alternatives considered**:
- Using SVG as icon: Not universally supported by all PWA implementations. PNG is the safe choice.

## R-005: iOS Splash Screen Approach

**Decision**: Use CSS-based `apple-touch-startup-image` meta tags with `media` queries targeting common iPhone screen sizes.

**Rationale**:
- iOS Safari requires exact-resolution startup images specified via `<link rel="apple-touch-startup-image">` with `media` attributes matching device characteristics.
- Covering the most common active iPhone models (SE, 8, X/XS, 11, 12, 13, 14, 15, 16 series) requires approximately 8-10 image variants.
- Each splash image should show the app's branding (beige background with app name/icon centered).

**Key device sizes** (portrait, 2x/3x):

| Device | Width x Height | Scale |
|--------|---------------|-------|
| iPhone SE (2nd/3rd gen) | 750x1334 | 2x |
| iPhone 8 Plus | 1242x2208 | 3x |
| iPhone X/XS/11 Pro | 1125x2436 | 3x |
| iPhone XR/11 | 828x1792 | 2x |
| iPhone XS Max/11 Pro Max | 1242x2688 | 3x |
| iPhone 12 mini/13 mini | 1080x2340 | 3x |
| iPhone 12/12 Pro/13/13 Pro/14 | 1170x2532 | 3x |
| iPhone 12 Pro Max/13 Pro Max/14 Plus | 1284x2778 | 3x |
| iPhone 14 Pro/15/15 Pro/16 | 1179x2556 | 3x |
| iPhone 14 Pro Max/15 Plus/15 Pro Max/16 Plus/16 Pro | 1290x2796 | 3x |
| iPhone 16 Pro Max | 1320x2868 | 3x |

**Alternatives considered**:
- Skip splash screens entirely: Results in a white flash on iOS launch. Poor UX.
- Use a third-party generator tool: Adds build complexity. Static images are simpler.

## R-006: Apple Meta Tags Configuration

**Decision**: Add Apple-specific meta tags via Next.js `Metadata` API in `layout.tsx`.

**Rationale**:
- Next.js `Metadata` object supports `appleWebApp` configuration natively:
  - `capable: true` → `<meta name="apple-mobile-web-app-capable" content="yes">`
  - `statusBarStyle: 'default'` → `<meta name="apple-mobile-web-app-status-bar-style" content="default">`
  - `title: 'Contracciones'` → `<meta name="apple-mobile-web-app-title" content="Contracciones">`
- `apple-touch-icon` link tag needs to point to a 180x180 PNG.
- Status bar style `default` (black text on light background) matches the warm beige theme best.

**Alternatives considered**:
- `black-translucent` status bar: Would overlay content and complicate layout. Not needed for this app.

## R-007: Offline Fallback Page

**Decision**: Do NOT create a separate offline fallback page. The entire app should be cached and work offline.

**Rationale**:
- The app is a single-page application with one route (`/`). All functionality is client-side with localStorage persistence.
- Serwist's precaching will cache the entire app shell. There is no scenario where the user navigates to a page that isn't cached.
- The `/join/[code]` route requires network for initial Supabase sync, but the core contraction tracking works without it.
- A `/~offline` fallback page would only be needed for uncached routes, which shouldn't exist after proper precaching.

**Alternatives considered**:
- Add `/~offline` fallback page per Serwist docs: Unnecessary complexity for a single-purpose app where all assets are precached.

## R-008: TypeScript Configuration for Service Worker

**Decision**: Add `@serwist/next/typings` to TypeScript config and create `sw.ts` in `src/app/`.

**Rationale**:
- Serwist requires TypeScript types for the service worker global scope (`ServiceWorkerGlobalScope`).
- The `sw.ts` file should be in `src/app/` (not `public/`) because `@serwist/next` compiles it to `public/sw.js` during build.
- Need to add `"webworker"` to `tsconfig.json` lib array for service worker types.
- Need to exclude `public/sw.js` from TypeScript compilation (it's a build artifact).
