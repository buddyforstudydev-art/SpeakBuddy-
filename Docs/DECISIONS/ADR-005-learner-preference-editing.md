# ADR-005 — Local learner preference editing semantics

**Status:** ACCEPTED FOR CURRENT LOCAL MVP  
**Date:** 6 December 2026  
**Scope:** Profile and Settings → Learning  
**Authority:** Engineering decision delegated by the user; constrained by the parent UX specification and current local-first architecture.

## Context

The existing first-launch flow stores five learner preferences in SQLite: goal (with optional detail), deadline, daily practice minutes, native language and self-reported speaking comfort. The Profile screen was read-only. The UX specification permitted edit controls only after plan-recomputation semantics were defined.

The current `/plan` route contains a fixed sample outline, not a generated or personalized plan. No approved production plan service or evidence-based diagnostic engine is connected.

## Decision

### Editing behaviour

- Expose a five-step, pre-populated editor from Profile and Settings → Learning.
- Validate goal, deadline, daily-minute value, speaking-comfort enum, native-language code/name and optional goal-detail length against the existing onboarding model. Built-in language codes must come from the onboarding allowlist; the localized label or its legacy English name is accepted for backward compatibility. 'other' accepts a learner-entered name.
- Keep draft changes in screen memory until the learner selects Save. Back/Cancel discards unsaved draft values without writing.
- Save all five preference dimensions to the existing learner-profile row in one SQLite transaction.
- Preserve `onboarding_completed`, `onboarding_completed_at`, `diagnostic_status` and `created_at`. An edit must never return a learner to first-launch onboarding or erase diagnostic history.
- On a failed write, transaction rollback preserves the previous profile; remain on the editor and show a safe retry message.
- After save, return to the route that opened the editor (Profile or Settings → Learning).

### Plan and assessment semantics

- Saving preferences does **not** automatically rebuild the learner's current plan.
- The current fixed four-week plan is a sample outline. Updating a goal or daily-minute preference must not imply that it has been personalized or recalculated.
- When a production planner is approved and connected, stored preferences will be inputs to plan generation. Rebuilding an existing plan must be a separate, explicit learner action, with a visible explanation of what will change.
- Editing self-reported comfort never assigns a CEFR level, proficiency score, mastery value or assessment result.
- Diagnostic status remains unchanged. A diagnostic rerun, if later supported, must be a separate flow with its own consent and evidence rules.

### Architecture and privacy

- Use the existing local SQLite source of truth. No backend, remote account, cloud sync, analytics event, new permission or network call is added.
- Only existing learner-owned columns are updated; IDs and unrelated lesson/reminder/streak data remain intact.
- The current onboarding enum and language validation are reused rather than introducing an independent preference schema.

## Consequences

- Learners can correct their saved preferences without losing onboarding or diagnostic state.
- The current sample plan does not change, and the UI must communicate that limitation.
- Future adaptive-plan generation must consume the saved preferences and define a separate explicit rebuild contract before it can change plan content.
- Physical keyboard, navigation, SQLite failure and accessibility tests remain deferred under AND-22a–AND-22f.

## Verification

Automated suites cover valid updates, invalid values rejected before storage access, atomic transaction/rollback, missing/incomplete profiles, preservation of onboarding/diagnostic fields and route/UI copy. Full Android CI and physical-device acceptance must be recorded separately.
