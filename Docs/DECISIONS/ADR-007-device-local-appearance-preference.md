# ADR-007 — Device-local appearance preference

**Status:** ACCEPTED FOR CURRENT LOCAL MVP  
**Date:** 6 December 2026  
**Scope:** Settings → Appearance and app-wide theme resolution  
**Authority:** Parent UI/UX specification defines System, Dark and Light choices; implementation follows the existing local-first product boundary.

## Context

The parent UI/UX specification defines a dark-first Midnight Luxe theme and an Ivory light theme. It states that the default is System, and Settings → Appearance should let the learner choose System, Dark or Light. The choice must persist locally and apply without an app restart.

The app uses NativeWind 4.2.7 with class-based dark mode. A previous web runtime error showed that the media strategy could not be used with manual theme selection. Appearance is an app preference, not part of learner activity, diagnostic evidence or learner progress.

## Decision

### Preference contract

- Supported values are exactly `system`, `dark` and `light`.
- On first install, or when no preference row exists, use `system`.
- System delegates to the operating system/browser colour scheme. Dark and Light explicitly override it.
- Apply changes immediately through the public `useColorScheme` / `setColorScheme` API provided by the installed NativeWind version. The design-system token hook reads the same NativeWind scheme.
- Do not call internal React Native CSS interop setters or mutate document classes manually.

### Persistence

- Store the setting in a dedicated SQLite table, `local_appearance_settings`, introduced by schema migration v5.
- Keep it separate from `learner_profile`, practice events and other learner-owned rows.
- Use a single fixed row (`setting_id = 1`) with a database CHECK constraint restricting the enum to the three supported values.
- Reads reject invalid persisted enum values rather than silently rewriting them. A missing row resolves to System.
- Writes validate before opening the transaction, then UPSERT one row transactionally.
- Deleting learner data does not delete this app-level setting.

### Failure and accessibility behavior

- If loading the preference fails, retain/use System appearance, show an actionable error state in Settings and allow retry. Do not reset or alter the stored row.
- If saving fails, keep the last successfully stored choice as the selected value and explain that the change did not complete.
- Settings exposes one radio group with accessible names and a single checked option. React Native state and explicit `aria-checked` are provided so native and web accessibility trees expose the selected value.
- Theme changes do not trigger learner profile edits, plan rebuilds, assessment changes, network calls or telemetry.

## Consequences

- The learner can select the app appearance without an account, server or sync.
- The app's current dark/light token palettes remain the visual source of truth.
- System behavior depends on native OS/browser color-scheme events; actual Android system-theme lifecycle and TalkBack still require physical-device acceptance.
- The appearance preference remains after learner-data deletion, app-data clearing still removes it, and reinstall returns to System.

## Verification

- Schema DDL is executed against a real in-memory SQLite database in `test:database-migrations`.
- `test:appearance-settings` verifies default System, all three persisted values, invalid-value rejection, timestamp storage, migration v5, provider/root wiring and Settings controls.
- Playwright switches System → Dark → Light → System, verifies selected radio state and axe accessibility, reloads and confirms System is restored in the browser session.
- CI artifact creation and browser success do not replace Android OS-theme change, app restart and TalkBack validation.
