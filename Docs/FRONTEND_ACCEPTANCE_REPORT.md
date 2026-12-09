# SpeakBuddy — Frontend Acceptance Report

**Date:** 9 December 2026  
**Repository:** `buddyforstudydev-art/SpeakBuddy-`  
**Branch:** `feat/android-frontend-foundation`  
**Verified source:** `74501a4ce7981d2ed0981586764b9dd541a2d2db`  
**Status:** **Frontend automated CI acceptance passed — 10/10 workstreams.**  
**Physical-device release acceptance:** Open.

## 1. Acceptance summary

The learner-facing frontend programme is complete for automated source, browser and Android debug-build acceptance. Existing five-tab navigation and the Android-first, offline-first architecture are preserved. The agreed Language Worlds direction is reflected in Learn through World 01 — Everyday English and its first integrated mission.

A successful debug APK and responsive-browser test run do not certify a production release, physical-device compatibility, approved curriculum, speech-model quality or production learning outcomes.

## 2. Delivered frontend scope

- Learn presents **World 01 — Everyday English**, its learner-facing outcome, four connected learning areas and mission path.
- **Meet someone new** connects vocabulary, grammar in context, useful phrases and a communicative speaking objective inside one lesson experience.
- Later missions are labelled planned/not authored. The first mission remains a design/content preview, not an approved curriculum or scored assessment.
- The Learn-to-lesson navigation and return path are exercised by browser E2E tests.
- Existing Learn, Practice, Words, Progress, Profile, Settings, Privacy, Pack Manager and other learner routes remain in the established navigation and design-system boundaries.
- No persistence schema, remote learner API, native runtime or backend behavior was introduced by this frontend slice.

## 3. Verification evidence

| Check | Result | Evidence |
|---|---|---|
| Android foundation | **80/80 steps passed** | [Workflow 48240235577](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235577) |
| Browser UI, route, accessibility and responsive checks | **12/12 steps passed** | [Workflow 48240235576](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235576) |
| Backend regression acceptance | **11/11 steps passed** | [Workflow 48240235603](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235603) |

### Browser acceptance

The browser suite exports the Expo web app and executes learner journeys, responsive route/viewport checks, runtime/overflow checks and axe WCAG 2.2 A/AA checks. The existing matrix covers 30 learner routes at 360×800, 390×844, 768×1024 and 1280×900. The added journey opens Language Worlds from Learn, checks the world and four learning areas, opens the first mission, checks vocabulary/grammar/phrases/speaking, verifies accessibility and overflow, and returns to Learn.

Screenshot artifact: [speakbuddy-web-ui-smoke — artifact 16252869979](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235576/artifacts/16252869979).

Named screenshots:
- `language-world-everyday-english-390x844.png`
- `language-world-mission-meet-someone-new-390x844.png`

### Android acceptance

Workflow 48240235577 completed all 80 steps, including dependency/configuration checks, TypeScript, ESLint, learner/domain regression suites, Android/web bundle exports, Expo native generation, speech-module autolinking, Gradle APK assembly and artifact upload.

Debug APK artifact: [speakbuddy-android-debug — artifact 16254741331](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48240235577/artifacts/16254741331).

- APK file: `app-debug.apk`
- Extracted size: 186,148,579 bytes
- SHA-256: `85cb9cdd6b7f8824d34a248133c936ff90121523977032d3309a893a7e88467c`

This is a CI debug build, not a signed Play Store/release build.

## 4. Remaining physical-device acceptance

These checks are not inferred from CI or browser tests. Execute them on representative Android devices and record model/OS/build and observed results:

- Install, cold launch, force-stop and relaunch.
- TalkBack navigation, accessible names and focus order.
- 200% Android font/display scaling and long-content behavior.
- Native keyboard, system Back and modal/sheet lifecycle.
- Notification permission/settings round-trip and actual local notification delivery.
- SQLite process-death/restart persistence and recovery.
- Microphone permission, capture cancellation, background stop and privacy inspection.
- Representative lower/mid-tier device behavior.

See `ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md` and `ANDROID_STUDIO_DEFERRED_WORK.md`.

## 5. Production capability boundary

The frontend is ready for integration, but the app is **not yet a production-grade learning service**. Current demo/sample paths remain distinguishable from production sources. The following are not enabled by this frontend closeout:

- Reviewed Everyday English curriculum/content pack or production Core-3000 word/sense corpus.
- Approved grammar and phrase content linked to reviewed curriculum.
- Production diagnostic assessment, CEFR placement or calibrated scoring.
- Production adaptive plans and durable vocabulary/grammar review integration.
- Production VAD/STT, tutor LLM, TTS, pronunciation feedback or voice-session runtime.
- Real static manifest/pack distribution and verified installation.

These require backend/content/native workstreams and the approvals documented in the repository. The debug APK only proves the app can be built by CI.

## 6. Backend handoff

The approved MVP backend is predominantly device-local: application/domain services, SQLite repositories, installed versioned content packs and typed Android-native adapters. Remote infrastructure is limited to static manifest and pack delivery. A learner REST API, cloud learner database, mandatory cloud auth/sync, server-side AI or audio/transcript upload is not part of the current MVP contract.

The first backend workstream is **BE-02 — canonical content contract and editorial lifecycle**. Product-owner directions DEC-01–DEC-10 are recorded, but Task 10 remains blocked pending curriculum/English editorial sign-off. Hindi review applies where localized content is included; assessment/teacher calibration, asset-specific rights/licensing and engineering/security implementation review remain separate gates.

After those gates, follow the documented order: BE-03 content/pack pipeline → BE-04 local repositories and UI integration → BE-05 diagnostic → BE-06 explainable planning/adaptation → BE-07 Core-3000/review → BE-08 on-device speech/AI → BE-09 pack delivery.

See `FRONTEND_BACKEND_INTEGRATION_HANDOFF.md` and `BACKEND_IMPLEMENTATION_PLAN.md`.
