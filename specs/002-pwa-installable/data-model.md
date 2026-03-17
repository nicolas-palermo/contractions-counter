# Data Model: PWA Installable

**Feature**: 002-pwa-installable
**Date**: 2026-03-17

## Overview

This feature introduces no new data entities or modifications to existing data structures. The PWA conversion is purely an infrastructure change (manifest, service worker, icons, meta tags) that wraps the existing app without altering its data model.

## Existing Entities (unchanged)

The following entities exist in the current app and are NOT modified by this feature:

- **Contraction**: Individual contraction record (start time, end time, duration). Persisted in localStorage.
- **Session**: Collection of contractions, optionally shared via Supabase sync using a session code.

## New Configuration Artifacts

These are not data entities but static configuration files introduced by the feature:

### Web App Manifest (`manifest.json`)

Already exists in `public/manifest.json`. Will be enhanced:

| Field | Value | Purpose |
|-------|-------|---------|
| name | "Contracciones" | Full app name |
| short_name | "Contracciones" | Home screen label |
| start_url | "/" | Entry point |
| display | "standalone" | No browser chrome |
| background_color | "#FDF6F0" | Splash screen bg |
| theme_color | "#FDF6F0" | Status bar color |
| orientation | "portrait" | Lock orientation |
| icons | [{192x192}, {512x512}] | Home screen icons |

### Service Worker Cache

| Cache Entry Type | Strategy | Notes |
|-----------------|----------|-------|
| Precached assets (JS, CSS, HTML) | Precache (install-time) | Auto-managed by Serwist via `__SW_MANIFEST` |
| Google Fonts | Cache-first, 1 year | Fonts rarely change |
| Images | Cache-first, 30 days | Static assets |
| Navigation requests | Network-first | Falls back to cached app shell |

### Icon Assets

| File | Size | Purpose |
|------|------|---------|
| icon-192.png | 192x192 px | Android home screen, manifest |
| icon-512.png | 512x512 px | Android splash, maskable |
| apple-touch-icon.png | 180x180 px | iOS home screen |
| splash-*.png | Various | iOS startup images (11 sizes) |

## State Transitions

No state transitions are introduced. The service worker lifecycle (install → activate → fetch) is managed by Serwist automatically.
