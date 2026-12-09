# SpeakBuddy SQLite schema and data dictionary

**Document status:** Implementation-derived engineering reference  
**Observed schema version:** 6  
**Last verified against source:** 9 December 2026  
**Authoritative DDL:** `src/data/database.ts`  
**Migration acceptance:** `scripts/test-database-migrations.mjs`  
**Scope:** The current device-local SQLite database only. This document is not a new product, legal, privacy-retention or API contract approval.

> **Interpretation rule:** Statements labelled *Observed implementation* describe the source currently on `feat/android-frontend-foundation`. Statements labelled *Engineering behaviour* describe repository/service orchestration and automated tests. Any future retention, archival, encryption, backup or compatibility rule not already present in source is an open policy decision and must not be inferred from this reference.

## 1. Database overview

### 1.1 File and runtime configuration — observed implementation

- Learner database filename: `speakbuddy.db`.
- Current schema version: `6` (`CURRENT_SCHEMA_VERSION` in `src/data/database.ts`).
- SQLite runtime: Expo SQLite (`expo-sqlite`).
- Initialization executes `PRAGMA journal_mode = WAL;` and `PRAGMA foreign_keys = ON;`.
- The learner database is opened through the cached `getDatabase()` initializer. Concurrent callers share the current initialization promise.
- A database version greater than `CURRENT_SCHEMA_VERSION = 6` is rejected as unsupported; the app does not attempt an automatic downgrade.
- Initialization closes an acquired handle on PRAGMA, schema-version or migration failure. A close failure does not mask the original initialization error.
- A rejected initializer clears only its own cached promise so a later call can retry.
- `closeDatabase()` explicitly closes the learner database; `closeIsolatedDatabaseForTesting()` manages the separate development-only QA database. The QA database is not part of the learner production schema.

WAL is a journal mode, not an encryption guarantee. The current source does not configure SQLCipher or provide a database encryption/key-management implementation. SQLCipher was previously identified as optional pending a separate approved key-management design; do not describe this database as encrypted at rest based on WAL.

### 1.2 Current tables

| Table | Introduced | Logical owner | Row scope |
|---|---:|---|---|
| `learner_profile` | v1 | `learnerProfileRepository` | One local learner profile row, keyed by `learner_id = 1` |
| `lesson_attempts` | v2 | `lessonAttemptRepository` | One row per local lesson attempt |
| `lesson_attempt_events` | v2 | `lessonAttemptRepository` | Append-oriented event rows belonging to attempts |
| `local_reminder_settings` | v3 | `localReminderRepository` | One local reminder preference row, keyed by `reminder_id = 1` |
| `streak_activity_events` | v4 | `streakRepository`, written from lesson-attempt completion | One qualifying local practice activity event |
| `streak_rest_days` | v4 | `streakRepository` | One protected local rest-day claim per ISO week |
| `local_appearance_settings` | v5 | `appearanceSettingsRepository` | One application-level theme preference row, keyed by `setting_id = 1` |
| `local_learner_session` | v6 | `localLearnerSessionRepository` | One device-local active/signed-out marker, keyed by `session_id = 1`; not authentication |

Current source contains two explicitly named indexes. Primary-key and UNIQUE constraints also create SQLite-managed indexes; these are not included in the named-index list.

### 1.3 Tables deliberately not present

The current SQLite schema contains no learner account/authentication table, cloud-sync queue, server session table, raw audio/blob table, transcript/typed-answer table, model artifact table or content-pack catalogue table. Large static content/model artifacts are a separately managed pack-store concern, not rows in this SQLite schema. Do not add a remote learner backend or persist audio/transcripts as an incidental schema change.

## 2. Table dictionary

### 2.1 `learner_profile` — schema v1

**Owner:** `src/data/learnerProfileRepository.ts`  
**Validation:** `src/data/learnerProfileValidator.ts`, `src/data/onboarding.ts`  
**Access:** `loadLearnerProfile`, `saveOnboardingDraft`, `completeOnboarding`, `updateLearnerPreferences`, `deferDiagnostic`.

| Column | SQLite definition | Meaning / validation |
|---|---|---|
| `learner_id` | `INTEGER PRIMARY KEY NOT NULL CHECK (learner_id = 1)` | Fixed local learner singleton key; only value 1 is accepted |
| `goal` | `TEXT` | Nullable while a draft is incomplete; application validator allowlists the six current goal values |
| `goal_detail` | `TEXT` | Optional clarification; nullable in storage, app validator limits supplied text to 500 characters |
| `deadline` | `TEXT` | Nullable during draft; application validator allowlists current deadline choices |
| `daily_minutes` | `INTEGER CHECK (daily_minutes IS NULL OR daily_minutes IN (5, 10, 15, 20, 30))` | Nullable until answered; DB and app validation restrict choices |
| `native_language_code` | `TEXT` | Nullable until answered; application validator requires supported locale code or `other` |
| `native_language_name` | `TEXT` | Nullable until answered; application validator checks code/name pair and custom-language text |
| `speaking_comfort` | `TEXT` | Nullable during draft; application validator allowlists the current comfort choices |
| `onboarding_completed` | `INTEGER NOT NULL DEFAULT 0 CHECK (onboarding_completed IN (0, 1))` | Boolean-like completion marker, persisted as 0/1 |
| `onboarding_completed_at` | `TEXT` | Nullable timestamp set when onboarding is completed |
| `diagnostic_status` | `TEXT NOT NULL DEFAULT 'not_started' CHECK (diagnostic_status IN ('not_started', 'deferred'))` | Current diagnostic flow state; self-reported profile data is not a measured placement result |
| `created_at` | `TEXT NOT NULL` | Creation timestamp |
| `updated_at` | `TEXT NOT NULL` | Last profile write timestamp |

**Observed invariants:** The learner is represented by at most one row. A blank install may have no row; partial onboarding may store NULL values. The persisted-row validator rejects unsupported enums, inconsistent language pairs, unknown projected fields and completed profiles missing required answers. Every profile write validates runtime values before opening SQLite. Preference editing updates only profile preferences; it does not implicitly rebuild plans or diagnostics.

**Lifecycle:** Included in learner JSON export as profile preference/status data. Removed during the learner-data deletion transaction. No account identifier exists.

### 2.2 `lesson_attempts` — schema v2

**Owner:** `src/data/lessonAttemptRepository.ts`  
**Domain lifecycle:** `src/domain/lessonAttemptLifecycle.ts` and `src/domain/lessonAttemptSnapshotValidator.ts`.

| Column | SQLite definition | Meaning / validation |
|---|---|---|
| `attempt_id` | `TEXT PRIMARY KEY NOT NULL` | Stable attempt identifier |
| `lesson_id` | `TEXT NOT NULL` | Lesson identifier |
| `lesson_version` | `TEXT NOT NULL` | Lesson/content version associated with this attempt |
| `status` | `TEXT NOT NULL CHECK (status IN ('in_progress', 'interrupted', 'completed', 'abandoned'))` | Lifecycle state |
| `started_at` | `TEXT NOT NULL` | Attempt start timestamp |
| `last_event_at` | `TEXT NOT NULL` | Timestamp of last accepted attempt event |
| `definition_json` | `TEXT NOT NULL` | Allowlisted immutable lesson/activity definition snapshot |
| `snapshot_json` | `TEXT NOT NULL` | Current validated lesson-attempt state snapshot |

The repository parses and validates persisted snapshot JSON before returning it. Corrupt JSON or invalid snapshot structure is surfaced as typed `DATABASE_CORRUPT`. The snapshot/event contract excludes learner answer text, transcripts, audio URI and assessment score. A completed required activity from an approved lesson version can produce a streak activity row inside the event transaction.

**Lifecycle:** Included in export as lesson ID/version, attempt lifecycle fields/timestamps and activity ID/required/status metadata. The full attempt history is exported through the SQLite async cursor. Attempt rows are removed on learner-data deletion.

### 2.3 `lesson_attempt_events` — schema v2

**Owner:** `src/data/lessonAttemptRepository.ts`.

| Column | SQLite definition | Meaning / validation |
|---|---|---|
| `attempt_id` | `TEXT NOT NULL` | Parent attempt identifier |
| `event_id` | `TEXT NOT NULL` | Stable event id; unique within its attempt |
| `event_type` | `TEXT NOT NULL` | Discriminant from the lesson-attempt event union |
| `occurred_at` | `TEXT NOT NULL` | Event timestamp |
| `payload_json` | `TEXT NOT NULL` | Allowlisted event payload, not free-form learner response text |

**Constraints:** `PRIMARY KEY (attempt_id, event_id)` is a composite key. Foreign key `attempt_id` references `lesson_attempts(attempt_id)` with `ON DELETE CASCADE`.

**Atomic write:** An accepted event, its event row, any qualifying streak activity row and the updated parent snapshot are committed through one SQLite transaction. Duplicate event delivery is idempotent at the repository/domain boundary.

**Lifecycle:** Not separately included in the version-1 JSON export; safe activity status is projected from the validated attempt snapshot. Explicitly deleted before parent attempts by the learner-data deletion transaction; FK cascade is an additional relational safeguard.

### 2.4 `local_reminder_settings` — schema v3

**Owner:** `src/data/localReminderRepository.ts`  
**Orchestration:** `src/application/localReminders.ts` and the local Expo notification scheduler.

| Column | SQLite definition | Meaning / validation |
|---|---|---|
| `reminder_id` | `INTEGER PRIMARY KEY NOT NULL CHECK (reminder_id = 1)` | Fixed local reminder singleton key |
| `enabled` | `INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0, 1))` | Off/on stored as 0/1 |
| `hour` | `INTEGER NOT NULL DEFAULT 19 CHECK (hour BETWEEN 0 AND 23)` | Local reminder hour |
| `minute` | `INTEGER NOT NULL DEFAULT 0 CHECK (minute BETWEEN 0 AND 59)` | Local reminder minute |
| `notification_id` | `TEXT` | OS-scheduler identifier; NULL when disabled, required when enabled |
| `updated_at` | `TEXT NOT NULL` | Last preference write timestamp |

A table CHECK enforces `(enabled = 0 AND notification_id IS NULL) OR (enabled = 1 AND notification_id IS NOT NULL)`. Application row validation additionally requires a non-empty bounded notification ID when enabled. If no row exists, the repository returns the domain default (disabled, 19:00, no notification ID).

**Cross-system note:** SQLite and the OS notification scheduler do not share an atomic commit. The application service uses compensating schedule restoration when disable persistence or subsequent learner-data deletion fails. This is recovery logic, not cross-system transactional atomicity.

**Lifecycle:** Export includes only enabled/hour/minute, never the OS notification ID. Row is removed on learner-data deletion.

### 2.5 `streak_activity_events` — schema v4

**Owner:** `src/data/streakRepository.ts`; qualifying lesson activity is recorded inside `src/data/lessonAttemptRepository.ts` attempt-event transactions.

| Column | SQLite definition | Meaning / validation |
|---|---|---|
| `event_id` | `TEXT PRIMARY KEY NOT NULL` | Event id; used for idempotent insert |
| `activity_date` | `TEXT NOT NULL` | Local calendar date in the recorded IANA timezone |
| `time_zone` | `TEXT NOT NULL` | IANA timezone identifier validated by domain logic |
| `activity_kind` | `TEXT NOT NULL CHECK (activity_kind IN ('lesson_activity', 'vocabulary_review', 'speaking_session'))` | Activity category |
| `source_id` | `TEXT NOT NULL` | Source attempt/session/review identifier |
| `occurred_at` | `TEXT NOT NULL` | Event timestamp |

The schema permits three activity categories. The currently observed writer in this branch is approved lesson activity emitted after a required activity completion from an approved lesson version. Do not assume the other enum values are already being written merely because the CHECK constraint permits them.

**Lifecycle:** Export aggregates activity by local day/timezone/category/count and does not expose raw event/source identifiers. Records are learner-owned and removed on deletion.

### 2.6 `streak_rest_days` — schema v4

**Owner:** `src/data/streakRepository.ts`, with policy logic in `src/domain/streaks.ts`.

| Column | SQLite definition | Meaning / validation |
|---|---|---|
| `local_date` | `TEXT PRIMARY KEY NOT NULL` | Protected local calendar date |
| `iso_week` | `TEXT NOT NULL UNIQUE` | ISO week; unique enforces at most one claim per ISO week |
| `time_zone` | `TEXT NOT NULL` | IANA timezone in which the date was calculated |
| `claimed_at` | `TEXT NOT NULL` | Strict ISO-8601 timestamp with explicit timezone |

The repository also checks that ISO week agrees with the local date, no completed activity exists on the claimed date, and the weekly allowance has not already been used. The shared domain timestamp validator checks calendar validity, time fields and timezone offset bounds before claim or persisted-row acceptance.

**Lifecycle:** Included in export as date/week/timezone/claim timestamp. Removed on learner-data deletion.

### 2.7 `local_appearance_settings` — schema v5

**Owner:** `src/data/appearanceSettingsRepository.ts` and `src/application/appearanceSettings.ts`.

| Column | SQLite definition | Meaning / validation |
|---|---|---|
| `setting_id` | `INTEGER PRIMARY KEY NOT NULL CHECK (setting_id = 1)` | Fixed app preference singleton key |
| `color_scheme` | `TEXT NOT NULL CHECK (color_scheme IN ('system', 'light', 'dark'))` | Supported app appearance preference |
| `updated_at` | `TEXT NOT NULL` | Last preference write timestamp |

A missing row resolves to `system`. Invalid caller values are rejected before DB access with a typed validation error. Malformed persisted projections are surfaced as typed `DATABASE_CORRUPT`; the repository does not rewrite them.

**Ownership boundary:** This is an application-level preference, not learner progress, activity or assessment data. It is deliberately not included in the learner export and is preserved by learner-data deletion. App-data clearing or reinstall is outside the learner-data deletion operation and removes local app preferences through platform storage lifecycle.

### 2.8 `local_learner_session` — schema v6

**Owner:** `src/data/localLearnerSessionRepository.ts` and `src/application/localLearnerSession.ts`.

| Column | SQLite definition | Meaning / validation |
|---|---|---|
| `session_id` | `INTEGER PRIMARY KEY NOT NULL CHECK (session_id = 1)` | Fixed device-local session singleton key |
| `is_active` | `INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))` | Local navigation state: active (1) or signed out (0) |
| `updated_at` | `TEXT NOT NULL` | Last local session-state update timestamp |

**Observed behavior:** A missing row is interpreted as active for backwards compatibility with installations upgraded from schema v5. Sign-out upserts `is_active = 0`; resume verifies that the learner profile row exists before upserting `is_active = 1`. Invalid persisted state is surfaced as typed `DATABASE_CORRUPT` and is not silently repaired.

**Security boundary:** This marker is not an authenticated identity, password, credential, encryption mechanism or shared-device isolation boundary. It only controls the app's normal navigation. A person with access to the unlocked device can resume the saved profile. Sign-out does not delete the learner profile, preferences, reminders or learning history.

**Lifecycle:** The session marker is application navigation metadata. It is excluded from learner export and is intentionally preserved by learner-data deletion; permanent profile/progress deletion remains a separate operation.

## 3. Named indexes and relational constraints

| Name | Definition | Purpose |
|---|---|---|
| `idx_lesson_attempts_resume` | `lesson_attempts(status, last_event_at DESC)` | Supports recent resumable/interrupted-attempt lookup |
| `idx_streak_activity_events_date` | `streak_activity_events(activity_date DESC)` | Supports date-oriented streak history reads |

Additional relational constraints:
- `learner_profile.learner_id`, `local_reminder_settings.reminder_id`, `local_appearance_settings.setting_id` and `local_learner_session.session_id` each enforce the single row key value 1.
- `lesson_attempt_events` uses a composite primary key and a cascading foreign key to the parent lesson attempt.
- `streak_rest_days.iso_week` is UNIQUE in addition to the `local_date` primary key.
- SQLite foreign key enforcement is explicitly enabled on every initialized connection.
- Other enum, cross-column and nested JSON rules are additionally enforced by application/domain validators. A SQLite TEXT column alone does not imply that every domain enum is enforced by a DDL CHECK.

## 4. Ownership and lifecycle matrix

| Data category | Authoritative repository/service | Learner export | Learner-data deletion | Notes |
|---|---|---|---|---|
| Profile preferences/status | `learnerProfileRepository` | Included | Deleted | One local profile; can be rebuilt through onboarding |
| Lesson attempts/snapshots | `lessonAttemptRepository` | Safe lifecycle projection included | Deleted | Complete export streams full history; array views are explicitly bounded |
| Attempt event receipts/payload metadata | `lessonAttemptRepository` | Not independently exported | Deleted | Export deliberately omits event identifiers/raw payload rows |
| Reminder preference | `localReminderRepository` + scheduler application service | Enabled/hour/minute only | Row deleted; OS schedule cancelled/reconciled first | Notification ID excluded from export |
| Practice activity | `streakRepository` | Aggregated by date/timezone/kind/count | Deleted | Current writer records qualifying approved lesson activity |
| Protected weekly rest day | `streakRepository` | Date/week/timezone/claimedAt | Deleted | One unique ISO week per record |
| Appearance preference | `appearanceSettingsRepository` | Excluded | Preserved | App-level setting, not learner-owned data |
| Device-local session marker | `localLearnerSessionRepository` | Excluded | Preserved | App navigation state only; not an account or credential |

### 4.1 Current learner-data deletion order

Observed SQL transaction in `src/data/localLearnerDataRepository.ts`:

1. `DELETE FROM lesson_attempt_events`
2. `DELETE FROM lesson_attempts`
3. `DELETE FROM streak_activity_events`
4. `DELETE FROM streak_rest_days`
5. `DELETE FROM local_reminder_settings`
6. `DELETE FROM learner_profile`

The entire SQL sequence runs in one `withTransactionAsync` transaction. An intermediate delete failure rolls back the DB deletion. Appearance preferences are deliberately omitted. The application layer first reconciles the external OS reminder side effect and attempts to restore the prior enabled reminder if deletion fails. It does not claim that SQLite and the OS scheduler can commit atomically.

## 5. Migration sequence and compatibility behaviour

| Version | Additive objects | Transactional block |
|---:|---|---|
| 1 | `learner_profile` | Yes |
| 2 | `lesson_attempts`, `lesson_attempt_events`, `idx_lesson_attempts_resume` | Yes |
| 3 | `local_reminder_settings` | Yes |
| 4 | `streak_activity_events`, `idx_streak_activity_events_date`, `streak_rest_days` | Yes |
| 5 | `local_appearance_settings` | Yes |
| 6 | `local_learner_session` | Yes |

**Observed migration implementation:**
- Versioned migration conditions are contiguous from 1 to 5. The current code applies each missing block sequentially.
- Each version block creates its objects with `IF NOT EXISTS`, runs inside `withTransactionAsync`, and sets its own `PRAGMA user_version = n` before leaving that transaction.
- A database with no user version is treated as version 0 and receives all migrations.
- Invalid/negative schema versions are rejected.
- A database version greater than `CURRENT_SCHEMA_VERSION = 6` is rejected as unsupported. The app does not attempt an automatic downgrade.
- The migration test uses in-memory SQLite to exercise fresh creation, upgrades from every prior version v0–v6, preservation of the seeded rows, table/index parity, FK/check enforcement, idempotence, transactional rollback and future-version rejection.
- General database initialization lifecycle tests additionally inject PRAGMA/version/migration failures, verify acquired handle cleanup and original-error preservation, and verify retry/close/reopen behaviour.

**Compatibility rule evidenced by current code:** Existing schema upgrades are additive v1→v6. Current migration SQL does not contain a destructive table rebuild, row rewrite or DROP operation. That is a description of the existing migration set, not a promise that all future schema changes must forever be additive.

## 6. Verification sources

- `src/data/database.ts` — authoritative DDL, named indexes, schema version and initialization/migration implementation.
- `src/data/learnerProfileRepository.ts`, `src/data/learnerProfileValidator.ts`, `src/data/lessonAttemptRepository.ts`, `src/data/localReminderRepository.ts`, `src/data/streakRepository.ts`, `src/data/appearanceSettingsRepository.ts`, `src/data/localLearnerDataRepository.ts`, `src/data/localLearnerSessionRepository.ts` — repository ownership and current access/lifecycle paths.
- `scripts/test-database-migrations.mjs` — schema/migration acceptance.
- `scripts/test-database-lifecycle.mjs` — initialization failure, cleanup, cache retry and close/reopen acceptance.
- `scripts/test-local-learner-data.mjs` — export allowlist and transactional deletion acceptance.
- The current export is one complete JSON share action with a 2,000,000-character budget. The implementation consumes the full attempt cursor and fails without returning partial JSON if the limit is exceeded or cursor iteration fails. It does not silently omit records. No partial JSON is ever returned.
- `Docs/DECISIONS/ADR-004-local-learner-data-export-and-deletion.md` — accepted current MVP data export/deletion scope.
- `Docs/DECISIONS/ADR-007-device-local-appearance-preference.md` — accepted current MVP separation of appearance preference from learner progress.

## 7. Explicit open decisions — not implied by this dictionary

The following are not established by the current SQLite DDL alone and should not be treated as approved policy by this document:

- Legal or product retention periods for local learner history.
- Automatic history pruning, archival, backup or restore behaviour.
- Database-at-rest encryption, SQLCipher adoption, key storage or key rotation.
- A future multi-learner/account schema or migration from singleton keys.
- A future cloud sync, remote learner database, telemetry or audio/transcript retention scheme.
- Future content-pack/model-pack metadata stored in SQLite rather than the separate managed pack store.
- Forward-compatibility policy beyond the currently implemented safe rejection of a newer schema version.

Any such change requires the applicable product, security/privacy, legal and engineering decision record before implementation.
