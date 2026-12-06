# SpeakBuddy — Local repository and data-contract audit

**Date:** 6 December 2026  
**Branch:** `feat/android-frontend-foundation`  
**Audit task:** Task 03 in `Docs/tasks/50-task-backend-completion-tracker.md`  
**Scope:** All local SQLite repository modules currently used by learner-facing application flows.  
**Status:** Audit complete; remediation findings remain open and are assigned to subsequent tasks.

## 1. Contract authority and limitations

The repository's `Docs/API_AND_DATA_CONTRACTS.md` is explicitly marked **[PROPOSED]** and states that no learner REST API is defined for the MVP. `Docs/ENGINEERING_MODULES.md` is also marked **[PROPOSED]** and warns that its module map is not itself an implementation audit. The parent technical architecture says proposals do not become product requirements without approval.

Accordingly, this audit compares current source against the written local-first constraints and documented data shapes. It does **not** certify that the proposed contracts have received product, curriculum, privacy or legal approval.

Verified architecture constraints:
- SQLite is the source of truth for learner-owned local state.
- No conventional learner REST/GraphQL API, cloud learner database, cloud authentication, audio upload or learner sync protocol is approved for the current MVP.
- UI/application layers must not issue SQL directly; domain rules remain independent of SQLite and React Native.
- Raw audio and full transcripts must not be stored in the default learner data contracts.
- Content-pack storage and learner database migrations are separate concerns.

## 2. Repository inventory

| Repository | Persisted data | Boundary and current controls | Audit result |
|---|---|---|---|
| `src/data/learnerProfileRepository.ts` | `learner_profile` (schema v1) | Injected SQLite connection; profile reads pass through `parsePersistedLearnerProfileRow`; profile editing validates controlled options; onboarding completion is transactional | **Remediation required** — draft-save and onboarding-completion write paths do not apply the same strict runtime allowlists as profile editing |
| `src/data/lessonAttemptRepository.ts` | `lesson_attempts`, `lesson_attempt_events` (schema v2) | Pure lifecycle reducer; exact persisted snapshot validation; event/snapshot/streak write in one transaction; safe allowlisted definition/event serialization; no answer text, transcript, audio URI or score persisted | **Mostly aligned** — unbounded history methods require explicit usage/scale controls |
| `src/data/streakRepository.ts` | `streak_activity_events`, `streak_rest_days` (schema v4) | Exact row-key/type checks; date, ISO-week and timezone validation; transactional weekly recovery; only completed required activity from approved lesson versions is counted | **Mostly aligned** — full-history reads are unbounded; claim timestamp validation is less strict than the domain's ISO timestamp contract |
| `src/data/localReminderRepository.ts` | `local_reminder_settings` (schema v3) | Exact persisted row validation; safe `DATABASE_CORRUPT` error; default-off read without insert; validated upsert; scheduler orchestration compensates failed persistence | **Aligned** with current local reminder contract |
| `src/data/appearanceSettingsRepository.ts` | `local_appearance_settings` (schema v5) | Restricts values to `system`, `light`, `dark`; defaults to system; stores preference separately from learner progress | **Remediation required** — corrupt persisted preference and invalid save input throw generic `Error`, not the shared typed error envelope |
| `src/data/localLearnerDataRepository.ts` | Deletes learner-owned profile, attempts/events, streak and reminder rows | All six table deletions run in one SQLite transaction; app appearance preference is deliberately preserved | **Aligned**, with a cross-system notification/database failure edge to verify in transaction/recovery work |

Supporting persistence infrastructure:
- `src/data/database.ts` owns SQLite initialization, WAL/foreign-key setup and schema migrations; it is not a domain repository.
- `src/data/learnerProfileValidator.ts` validates persisted learner-profile rows.
- `src/domain/lessonAttemptSnapshotValidator.ts` validates persisted lesson-attempt snapshots.
- `src/domain/applicationError.ts` defines the shared safe error envelope.

No production learner content-pack repository is treated as complete by this audit. BE-04 remains gated on an approved content schema, reviewed corpus and validated installed pack.

## 3. Findings and required remediation

### R-01 — Inconsistent learner-profile write validation

**Severity:** High  
**File:** `src/data/learnerProfileRepository.ts`

- `updateLearnerPreferences` validates goal, deadline, daily minutes, speaking comfort, goal detail and native-language choices before opening SQLite.
- `saveOnboardingDraft` currently writes without runtime validation.
- `completeOnboarding` checks only the truthiness-based `isOnboardingDraftComplete`; it does not apply the same allowlists and length limits as profile editing.
- The SQLite schema constrains daily minutes but does not constrain all text enums. A malformed runtime value could therefore be written and later rejected by the persisted-row validator as `DATABASE_CORRUPT`.

**Required action:** Reuse one runtime draft validator across partial draft save, completion and preference update. Validate before opening the database. Partial drafts must remain valid when fields are intentionally null.

**Resolution:** Task 04 TESTED on 7 December 2026. Source commit `99fca3b521a8620b8d2f9da194d63ab2370c71ff` adds the shared strict runtime draft validator and applies it before all three learner-profile writes. Invalid input is rejected before opening SQLite. Focused workflow [47687460842](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687460842) passed the persisted-profile boundary and repository regression tests.

### R-02 — Appearance repository bypasses the shared safe error contract

**Severity:** Medium  
**File:** `src/data/appearanceSettingsRepository.ts`

- Unknown persisted `color_scheme` values are detected, but surfaced as generic `Error`.
- Invalid runtime save values also produce generic `Error`.
- The existing appearance test verifies the three supported choices and persistence, but does not assert a typed corruption error for malformed persisted data.

**Required action:** Map malformed persisted state to `DATABASE_CORRUPT` with a settings-safe message key; map invalid caller input to the shared validation error contract. Add tests for both paths without modifying the stored row.

**Resolution:** Task 04 TESTED on 7 December 2026. Appearance invalid inputs now map to typed `VALIDATION_FAILED`; malformed persisted rows map to `DATABASE_CORRUPT` with a settings-safe key and are not rewritten. Focused workflow [47687460842](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47687460842) passed the appearance persistence/corruption suite.

### R-03 — Unbounded history reads

**Severity:** Medium  
**Files:** `src/data/lessonAttemptRepository.ts`, `src/data/streakRepository.ts`

- Lesson attempts expose `listAllAttempts` without a limit; this is consumed by local export.
- `listResumableAttempts` also has no explicit bound.
- Streak repository loads every activity and rest-day row for each snapshot/export.
- Lesson attempts additionally provide `listRecentAttempts` with a validated 1–50 limit, but the all-history export path bypasses it.
- The export service checks the 2,000,000-character limit after loading and serializing the full history; this limits share output, not peak query/serialization memory.

**Required action:** Define explicit pagination or bounded-query contracts for UI history and export. Preserve an intentional full export only if it is streamed or otherwise bounded safely; do not silently truncate learner data.

**Resolution:** Task 07 TESTED on 7 December 2026. lessonAttemptRepository now fails closed above 100 resumable / 5,000 materialized history rows and exposes iterateAllAttempts() over Expo SQLite getEachAsync(). Export consumes the complete cursor row-by-row into a 2,000,000-character-bounded output buffer; overflow or cursor failure returns no partial JSON. Streak activity/rest-day reads use explicit 20,000/5,200 caps and typed overflow errors. UI history does not silently truncate. Workflow [47690362388](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47690362388) passed streaming, limit and export regressions.

### R-04 — Streak claim timestamp validation is permissive

**Severity:** Low  
**File:** `src/data/streakRepository.ts`

- Local date, ISO week and timezone are validated.
- `claimedAt` currently uses `Date.parse` only, which accepts a broader set of date strings than the strict ISO-8601-with-timezone convention used by the lesson lifecycle domain.

**Required action:** Reuse a strict ISO timestamp validator and add invalid/ambiguous timestamp fixtures. Keep event time and local-date/timezone semantics unchanged.

**Resolution:** Task 07 TESTED on 7 December 2026. src/domain/streaks.ts exports isValidIsoTimestamp(), which requires an explicit timezone and validates calendar date, time fields and offsets; both streakRepository.claimRestDay() and persisted claimed_at parsing use it. Invalid caller values produce typed VALIDATION_FAILED; malformed persisted timestamps produce DATABASE_CORRUPT. Regression fixtures cover leap dates, impossible month days, invalid time fields, missing timezone and offsets beyond ±14:00. Workflow [47690362388](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47690362388) passed.

### R-05 — Notification cancellation and database deletion are separate side effects

**Severity:** Medium  
**Files:** `src/application/localLearnerData.ts`, `src/data/localLearnerDataRepository.ts`

- The application service cancels the OS reminder before deleting learner rows; if cancellation fails, it correctly does not delete local records.
- If the subsequent database transaction fails, the OS notification may already be cancelled while the reminder row still describes the previous enabled state.
- The repository's six SQL deletes are transactional; an OS notification operation cannot participate in that SQLite transaction.
- Appearance preference is intentionally excluded from learner deletion and remains a device/app preference.

**Required action:** Add a reconciliation/recovery test and make the post-failure state explicit. Do not claim cross-system atomicity.

**Resolution:** Task 05 TESTED on 7 December 2026. `src/application/localReminders.ts` now checks whether a schedule survived cancellation failure and restores/persists a replacement schedule when a later reminder save fails. `src/application/localLearnerData.ts` restores a previously enabled reminder if disable or the learner-data deletion transaction fails; restoration failure becomes a typed `DATABASE_WRITE_FAILED` recovery error. Tests inject failures at reminder cancellation/persistence and data deletion. Real in-memory SQLite tests prove learner-data multi-table deletion and rest-day claims roll back. Focused workflow [47688294698](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47688294698) passed all 22 steps. Cross-system notification/SQLite atomicity is not claimed.

### R-06 — Database handle cleanup on initialization failure needs explicit coverage

**Severity:** Medium  
**File:** `src/data/database.ts`

- The database promise is reset after initialization rejects, allowing a later retry.
- Invalid and newer schema-version branches explicitly close the opened handle.
- The initialization path does not visibly centralize handle cleanup for failures during PRAGMA setup or a migration transaction.

**Required action:** Verify close-on-failure for every initialization stage and retry behavior after failure; preserve the original error and do not mask it with a close error.

**Resolution:** Task 06 TESTED on 7 December 2026. `src/data/database.ts` now uses centralized failure cleanup for every initialization stage after acquiring a handle, preserves the original initialization error if close also fails, and clears only the failed initializer's own cached promise. Added explicit cached close/reopen operations for the learner DB and isolated development QA DB; concurrent opens wait while a close is active. `scripts/test-database-lifecycle.mjs` injects PRAGMA, version-read and migration failures, close failures, retry, concurrent callers, in-flight close, and isolated DB lifecycle. Focused workflow [47688840500](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47688840500) passed all 23 steps. R-06 resolved.

## 4. Existing automated coverage inspected

The Android workflow for source commit `736a029c06fdc7d48fef2ec19dabded96b1202da`, run [47676326590](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47676326590), completed successfully. The repository test steps relevant to this audit all passed:
- Local daily reminder settings and scheduling regression tests
- Local practice streak and rest-day recovery regression tests
- Local learner data export and deletion regression tests
- Atomic learner-profile onboarding transaction tests
- Learner preference editing transaction and validation tests
- Persisted learner-profile validation tests
- Durable lesson-attempt repository regression tests
- SQLite migration tests
- Appearance preference persistence and UI contract tests
- TypeScript and ESLint

The successful tests establish the tested behaviors they cover. They do not close R-01 through R-06: the audit identified cases that the current tests do not fully exercise. No new tests were executed during this documentation-only audit commit.

## 5. Acceptance conclusion

Task 03 is complete as an inventory and source-to-contract audit. It is **not** a declaration that every repository is defect-free or that proposed contracts are approved. Findings R-01 through R-06 are explicitly assigned to later tasks and remain open until remediated and verified.

## 6. Next work

Proceed to Task 04: unify strict runtime validation for learner-profile writes and typed safe errors for persisted appearance settings, then add corruption/input-boundary regression tests. Keep the existing local-first architecture and do not add remote learner services.
