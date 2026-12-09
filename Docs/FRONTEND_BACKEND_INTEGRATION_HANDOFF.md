# SpeakBuddy — Frontend to Backend Integration Handoff

**Status:** Engineering handoff; it does not approve unresolved curriculum, content-schema, model, licensing or device decisions.  
**Branch:** `feat/android-frontend-foundation`  
**Product direction:** Language Worlds — vocabulary, grammar, phrases and speaking are taught together through contextual missions.  
**Architecture authority:** `API_AND_DATA_CONTRACTS.md`, `BACKEND_IMPLEMENTATION_PLAN.md`, `ENGINEERING_MODULES.md`, the parent Product & Engineering Documentation Pack and the accepted offline-first architecture.

## 1. The backend boundary

For the MVP, “backend” means the device-local application and domain services, SQLite repositories, the private content/model pack store and typed Android-native adapters.

The approved boundary is:

```text
React Native / Expo screens
        ↓
Application use cases and typed result states
        ↓
Domain rules, validators, evidence and scheduling policies
        ↓
Repository interfaces
        ├── SQLite learner data
        ├── Installed versioned content packs
        ├── Private model/audio runtime assets
        └── Android native adapters
                 ├── microphone / audio lifecycle
                 ├── VAD / STT / tutor / TTS
                 ├── pack transfer / verification / install
                 └── local notifications
        ↓
HTTPS static manifest and pack delivery only
```

Do not add a learner REST/GraphQL API, cloud learner database, mandatory login, remote sync, server-side AI, audio upload or transcript storage as an incidental implementation choice. The existing API/data-contract specification explicitly excludes those from MVP. Revisit them only through a separate product and architecture decision.

## 2. Frontend-to-service integration map

| Frontend area | Required production source/use case | Required durable behavior | Existing boundary / gap |
|---|---|---|---|
| Welcome, privacy and onboarding | Learner-profile application service and local repository | Transactional profile creation, validation and safe resume | Local profile/onboarding transactions already exist; continue using them. |
| Diagnostic and placement | Assessment definition repository, speech adapter and evidence evaluator | Persist attempt checkpoints; return an estimated level only when evidence and confidence rules permit | Current diagnostic is a briefing/deferral preview; no production speech placement or calibrated rubric is connected. |
| Learn / Today | Learning-plan and recommendation use cases | Load next available mission, daily target and valid resumable attempt from local state | Today and the recommendation remain demo-backed. |
| Language Worlds | Versioned world/mission/lesson content repository | Resolve installed approved content by stable ID and revision; show unavailable/locked states when pack content is missing | Everyday English is currently an illustrative A1-targeted UI slice, not an approved curriculum pack. |
| Lesson details and player | Lesson/activity content repository plus lesson-attempt application service | Validate content version, checkpoint each completed activity, recover interrupted work, separate completion from mastery | Attempt lifecycle and local checkpoint infrastructure exist; lesson content is still sample data. |
| Vocabulary | Core-3000 word/sense/phrase repository | Load meanings, examples, forms, usage, provenance and content revision from approved packs | Current word catalogue is a small sample, not the production 3,000-word corpus. |
| Grammar in Use | Grammar-pattern repository linked to mission and lesson IDs | Show grammar in the context of vocabulary, examples and communicative tasks; capture evidence only from approved activities | Current grammar route is a short deterministic preview; production curriculum is not connected. |
| Vocabulary review | Review-queue use case and local review repository | Persist recall outcomes and due dates; recover the queue after process death; support policy/version migrations | A scheduling policy exists; current review interactions are temporary previews and do not save mastery or review state. |
| Free Talk / Role-play | Speech-recognition, tutor and speech-synthesis interfaces | Local session lifecycle, turn checkpoints, confidence-aware correction, safe fallback and audio-buffer cleanup | Typed boundary examples and a development PCM proof exist; no production VAD/STT/LLM/TTS pipeline is integrated. |
| Progress and weekly review | Evidence projection and local history repositories | Derive only from approved attempts and valid review evidence; explain unavailable measures | Local progress/evidence projection infrastructure exists; many product measures remain unmeasured until production services are connected. |
| Pack Manager | Manifest client, transfer scheduler, verifier and atomic installer | Explicit download, resume, hash verification, compatibility checks, safe install/delete and interruption recovery | Availability and flow previews exist; production manifest/download/install are not connected. |
| Profile, Settings, reminders and privacy | Existing local repositories and Android platform adapters | Persist local settings, handle permission and scheduling failures, preserve export/delete safeguards | Frontend and local foundations exist; Android device acceptance remains separate. |

## 2.1 First integrated Words + Grammar in Use route slice

**Status:** [IMPLEMENTED — NOT VERIFIED] on this branch checkpoint; preview content only.

The connected route set under `app/language/**` includes world directory/detail, mission hub, mission vocabulary, contextual Grammar in Use, useful phrase chunks, guided sentence practice, a speaking brief and active vocabulary recall. The Learn world card now opens the mission rather than bypassing it to the lesson route. Words and Practice entry points link into the same mission; mission target words appear in a separate contextual Words-tab section and resolve through the mission word-detail use case. The legacy sample dictionary and review preview remain isolated.

The application use cases are in `src/application/languageLearning.ts`; deterministic stage progression and grammar-answer normalization live in `src/domain/languageLearningEngine.ts`; the current preview data adapter is `src/data/languageWorldPreviewRepository.ts`. The first fixture links `name/from/study/enjoy` to four sentence patterns, natural phrase chunks and one speaking outcome.

This implementation demonstrates the integrated learning method and its navigation/service boundary. It does not implement the canonical content schema, publish Core-3000 content, persist SRS outcomes, create learner mastery evidence, or activate speech/AI. See `LANGUAGE_WORLDS_LEARNING_ARCHITECTURE.md` for the full route model and production follow-on.

## 3. Language Worlds content behavior

Every mission must connect the following parts in one context:

1. **Vocabulary:** target words with sense, part of speech, inflections, pronunciation, example, collocations/phrases, frequency/level metadata and provenance.
2. **Grammar in use:** one or more scoped patterns that help the learner communicate the mission objective; include form, meaning, use, contrastive examples and common learner errors.
3. **Useful phrases:** natural chunks and collocations used in the same communicative situation.
4. **Listening and pronunciation:** approved audio/recognition tasks where valid assets and device support exist.
5. **Speaking:** controlled practice followed by a guided and then more independent communicative task.
6. **Evidence and review:** distinguish recognition, unaided recall, productive use and communicative task completion. Do not infer durable mastery from a multiple-choice answer alone.

The current first-world UI preview uses “Meet someone new” to demonstrate the connection between `name/from/study/enjoy`, the `My name is… / I am from…` pattern, natural introduction phrases and a short self-introduction goal. It is clearly labelled as a preview. It must not be imported or published as reviewed production content without the approval and editorial process below.

## 4. Content and schema gates

Before replacing any demo repository with production content:

- Complete BE-02: resolve the canonical content schema and its open decisions; finish curriculum/English editorial review and applicable localization, assessment, rights/licensing and security reviews.
- Preserve stable content identity, immutable revisions, schema version, locale, curriculum/level references, competency/prerequisite links, editorial lifecycle, attribution and redistribution rights.
- Complete BE-03: deterministic import → schema validation → reference/integrity validation → provenance/rights validation → editorial eligibility checks → pack build and report.
- Do not treat a passing structural validator as proof of linguistic quality, rights, calibration or production approval.
- Build a reviewed first-world content slice before exposing production completion, CEFR level or Core-3000 coverage claims.
- Do not silently canonicalize the current preview object shape. Map it to the approved versioned JSON contract after BE-02.

## 5. Backend execution order

Follow the active `BACKEND_IMPLEMENTATION_PLAN.md` rather than starting unrelated cloud services:

| Order | Workstream | Exit evidence |
|---|---|---|
| BE-02 | Canonical content contract and editorial lifecycle | Approved schema, resolved decisions, signed specialist review and representative valid/invalid fixtures |
| BE-03 | Deterministic content import and pack build | Reproducible build, strict validators, rights/provenance report and release eligibility |
| BE-04 | Local content repositories and UI integration | First approved Language World works offline end-to-end; no demo data in the production path |
| BE-05 | Diagnostic and placement evaluator | Approved assessment tasks/rubric, calibrated evaluation, confidence and not-assessable behavior |
| BE-06 | Four-week plan and adaptive replanning | Deterministic explainable recommendations using approved curriculum and evidence |
| BE-07 | Core-3000 and durable vocabulary review | Reviewed vocabulary/sense corpus, persistent recall records, versioned scheduling and migrations |
| BE-08 | On-device speech/AI runtime | Pinned approved artifacts, adapter contracts, safe fallback, accuracy/latency/memory/thermal/device evidence |
| BE-09 | Static manifest, transfer and installation | Real approved origin/assets, resumable transfer, hash verification and atomic install/recovery |

BE-01 database migration hardening is already marked TESTED in the backend plan. Phase 2 debate/group discussion remains deferred under its separate decision register.

## 6. Definition of done for each integrated feature

A frontend screen is not production-connected merely because a button navigates to it. Each integration must include:

- A typed application use case; no SQL, network or native-module calls directly from UI components.
- A repository interface and a real implementation behind it.
- Valid loading, empty, unavailable, offline, recoverable-error and terminal-error states.
- Stable content/version identifiers and input validation at the persistence boundary.
- Transactional writes and idempotent recovery where learner state changes.
- Unit/domain tests, repository/SQLite integration tests and route/browser regression tests.
- Offline behavior after required packs are installed.
- Accessibility semantics and device lifecycle cleanup.
- Evidence that the feature is connected to reviewed content or an approved native asset/runtime.
- Updated implementation status and a CI/device verification record.

No proficiency, XP, mastery, streak, coverage or learning-gain metric may be fabricated to make the UI appear complete.

## 7. Immediate next implementation target

After the frontend automated closeout and review of the outstanding Android device gates, begin with **BE-02**, not a generic server:

1. Re-open the schema approval brief and curriculum/editorial review packet.
2. Resolve the content entity and hierarchy questions without overriding the signed source documents.
3. Obtain the required English/curriculum and rights reviews.
4. Freeze versioned JSON fixtures for one Everyday English world and its first mission.
5. Implement the deterministic pack build and local repository path.
6. Replace the preview source for that vertical slice and verify it in airplane mode.

This delivers one real production learning journey before scaling the entire content catalogue or integrating the speech model stack.
