<!--
  Sync Impact Report
  ==================
  Version change: N/A → 1.0.0 (initial creation)
  Modified principles: N/A (first version)
  Added sections:
    - Core Principles (5 principles)
    - Performance Standards
    - Development Workflow
    - Governance
  Removed sections: N/A
  Templates requiring updates:
    - .specify/templates/plan-template.md ✅ no changes needed
    - .specify/templates/spec-template.md ✅ no changes needed
    - .specify/templates/tasks-template.md ✅ no changes needed
  Follow-up TODOs: none
-->

# Contador de Contracciones Constitution

## Core Principles

### I. Code Quality First

- All code MUST be readable, well-structured, and maintainable.
- Functions MUST have a single responsibility and be small enough
  to understand at a glance.
- No dead code, commented-out blocks, or unused imports MUST
  remain in the codebase.
- Code MUST follow the established project style consistently
  (linting and formatting enforced automatically).
- Every bug fix or feature MUST leave the codebase cleaner than
  it was found.

**Rationale**: A simple app stays simple only with disciplined
code hygiene. Technical debt compounds fast in small projects
where refactoring budgets are zero.

### II. User Experience Consistency

- The UI MUST be usable under stress: large tap targets, high
  contrast, minimal cognitive load.
- All interactive elements MUST provide immediate visual feedback
  (< 100ms perceived response).
- The app MUST use a single, consistent design language across
  all screens (typography, colors, spacing, iconography).
- Navigation MUST be obvious and require no instruction manual;
  a user in active labor MUST be able to operate the app
  one-handed.
- Error states and edge cases MUST be handled gracefully with
  clear, non-technical messages.

**Rationale**: The primary user will interact with this app
during a physically and emotionally intense experience.
Consistency and simplicity are not nice-to-haves; they are
critical to usability.

### III. Performance & Reliability

- The app MUST launch and be interactive within 2 seconds on
  target devices.
- All user-initiated actions (start/stop timer, view history)
  MUST complete in under 200ms.
- The app MUST work offline with zero data loss; all contraction
  data MUST persist locally before any optional sync.
- Animations MUST run at 60fps; no frame drops during timer
  updates.
- The app MUST NOT crash or lose state during background/foreground
  transitions.

**Rationale**: During labor, any delay, crash, or data loss
directly undermines trust. The app MUST be rock-solid when it
matters most.

### IV. Simplicity & YAGNI

- Every feature MUST justify its existence by solving a real,
  identified user need.
- No abstractions, patterns, or infrastructure MUST be added
  unless required by a current feature (not a hypothetical
  future one).
- The app MUST remain a single-purpose tool: count and track
  contractions. Scope creep MUST be actively resisted.
- Prefer standard platform components over custom implementations
  unless UX requirements demand otherwise.

**Rationale**: This is a focused utility app. Complexity is the
enemy of reliability and maintainability for a small project.

### V. Skill-First Workflow

- Before starting or planning any new feature, the developer
  MUST check for available speckit skills and invoke them if
  applicable (e.g., `/speckit.specify`, `/speckit.plan`,
  `/speckit.tasks`).
- Feature work MUST follow the speckit pipeline:
  specify → plan → tasks → implement.
- Deviating from established workflows MUST be justified and
  documented.

**Rationale**: Consistent use of available tooling ensures
quality, traceability, and prevents ad-hoc implementation that
bypasses design and review steps.

## Performance Standards

- **Startup time**: Interactive in < 2 seconds (cold start).
- **Action latency**: All user actions complete in < 200ms.
- **Animation**: 60fps minimum for all transitions and timer
  updates.
- **Offline**: Full functionality without network; local-first
  data persistence.
- **Memory**: App MUST NOT exceed 100MB RAM during normal usage.
- **Battery**: Timer tracking MUST NOT cause excessive battery
  drain; background processing MUST be minimal.

## Development Workflow

1. **Check skills**: Before any feature work, review available
   skills and invoke matching ones.
2. **Specify**: Create or update the feature spec using
   `/speckit.specify`.
3. **Plan**: Generate the implementation plan using
   `/speckit.plan`.
4. **Tasks**: Break down into actionable tasks using
   `/speckit.tasks`.
5. **Implement**: Execute tasks following the plan using
   `/speckit.implement` or manual implementation.
6. **Validate**: Verify against spec acceptance criteria and
   constitution principles before marking complete.

## Governance

- This constitution supersedes all other development practices
  for this project.
- Amendments MUST be documented with version bump rationale and
  propagated to dependent templates.
- All feature implementations MUST pass a constitution check
  (see plan template) before proceeding.
- Complexity MUST be justified; the burden of proof lies on the
  developer introducing it.
- Version follows semantic versioning: MAJOR for principle
  removals/redefinitions, MINOR for additions/expansions,
  PATCH for clarifications.

**Version**: 1.0.0 | **Ratified**: 2026-03-16 | **Last Amended**: 2026-03-16
