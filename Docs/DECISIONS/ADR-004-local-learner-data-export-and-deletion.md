# ADR-004 — Local learner data export and deletion

**Status:** ACCEPTED FOR CURRENT LOCAL MVP  
**Date:** 6 December 2026  
**Scope:** Settings → Privacy & Data; locally persisted learner state  
**Authority:** Engineering decision delegated by the user; bounded to data that is actually stored by this branch.

## Context

The local-first MVP has no learner account or sync backend. It persists a learner profile, lesson attempt/activity lifecycle state, local reminder preference and (after schema v4) practice-day/rest-day records. A data-control screen must not imply cloud access, export non-existent content, expose transient answers/audio or delete app-managed assets accidentally.

## Decision

### Export

- Provide a versioned JSON schema (`exportSchemaVersion: 1`) generated on demand from the current local repositories.
- Include only learner profile preferences/status; lesson IDs, content version, lifecycle status/timestamps and activity IDs/required/status; reminder enabled/hour/minute; practice dates/time zones/activity kind/count; protected rest date/week/timezone/claimed time.
- Exclude event/attempt/notification identifiers, response/answer content, audio references/data, transcripts, credentials, app binaries and separately managed content/model/pack assets.
- Read the full attempt history; do not use the bounded Recent Activity query.
- Enforce a 2,000,000-character upper bound for a single native share action. Oversized exports fail safely; this v1 does not silently truncate or split the export.
- Preview the categories and counts before the native share sheet. The export stays inside SpeakBuddy until the learner selects a destination. Explain that the selected external destination is outside the app's control.
- No upload endpoint, telemetry or background export process is added.

### Deletion

- Require a destructive confirmation that explains what is removed and what remains.
- Disable/cancel the local daily notification before deleting the profile and learning state.
- In one SQLite transaction, delete learner-owned rows from `lesson_attempt_events`, `lesson_attempts`, `streak_activity_events`, `streak_rest_days`, `local_reminder_settings` and `learner_profile`.
- Preserve the database/schema itself, app installation, static app resources and separately managed content/model/pack files.
- If notification cancellation fails, do not begin the database deletion.
- On success route to Welcome so the learner can complete first-launch onboarding again.
- Do not claim to erase downloaded packs, external share destinations, cloud accounts, analytics or backups; those systems do not exist in this local MVP flow.

## Consequences and limitations

- This control matches the implemented local inventory. It is not an all-device backup or legal retention policy.
- Pack deletion is a separate operation and remains unimplemented.
- Export share-sheet cancellation does not mutate local data.
- If a DB transaction fails after notification cancellation, learner rows remain transactionally intact but the reminder may be disabled; the UI must say so.
- A future schema/data-category change must update the export allowlist and regression tests.
- Android share, deletion rollback/relaunch and TalkBack/large-font checks remain deferred under AND-20a–AND-20f.
- This ADR does not approve account, cloud sync, remote export, or audio/transcript storage.