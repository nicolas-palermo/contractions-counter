# Feature Specification: Contraction Counter App

**Feature Branch**: `001-contraction-counter`
**Created**: 2026-03-16
**Status**: Draft
**Input**: User description: "Build the contractions counter app based on existing draft. Next.js with best practices, Supabase for persistence."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Track a Contraction (Priority: P1)

A person in labor presses a single large button when a contraction begins. A live timer displays the elapsed time. When the contraction ends, they press the same button to stop it. The contraction is recorded with its start time and duration. The app must be operable one-handed under physical stress, with large tap targets and immediate visual feedback.

**Why this priority**: This is the core purpose of the app. Without contraction tracking, no other feature has value.

**Independent Test**: Can be fully tested by tapping Start, waiting, tapping Stop, and verifying the contraction appears in the history. Delivers the fundamental value of recording a contraction's timing.

**Acceptance Scenarios**:

1. **Given** no contraction is in progress, **When** the user taps the main button, **Then** a live timer starts displaying elapsed seconds, the button changes to "Stop" state, and a visual indicator shows the contraction is in progress.
2. **Given** a contraction is in progress, **When** the user taps the main button, **Then** the timer stops, the contraction is saved with its start time and duration, and the button returns to its "Start" state.
3. **Given** a contraction is in progress, **When** the timer is running, **Then** the elapsed time updates smoothly (at least every 100ms) with no perceptible lag.
4. **Given** the user just recorded a contraction, **When** they view the interface, **Then** the newly recorded contraction appears at the top of the history list immediately.

---

### User Story 2 - View Statistics and History (Priority: P2)

After recording contractions, the user sees a history list showing each contraction's start time, duration, and the interval (frequency) between consecutive contractions. Summary statistics display the average duration and average frequency across all recorded contractions.

**Why this priority**: Statistics help the user and medical staff assess labor progression. This is the primary decision-making data.

**Independent Test**: Can be tested by recording 3+ contractions and verifying that the history list shows correct times, durations, and intervals, and that summary cards show correct averages.

**Acceptance Scenarios**:

1. **Given** 1 or more contractions are recorded, **When** the user views the main screen, **Then** a summary shows the average contraction duration.
2. **Given** 2 or more contractions are recorded, **When** the user views the main screen, **Then** a summary also shows the average frequency (time between contraction starts).
3. **Given** contractions are recorded, **When** the user views the history, **Then** each entry displays the start time, duration, and interval to the previous contraction (if applicable).
4. **Given** only 1 contraction is recorded, **When** the user views the summary, **Then** frequency shows a placeholder (dash) since there is no interval to calculate.

---

### User Story 3 - Hospital Alert (Priority: P2)

The app provides a two-level alert system to help the user assess labor progression:

- **Level 1 — Informational notice**: When recent contractions begin occurring at intervals of 5 minutes or less, the app displays a subtle informational notice indicating the pattern has started. This gives early awareness that labor may be progressing.
- **Level 2 — Urgent hospital alert**: When contractions have been sustained at <=5-minute intervals for 2 hours or more (per obstetrician recommendation), the app displays a prominent, unmissable alert recommending the user go to the hospital.

The 2-hour window is measured from the first contraction in a continuous sequence of <=5-minute intervals. If an interval exceeds 5 minutes, the clock resets.

**Why this priority**: This is a safety-critical feature that helps the user make an informed, timely decision about seeking medical care. The two-level approach avoids alarm fatigue while ensuring the obstetrician's specific recommendation is surfaced.

**Independent Test**: Can be tested by recording contractions at <=5min intervals and verifying: (1) the informational notice appears after the first <=5min interval, (2) the urgent alert appears after 2 hours of sustained <=5min intervals, (3) both alerts disappear when the pattern breaks.

**Acceptance Scenarios**:

1. **Given** 2 or more contractions recorded where the most recent interval is <=5 minutes, **When** the user views the screen, **Then** an informational notice is displayed indicating contractions are occurring frequently.
2. **Given** contractions have been sustained at <=5-minute intervals for at least 2 hours, **When** the user views the screen, **Then** a prominent urgent hospital alert is displayed with the elapsed time and current frequency.
3. **Given** the informational notice or urgent alert is displayed, **When** a new contraction is recorded with an interval >5 minutes, **Then** the alert disappears and the sustained-frequency clock resets.
4. **Given** no two consecutive contractions have an interval <=5 minutes, **When** the user views the screen, **Then** no alert of either level is shown.

---

### User Story 4 - Share Contraction Record (Priority: P3)

The user can share a formatted summary of their contraction history with a partner, family member, or medical professional. The summary includes the total count, average duration, average frequency, and a detailed list of each contraction.

**Why this priority**: Sharing medical data with a care provider or support person is valuable but not required for core tracking functionality.

**Independent Test**: Can be tested by recording contractions, tapping the share button, and verifying that a readable, formatted text summary is produced and either shared via the device's share mechanism or copied to the clipboard.

**Acceptance Scenarios**:

1. **Given** contractions are recorded, **When** the user taps "Share record", **Then** a formatted text summary is generated containing the date, total count, average stats, and individual contraction details.
2. **Given** the device supports the native share mechanism, **When** the user shares, **Then** the system share dialog opens with the formatted text.
3. **Given** the device does not support native sharing, **When** the user taps share, **Then** the text is copied to the clipboard and confirmation feedback is shown.
4. **Given** sharing or copying fails, **When** the error occurs, **Then** the user sees a non-technical error message.

---

### User Story 5 - Manage Contraction Data (Priority: P3)

The user can delete individual contractions (e.g., accidental recordings) and reset all data to start fresh. Destructive actions require confirmation to prevent accidental data loss.

**Why this priority**: Data management is a supporting feature that enhances accuracy but is not part of the core tracking loop.

**Independent Test**: Can be tested by recording contractions, deleting one, verifying it's removed and stats update, then resetting all and verifying the app returns to empty state.

**Acceptance Scenarios**:

1. **Given** contractions are recorded, **When** the user removes an individual contraction, **Then** it is deleted from the list and statistics recalculate immediately.
2. **Given** contractions are recorded, **When** the user initiates a full reset, **Then** a confirmation dialog appears asking them to confirm.
3. **Given** the confirmation dialog is shown, **When** the user confirms, **Then** all contractions are deleted, the timer resets, and the app returns to its initial empty state.
4. **Given** the confirmation dialog is shown, **When** the user cancels, **Then** no data is deleted and the dialog closes.

---

### User Story 6 - Data Persistence (Priority: P1)

All contraction data persists automatically. If the user closes the app, refreshes the page, or returns later, their recorded contractions are still available. Data is saved both locally (for offline reliability) and to a remote service (for backup and cross-device access).

**Why this priority**: Data loss during labor would be catastrophic for the user experience and could impact medical decisions. Persistence is as critical as tracking itself.

**Independent Test**: Can be tested by recording contractions, closing/refreshing the app, reopening it, and verifying all data is intact. Can also test by going offline, recording contractions, and verifying they sync when connectivity returns.

**Acceptance Scenarios**:

1. **Given** contractions are recorded, **When** the user closes and reopens the app, **Then** all previously recorded contractions are present with correct data.
2. **Given** the user is offline, **When** they record contractions, **Then** data is saved locally and available immediately.
3. **Given** the user was offline and recorded contractions, **When** connectivity is restored, **Then** locally saved data syncs to the remote service without user intervention.
4. **Given** data exists on the remote service, **When** the user enters their session code on a new device, **Then** their contraction history is restored from the remote service.
5. **Given** the user has an active session, **When** they view the app, **Then** a shareable session code or link is available so they can access the same data from another device.

---

### Edge Cases

- What happens if the app is closed or refreshed while a contraction timer is running? The app persists the in-progress start time locally; on reopen, the timer resumes from where it left off so the user can stop it normally.
- What happens if the user accidentally taps start and immediately taps stop (very short contraction, <3 seconds)? Should be recorded normally; user can delete it.
- What happens if a contraction runs for an unusually long time (>10 minutes)? Timer should continue without limit; no automatic stop.
- What happens during background/foreground transitions on mobile? Timer must maintain accurate elapsed time based on timestamps, not tick intervals.
- What happens if remote persistence is unavailable? App must function fully with local storage; sync when available.
- What happens if there is a conflict between local and remote data? Local data takes precedence as the most recently captured source of truth.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST provide a single, prominent button to start and stop contraction tracking.
- **FR-002**: System MUST display a live elapsed-time counter while a contraction is in progress, updating at least every 100ms.
- **FR-003**: System MUST record each contraction with its start timestamp and duration upon stopping.
- **FR-004**: System MUST display a chronological history of all recorded contractions, newest first, showing start time, duration, and interval to the previous contraction.
- **FR-005**: System MUST calculate and display the average contraction duration across all recorded contractions.
- **FR-006**: System MUST calculate and display the average frequency (interval between consecutive contraction starts) when 2+ contractions exist.
- **FR-007a**: System MUST display an informational notice when the most recent contraction interval is <= 5 minutes, indicating frequent contractions have begun.
- **FR-007b**: System MUST display a prominent urgent hospital alert when contractions have been sustained at <= 5-minute intervals for at least 2 hours continuously. The 2-hour clock starts at the first contraction in a continuous sequence of <= 5-minute intervals and resets if any interval exceeds 5 minutes.
- **FR-008**: System MUST allow the user to share or copy a formatted text summary of all contraction data.
- **FR-009**: System MUST allow the user to delete individual contractions from the history.
- **FR-010**: System MUST allow the user to reset (clear) all contraction data, with a confirmation step before deletion.
- **FR-011**: System MUST persist all contraction data locally so it survives page reloads and app closures.
- **FR-011b**: System MUST persist the in-progress contraction start time locally; if the app is closed or refreshed during an active contraction, the timer MUST resume from the persisted start time on reopen.
- **FR-012**: System MUST sync contraction data to a remote persistence service for backup and cross-device access.
- **FR-012b**: System MUST generate a shareable session code or link that allows the user to access the same contraction data from another device without requiring account creation or authentication.
- **FR-013**: System MUST function fully offline using locally persisted data.
- **FR-014**: System MUST sync locally recorded data to the remote service when connectivity is restored.
- **FR-015**: System MUST present the entire interface in Spanish (Argentina locale).
- **FR-016**: System MUST provide immediate visual feedback for all interactive elements (button state changes, animations).
- **FR-017**: The main tracking button MUST be large enough for comfortable one-handed operation under stress (minimum 180px diameter or equivalent).
- **FR-018**: System MUST display the contraction count as a subtitle when contractions have been recorded.

### Key Entities

- **Contraction**: Represents a single recorded contraction. Key attributes: unique identifier, start timestamp, duration in milliseconds. The interval to the previous contraction is computed from consecutive contraction start times, not stored directly.
- **Contraction Session**: Represents the full collection of contractions for a given tracking period. Contains zero or more contractions. Statistics (averages) are computed dynamically from the session's contractions.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can start and stop tracking a contraction with a single tap each, completing the full action in under 1 second.
- **SC-002**: The app is interactive and ready to track within 2 seconds of opening.
- **SC-003**: All recorded contraction data survives app closure and page refresh with zero data loss.
- **SC-004**: Users can operate the app effectively with one hand on a mobile device.
- **SC-005**: Both alert levels (informational notice and urgent hospital alert) update within 1 second of a new contraction being recorded.
- **SC-006**: The share feature produces a readable, complete summary of all contraction data.
- **SC-007**: The app remains fully functional without an internet connection, with data syncing automatically when connectivity returns.
- **SC-008**: All visual feedback (button states, timer updates, animations) maintains 60fps with no perceptible lag.
- **SC-009**: Average duration and frequency statistics are accurate to within 1-second precision.
- **SC-010**: Bulk destructive actions (reset all) require user confirmation before execution. Individual contraction deletes are immediate (no confirmation) to minimize cognitive load under stress.

## Clarifications

### Session 2026-03-16

- Q: Does the 45-second minimum contraction duration still apply for the hospital alert, or is it now purely based on the 2-hour sustained frequency window? → A: Two-level alert system — informational notice when <=5min intervals begin, urgent hospital alert after 2 hours of sustained <=5min intervals (per obstetrician recommendation). Duration criterion dropped.
- Q: Should the app recover an in-progress contraction on reopen or discard it? → A: Recover — persist the start time locally and resume the timer on reopen.
- Q: How should the app identify a user's data for remote sync without account creation? → A: Shareable session code/link — user can enter it on another device to access the same data.

## Assumptions

- The app is a Spanish-language (Argentinian) application as shown in the draft.
- The visual design follows the warm, soft aesthetic from the draft (earthy tones, rounded elements, serif + sans-serif typography pairing).
- The hospital alert uses a two-level system: informational notice at <=5min intervals, urgent alert after 2 hours sustained. Based on obstetrician recommendation. Not customizable by the user.
- Authentication is not required for the MVP; cross-device access is enabled via a shareable session code or link (no account creation needed).
- The app is primarily a mobile web experience but must also work on desktop browsers.
- A single contraction session is managed at a time (no multi-session or historical session management in this scope).
