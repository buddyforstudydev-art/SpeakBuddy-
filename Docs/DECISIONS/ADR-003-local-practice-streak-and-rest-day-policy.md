# ADR-003 — Local practice streak and weekly recovery policy

**Status:** ACCEPTED FOR MVP IMPLEMENTATION  
**Date:** 6 December 2026  
**Scope:** Android-first offline MVP; learner progress and motivation  
**Authority:** The user delegated unresolved product/engineering decisions and asked the engineering lead to use the safest, most supportable implementation consistent with the source product pack. This record makes the selected v1 defaults explicit and revisable.

## Context

The parent product pack requires offline local reminders and a streak with repair but does not define the qualifying action, day boundary or repair behavior. The companion specification marked these questions OPEN. The existing lesson path is a sample preview (`preview-v1`) and stores lifecycle events only; sample interactions are not assessed production learning evidence.

A streak must encourage consistency without inventing learning, overclaiming proficiency or charging learners to repair missed days. The implementation must remain local-first and must not add a backend, account, cloud sync or remote speech processing.

## Decision

### Qualifying practice day

1. A local calendar date qualifies when at least one **required lesson activity** is completed and accepted by the lesson-attempt lifecycle for an approved, versioned lesson release.
2. In-progress, skipped, optional-only, abandoned, duplicate or invalid events do not qualify.
3. One or more qualifying activities on the same date count as one practice day.
4. A sample or demo lesson version (`preview-v1`), app open, reminder delivery/tap, screen view or transient practice action never qualifies.
5. Vocabulary retrieval and speaking sessions will qualify only after those features have an approved, persisted completion event and their own regression coverage. They are not inferred from UI navigation.
6. The activity timestamp is converted using the device IANA timezone at completion. The resulting local date and timezone are stored. Historical records are not rewritten when the learner travels or changes the device timezone.
7. Streaks measure consistency only. They do not change competency, assessment, CEFR, mastery, retention or proficiency data.

The source implementation recognises the `approved:<version-id>` lesson-version namespace. The approved prefix is reserved for content released through schema, content and source-rights approval. It must not be attached to demo fixtures or used to bypass content governance.

### Missed-day recovery

1. A learner may claim **one free recovery day per ISO week** (Monday–Sunday).
2. The recovery is learner-initiated and retrospective for the immediately preceding missed local calendar day only.
3. The day before the missed date must contain actual qualifying practice. A recovery day cannot be used to anchor another recovery.
4. A date with an existing practice event cannot also be used as a recovery date.
5. A recovery cannot be claimed if one has already been recorded for the ISO week containing the missed date.
6. Recovery is not automatic, monetized, purchased, ad-earned or server-granted.
7. The recovery row is stored separately from practice events. It may preserve continuity in the displayed streak but never counts as a practice day, creates a learning event or alters learner competency.
8. The claim is checked and recorded transactionally. A stale or conflicting claim fails safely; the UI refreshes from local data.

### Data, architecture and UX

- SQLite remains the source of truth. A qualifying activity is recorded in the same transaction as its accepted lesson-attempt event.
- Activity event IDs are idempotent. Persisted ledger rows are validated before use; corrupt data is not silently reset or repaired.
- The Progress card distinguishes practice days from recovery days and explains that the streak is not a skill or CEFR measure.
- Until approved lesson content is connected, sample preview activity creates no streak. The UI communicates this rather than manufacturing an initial streak.
- No external service, new analytics, account, cloud sync, push token or additional permission is added.

## Consequences and explicit deferrals

- Existing `preview-v1` sample lessons cannot currently start a learner's production practice streak. This is intentional until approved content and lesson adapters are ready.
- Vocabulary and speaking event sources are future integrations, not implied by the current UI.
- Configurable active-day schedules and recurring planned rest-day preferences remain a separate P-04 decision. The weekly recovery control must not be described as a configurable schedule.
- Timezone travel retains historical local dates. Physical DST, timezone-switch and device lifecycle acceptance remain required.
- This policy does not approve achievements, competitive ranking, leaderboards, paid streak repair or social mechanics.

## Verification

Automated source checks cover date/timezone conversion, ISO-week boundaries, idempotence, approved-version gating, required/completed activity rules, recovery eligibility, no chaining, corrupted rows, transactional claims, application-service behavior and Progress UI/CI registration.

Android acceptance remains tracked under AND-19a–AND-19f: SQLite v4 migration/restart, real device timezone/DST, rapid/overlapping claims, approved-content event integration, TalkBack and large-font behavior. Successful CI or APK assembly does not close those device gates.
