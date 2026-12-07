# SpeakBuddy — learner-route application-service integration audit

**Date:** 7 December 2026  
**Branch:** `feat/android-frontend-foundation`  
**Task:** Task 42 — integrate production local services into learner routes without direct SQL/native access  
**Status:** TESTED — CI acceptance passed 7 December 2026

## 1. Scope and method

Audited learner-facing TypeScript/TSX files under `app/`, including the root navigator, onboarding, diagnostic, learner tabs, profile/settings, reminders, privacy controls, progress, lesson, vocabulary, practice and pack routes. Developer QA routes are treated separately from learner-facing UI.

The route contract is: learner UI calls typed application use cases; it does not import data repositories, SQLite drivers or device-service SDKs directly. Pure domain functions may be used for presentation/formatting. Application/data layers own persistence and platform adapters. This audit does not convert preview/demo capabilities into production content or inference services.

## 2. Persisted local-service route map

| Route / screen group | Application service used | Current integration and boundary |
|---|---|---|
| Root navigation and learner-access gate | `learnerProfile`, `localNotificationNavigation` | Learner access is checked through the profile application facade with loading/error handling. Notification-tap subscriptions and cold-start response handling now use an application use case; Expo Notifications remains inside the data adapter. |
| Onboarding and diagnostic | `learnerProfile` | Draft save, completion and diagnostic deferral use application functions; repository validation and SQLite writes stay below the route layer. |
| Me/profile and profile editing | `learnerProfile` | Profile display uses the application presentation mapper; profile edits use typed application write functions. |
| Daily reminders | `localReminders` | Snapshot, permission-aware enable/disable, time update, scheduling reconciliation and opening system notification settings go through the application service. |
| Settings and privacy controls | `localLearnerData`, `learnerProfile`, appearance preference provider | Export and destructive deletion use application functions; appearance selection goes through its provider/repository boundary. |
| Progress | `streaks`, `lessonAttempt`, `progressPreview` | Streak snapshot and protected rest-day claim use local application services. Lesson history and progress overview include preview/sample data and are not represented as production mastery evidence. |
| Packs | `packAvailability` | Route displays current availability. This is not a downloader or proof that approved production packs are installed. |

## 3. Preview and gated route map

| Route / screen group | Current source | Explicit limitation |
|---|---|---|
| Learn, Path, Plan and lesson detail/summary | `learningPreview` | Fixed/sample learning content; no approved production curriculum pack is connected. |
| Lesson player | `lessonAttempt` preview use cases | Persists a local sample attempt and safe checkpoints; it is not a production curriculum/activity adapter and does not assign mastery or CEFR. |
| Vocabulary and review | `vocabularyPreview` | Sample catalogue/review set; the tested domain scheduler is not yet backed by an approved Core-3000 corpus or durable production review history. |
| Free Talk, Role-play and Grammar | `practicePreview` | Scripted sample scenarios/questions; no production AI tutor or speech assessment. |
| Listening and Pronunciation | Static feature/unavailable states | No production audio corpus, STT, pronunciation scoring or inference runtime is connected. |
| Debate and Group Discussion | `PhaseTwoPracticePreview` | Scripted Phase 2 preview only; not live AI, speech or group sessions. |

These routes must retain accurate preview, sample or unavailable labels until their respective content, curriculum, speech, assessment and AI gates are approved and implemented.

## 4. Native/data boundary corrections

Two learner-route native-service calls were moved behind application services:

1. `app/_layout.tsx` previously imported `expo-notifications` to subscribe to notification taps and inspect/clear the cold-start response. `src/data/localNotificationScheduler.ts` now exposes a typed notification-interaction adapter, and `src/application/localNotificationNavigation.ts` owns the allowlisted Learn navigation use case. The application use case deduplicates the same response delivered by both the live listener and cold-start lookup, ignores unknown destinations, clears consumed cold-start responses and removes the listener on unmount.
2. `app/reminders.tsx` previously called `Linking.openSettings()` directly. `openLocalReminderSettings()` now delegates to the device scheduler and returns an explicit `opened` or `unsupported` result.

The developer storage QA route is intentionally exempt from learner-route restrictions: `app/dev/native-storage-check.tsx` is development-only and uses an isolated QA database. The speech capture proof of concept is likewise a developer QA route, not a learner-facing production service.

## 5. Failure, loading and offline behavior

- Root route access uses an async resource with loading, retryable error and terminal local-corruption states. It does not reset learner data after a read failure.
- Profile and learner-summary routes use application reads and shared loading/error/retry UI.
- Reminder screens distinguish loading, read/update failure, permission denial, unsupported platform, saved-but-unscheduled state and cleanup warnings.
- Settings export/deletion use typed application results/errors and explicit destructive confirmation.
- Streak and learner history paths use bounded repository reads and typed errors; preview history is not silently promoted into production skill evidence.
- Device-local services remain on-device; no server learner API, cloud sync, push token or audio/transcript upload is introduced.

## 6. Automated acceptance added

- `scripts/test-learner-route-application-boundary.mjs` scans learner routes recursively, excluding only the dedicated developer QA routes, and rejects direct data repository, SQLite, Expo Notifications and app-settings access. It also verifies required persisted-feature application use cases remain wired to their screens.
- `scripts/test-local-notification-navigation.mjs` verifies allowlisted live notification routing, cold-start handling, duplicate delivery suppression, cleanup after unmount and safe handling of lookup failures.
- `scripts/test-local-reminders.mjs` additionally verifies system-settings access is delegated through the reminder application service.
- The consolidated backend regression runner includes both new suites. All test suites remain deterministic and local-only.

## 7. Acceptance conclusion

The already implemented learner-owned local services are integrated through application facades in learner routes. The two remaining production-route direct native service calls identified in the audit have been moved behind application services. The only data/native route exceptions are isolated developer QA screens. This does not certify production learning content, assessment, speech/AI, actual pack delivery or physical Android-device behavior.

## 8. Final automated acceptance evidence

- Backend regression workflow [47762589064](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47762589064) completed SUCCESS. Expo Doctor, TypeScript and ESLint passed, and the consolidated backend regression runner reported **40/40 suites passed**.
- Dedicated local-data boundary workflow [47762589055](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47762589055) completed SUCCESS.
- The acceptance evidence is source/CI level. It does not replace physical Android-device testing or approve production content, speech, assessment, model or pack assets.
