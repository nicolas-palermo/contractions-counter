# Feature Specification: PWA Installable

**Feature Branch**: `002-pwa-installable`
**Created**: 2026-03-17
**Status**: Draft
**Input**: User description: "Convertir la web app existente Contracciones en una Progressive Web App instalable"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Install App on Android (Priority: P1)

A pregnant woman or her partner uses Chrome on Android to access the Contracciones app. After interacting with it briefly (starting/stopping a contraction timer), Chrome shows the native "Add to Home Screen" install banner. The user taps it and the app icon appears on their home screen. Tapping the icon opens the app in standalone mode (no browser URL bar), looking and feeling like a native app.

**Why this priority**: The primary goal of this feature is installability. Without a functioning install flow, the entire feature has no value.

**Independent Test**: Can be fully tested by visiting the app in Chrome on Android, interacting with it, seeing the install prompt, installing, and launching from the home screen in standalone mode.

**Acceptance Scenarios**:

1. **Given** a user visits the app in Chrome on Android for the first time, **When** they interact with the app (e.g., tap the contraction button), **Then** Chrome displays the native install prompt ("Add to Home Screen").
2. **Given** the user accepts the install prompt, **When** the installation completes, **Then** the app icon appears on the home screen with a clear, professional-looking icon.
3. **Given** the app is installed, **When** the user taps the home screen icon, **Then** the app opens in standalone mode without any browser chrome (no URL bar, no tabs).

---

### User Story 2 - Offline Functionality After Install (Priority: P1)

After installing the app, the user opens it while having no internet connection (e.g., on the way to the hospital). The app loads fully and functions correctly — they can start/stop contractions, see the timer, view history from localStorage, and get hospital alerts. There is no "you are offline" error or broken page.

**Why this priority**: Equal priority with installation because the primary use case (timing contractions during labor) often happens in situations with poor connectivity. An app that doesn't work offline fails its core purpose.

**Independent Test**: Can be tested by installing the app, enabling airplane mode, and verifying all core features (start/stop timer, view history, see stats) work without any errors.

**Acceptance Scenarios**:

1. **Given** the app has been opened at least once with an internet connection, **When** the user opens it again with no internet, **Then** the app loads fully with all UI elements visible and functional.
2. **Given** the user is offline, **When** they start and stop a contraction, **Then** the timer works correctly, the contraction is saved to the history, and stats update.
3. **Given** the user was offline, **When** connectivity is restored, **Then** the app continues to work normally without requiring a reload.

---

### User Story 3 - Install App on iOS (Priority: P2)

A user on iOS Safari navigates to the Contracciones app. They use the Share menu and tap "Add to Home Screen." The app icon appears on their home screen. Tapping it opens the app in standalone mode (fullscreen, no Safari chrome). The status bar matches the app's warm theme color.

**Why this priority**: iOS represents a significant portion of mobile users. While iOS doesn't support automatic install prompts, a polished standalone experience is essential for these users.

**Independent Test**: Can be tested by visiting the app in Safari on iPhone, using Share > Add to Home Screen, and verifying it launches in standalone mode with correct icon and status bar appearance.

**Acceptance Scenarios**:

1. **Given** a user adds the app to home screen from Safari on iOS, **When** they tap the icon, **Then** the app opens in standalone mode without Safari UI chrome.
2. **Given** the app is launched from the iOS home screen, **When** it loads, **Then** the status bar style is consistent with the app's warm color theme.
3. **Given** the app is launched from the iOS home screen, **When** it's loading, **Then** a splash screen is displayed (not a blank white screen) matching the app's branding.

---

### User Story 4 - Professional Home Screen Icon (Priority: P2)

When installed on any device, the app icon on the home screen looks crisp, professional, and recognizable. It should not appear pixelated, cropped incorrectly, or use a generic browser fallback icon.

**Why this priority**: The icon is the user's primary touchpoint for launching the app. A poor-quality icon makes the app feel unfinished and unreliable.

**Independent Test**: Install the app on Android and iOS, visually inspect the icon on the home screen at different display densities.

**Acceptance Scenarios**:

1. **Given** the app is installed on an Android device, **When** the user views the home screen, **Then** the app icon appears sharp and well-defined at 192x192 and 512x512 pixel densities.
2. **Given** the app is installed on an iOS device, **When** the user views the home screen, **Then** the apple-touch-icon appears without artifacts or incorrect cropping.
3. **Given** the app is installed, **When** the user views the icon in the app switcher or recents, **Then** the icon is recognizable and consistent with the app's branding.

---

### Edge Cases

- What happens when the user clears browser cache after installing? The service worker and cached assets should remain intact for the installed app.
- What happens when a new version of the app is deployed? The service worker should serve cached content immediately and update in the background for the next visit.
- What happens when the user installs the app but has never completed a full page load? The service worker should cache critical assets during the initial install to ensure subsequent offline loads work.
- What happens on devices with very limited storage? The cache should be bounded to only essential assets (no unnecessary large files).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST include a valid web app manifest with name, short_name, start_url, display mode (standalone), theme_color (#FDF6F0), background_color (#FDF6F0), and orientation (portrait).
- **FR-002**: The app MUST provide app icons at 192x192 and 512x512 pixel sizes, referenced in the manifest, with a design consistent with the app's warm coral/beige branding.
- **FR-003**: The app MUST register a service worker that caches all static assets (HTML, CSS, JavaScript, fonts, images) on the first load.
- **FR-004**: The service worker MUST use a cache-first strategy for static assets and a network-first strategy for navigation requests.
- **FR-005**: The app MUST function fully offline after the initial load, including contraction timing, history display, statistics calculation, and hospital alert logic.
- **FR-006**: The app MUST include Apple-specific meta tags: apple-mobile-web-app-capable, apple-mobile-web-app-status-bar-style (matching the warm theme), and apple-touch-icon.
- **FR-007**: The app MUST provide iOS splash screen images (apple-touch-startup-image) for common iPhone screen sizes to prevent a blank white screen on launch.
- **FR-008**: The service worker MUST implement cache versioning so that when a new version is deployed, the old cache is replaced on the next visit.
- **FR-009**: The app MUST pass all Lighthouse PWA audit checks (installability, service worker registration, HTTPS, valid manifest, offline capability).
- **FR-010**: The app MUST NOT alter any existing functionality — contraction tracking, session sharing, Supabase sync, and UI behavior remain unchanged.

### Key Entities

- **Web App Manifest**: Configuration file describing the app's identity (name, icons, display mode) to the browser for installation purposes.
- **Service Worker**: Background script that intercepts network requests and serves cached responses when offline.
- **App Icons**: Image assets in multiple sizes used for home screen display, app switcher, and splash screens across different platforms.
- **Cache Store**: Versioned collection of static assets stored locally on the device for offline access.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: The app achieves a 100% score on the Lighthouse PWA audit.
- **SC-002**: Chrome on Android displays the native install prompt after the user interacts with the app.
- **SC-003**: After installation on Android, the app launches in standalone mode (no browser URL bar visible).
- **SC-004**: After installation on iOS via Safari's "Add to Home Screen," the app launches in standalone mode without Safari chrome.
- **SC-005**: After installation and one successful load, the app opens and functions fully with no internet connection (airplane mode).
- **SC-006**: App icons appear sharp and correctly sized on home screens across tested Android and iOS devices.
- **SC-007**: On iOS launch from home screen, a branded splash screen is displayed instead of a blank white screen.
- **SC-008**: Existing app functionality (contraction timing, history, stats, sharing, sync) remains fully operational after PWA changes.

## Assumptions

- The app is already served over HTTPS (Vercel provides this by default), satisfying the HTTPS prerequisite for PWA features.
- The app's existing localStorage-based persistence requires no changes for offline support — only static asset caching is needed.
- The existing Supabase sync gracefully handles being offline (will sync when connectivity returns) and does not block core app functionality.
- Icons will be created as PNG files matching the app's warm coral/beige design language (#E8796E accent on #FDF6F0 background).
- iOS splash screen images will cover the most common current iPhone models (iPhone SE through iPhone 15 Pro Max), not every possible Apple device.
- The `serwist` package already present in the project will be used for service worker management.
