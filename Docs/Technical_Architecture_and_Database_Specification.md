# SpeakBuddy — Technical Architecture and Database Specification

**Document:** 7 — Technical Architecture and Database  
**Parent source:** Speak Buddy — Product & Engineering Documentation Pack  
**Parent version:** Draft v0.1 · 24 November 2026 · Status: for review  
**Document status:** Architecture proposal for review; not all decisions are approved  
**Scope:** MVP, with explicitly separated Phase 2 and Phase 3 provisions

---

## 1. Purpose

This document defines the technical architecture required to implement SpeakBuddy without contradicting the parent product and engineering pack.

It covers:

- Frontend and native-runtime technology
- Backend responsibilities and the deliberate absence of a conventional MVP backend
- Local database and data relationships
- Static pack-delivery contracts
- Authentication and authorization boundaries
- Audio lifecycle and speech-processing pipeline
- Real-time conversation orchestration
- Background downloads and local scheduled work
- Caching, observability, security, privacy, deployment, recovery and testing

### 1.1 Status labels

| Label | Meaning |
|---|---|
| **[SOURCE]** | Explicitly stated in the parent documentation |
| **[PROPOSED]** | Recommended implementation detail requiring review |
| **[OPEN]** | Not decided by the parent pack; do not silently assume approval |
| **[M]** | MVP |
| **[2]** | Phase 2 |
| **[3]** | Phase 3 |

### 1.2 Architecture decision principle

The parent pack is the source of truth. This document may make implementation recommendations, but a recommendation does not become a product requirement until approved and recorded in the decision log.

Do not introduce cloud AI, mandatory sign-in, cloud learner-data synchronization, cloud audio storage, or a general-purpose application backend into the MVP without an explicit product decision.

---

## 2. Architecture decisions at a glance

| Area | Current position | Status |
|---|---|---|
| Product architecture | Offline-first; inference on learner's phone | [SOURCE] |
| Initial platform | Android first; iOS later | [SOURCE] |
| UI framework | React Native with TypeScript if the team is strongest in React; Flutter is an equal alternative | [SOURCE — conditional] |
| Native AI integration | Native C++ / Kotlin modules | [SOURCE] |
| Speech runtime | whisper.cpp; sherpa-onnx | [SOURCE] |
| LLM runtime | llama.cpp with GGUF models | [SOURCE] |
| Optional Tier H runtime | MediaPipe / LiteRT for optional Gemma 3n | [SOURCE] |
| Local database | SQLite in WAL mode; optional SQLCipher | [SOURCE] |
| Model and content delivery | Static manifest and downloadable packs over HTTPS | [SOURCE] |
| MVP application backend | No server-side AI; no conventional application backend is defined | [SOURCE / OPEN implementation details] |
| Cloud learner database | Not in MVP; cloud sync is an MVP non-goal | [SOURCE] |
| Authentication | No account/authentication design is specified for MVP | [OPEN] |
| Audio storage | Audio never leaves the device; pack store includes models/audio | [SOURCE; retention policy OPEN] |
| Real-time AI conversation | Local cascade: VAD → STT → tutor LLM → TTS | [SOURCE] |
| Background downloads | Android WorkManager and foreground service | [SOURCE] |
| Reminders | Local scheduled notifications | [SOURCE] |
| Phase 3 service | Small stateless matching/signaling service, relay or managed voice SDK, moderation | [SOURCE] |
| Cloud queues | Not required by the defined MVP | [PROPOSED: none for MVP] |
| Remote cache | Not defined or required for core MVP operation | [PROPOSED: none for learner data] |
| Telemetry | Opt-in counts and timings only; no audio or transcripts | [SOURCE] |
| Crash reporting | Opt-in | [SOURCE] |
| Build and test | Monorepo, CI and real-device test farm | [SOURCE] |

---

## 3. Frontend and native technology stack

### 3.1 UI application

**[SOURCE]** The parent pack permits two alternatives:

1. React Native with TypeScript, if the team is strongest in React.
2. Flutter, as an equal alternative.

The reason is one application codebase with native modules for on-device AI.

**[OPEN]** The parent pack does not make a final unconditional selection between React Native and Flutter.

**[PROPOSED]** Select React Native + TypeScript only if the team confirms that its React experience materially reduces delivery risk and that the required native audio/AI integrations can be implemented and maintained. Otherwise, select Flutter. Do not implement both.

Before locking the UI framework, run a short technical spike on the lowest supported Android device class:

- Microphone capture and audio-frame delivery
- Native module integration
- Model loading and unloading
- Streaming tutor text into TTS
- App background/foreground lifecycle
- Memory-pressure and thermal callbacks
- Local SQLite access
- Resumable model-pack downloads

**Acceptance gate:** the selected framework must support the complete voice loop and local persistence on representative low-end Android hardware without violating the product's offline requirement.

### 3.2 Native layer

**[SOURCE]** Native C++ / Kotlin is the AI runtime integration layer.

Responsibilities:

- Microphone capture and audio frame preparation
- Platform noise suppression and echo cancellation
- VAD, STT, LLM and TTS runtime integration
- Model loading, memory mapping and unloading
- Memory and thermal signals
- Audio playback and interruption handling
- Native download/background-work integration where required

**[PROPOSED]** Keep the UI layer independent of specific model runtimes. Expose typed interfaces such as `SpeechRecognizer`, `VoiceActivityDetector`, `TutorEngine`, `SpeechSynthesizer` and `ModelPackManager`. These are interface boundaries, not a commitment to a particular package structure.

### 3.3 AI runtime choices

| Capability | Parent-pack choice | Phase |
|---|---|---|
| VAD | Silero VAD; WebRTC VAD fallback | MVP |
| STT | Quantized Whisper Base through whisper.cpp; Whisper Small on Tier H | MVP |
| Tutor LLM | Qwen3-1.7B Q4 non-thinking on Tier M; Qwen3-0.6B Q4 or scripted dialogue on Tier L | MVP |
| Optional high-tier tutor | Gemma 3n E2B through MediaPipe / LiteRT | MVP optional |
| LLM runtime | llama.cpp with GGUF models | MVP |
| TTS | Kokoro-82M English voices | MVP |
| TTS fallback | Piper voices or phone's own TTS | MVP fallback |
| Speech/voice runtime | sherpa-onnx for supported components | MVP |
| Streaming STT | Zipformer option for live captions | Phase 2 |
| Phoneme scoring | CTC phoneme model, forced alignment and GOP | Phase 2 |

All model checkpoints, voice files, runtime versions and redistribution terms must be verified before shipping. A model's name in this table does not constitute license approval.

### 3.4 Device tiers

Use the parent pack's tiering model. These are initial design categories, not a promise that every device in a RAM band will perform identically.

| Tier | Approximate RAM | STT | Tutor | TTS | Expected mode |
|---|---:|---|---|---|---|
| L | 4 GB or less | Whisper Tiny or Base, subject to evaluation | Qwen3-0.6B Q4 or scripted dialogue | Piper | Guided conversation and lessons |
| M | About 6 GB | Whisper Base | Qwen3-1.7B Q4 | Kokoro | Full MVP |
| H | 8 GB or more | Whisper Small | Qwen3-1.7B or optional Gemma 3n E2B | Kokoro | Full MVP; optional Phase 2 capabilities |

**[SOURCE]** Choose the initial tier using available RAM and a 60-second speed test measuring tokens per second and speech real-time factor. Let the learner override the tier.

**[SOURCE]** The memory governor should load only what the session needs, use memory mapping, react to low-memory callbacks, unload the LLM when necessary, and unload models after the app has been in the background for approximately 30 seconds.

---

## 4. Backend architecture

### 4.1 MVP: no conventional application backend

**[SOURCE]** The parent architecture explicitly states:

- AI inference runs on the learner's phone.
- No server runs AI.
- Servers host static files: the manifest and model/content packs.
- Cloud sync is an MVP non-goal.
- Audio never leaves the device.

Therefore, the MVP does not require a conventional backend for learner accounts, lessons, speech processing, progress synchronization, or AI orchestration.

**[PROPOSED]** Treat the MVP's remote infrastructure as a static asset-delivery origin/CDN. Do not create API services, worker fleets, a cloud database, or message queues merely because they are common in other mobile products.

### 4.2 MVP system boundary

```text
                         INTERNET
                            |
                   HTTPS static delivery
                            |
                +-------------------------+
                | Manifest + Pack Hosting |
                | - manifest JSON         |
                | - model packs           |
                | - content packs         |
                +------------+------------+
                             |
                       Download manager
                             |
+---------------------------- DEVICE --------------------------------+
|                                                                    |
|  UI application                                                    |
|       |                                                            |
|  Application services                                              |
|  - Onboarding / placement                                           |
|  - Plan and adaptive engine                                        |
|  - Lesson/session orchestration                                    |
|  - Content and vocabulary                                          |
|  - Local reminders                                                 |
|       |                                                            |
|  AI runtime (native)                                                |
|  Mic → VAD → STT → Tutor LLM → TTS → Speaker                       |
|       |                                                            |
|  SQLite learner/content data       Local pack store                |
|  Local event log                   Models and permitted audio      |
+--------------------------------------------------------------------+
```

### 4.3 Backend responsibilities that are explicitly excluded from MVP

| Capability | MVP treatment |
|---|---|
| Cloud AI inference | Excluded |
| Cloud speech recognition | Excluded |
| Cloud TTS | Excluded |
| Cloud learner profiles | Excluded |
| Cloud progress sync | Excluded |
| Audio upload/storage | Excluded |
| Server-side adaptive engine | Excluded; deterministic decisions run locally |
| Server-side lesson generation | Not part of the defined MVP |
| Real-person matching | Phase 3 |
| Call signaling and relay | Phase 3 |
| Moderation service for real-person rooms | Phase 3 |

### 4.4 Backend technology decision

**[OPEN]** No MVP backend language, web framework, server database, or hosting provider is selected in the parent pack.

Do not label Node.js, Express, NestJS, Python, Firebase, Supabase, PostgreSQL, MongoDB, or any other server stack as approved for SpeakBuddy based on this document.

**[PROPOSED]** Defer backend language/framework selection until a concrete server-side requirement is approved. For Phase 3, write a separate service architecture decision record covering matching, signaling, moderation, deployment, privacy and operational ownership.

---

## 5. Database architecture

### 5.1 Database decision

**[SOURCE]** SQLite in WAL mode is the MVP local database. SQLCipher encryption is an optional consideration in the parent pack.

The local database stores learner data and content. Model files and downloadable packs live in a separate pack store.

### 5.2 Storage boundaries

| Storage area | What belongs there | What must not be assumed |
|---|---|---|
| SQLite database | Learner state, content records, learning history, session checkpoints, download state, local event log | Cloud synchronization |
| Pack store | Downloaded model packs and content/audio assets required by the application | Arbitrary user audio recordings |
| Temporary processing memory/cache | Current utterance buffers and intermediate inference data | Long-term retention |
| Static remote origin | Versioned manifest and downloadable packs | Learner profiles, transcripts or audio uploads |

**[PROPOSED]** Keep large model binaries and media files out of SQLite. Store metadata and relative pack references in SQLite; store the actual pack bytes in the application-controlled file store.

### 5.3 SQLite configuration

**[SOURCE]**
- SQLite
- Write-Ahead Logging (WAL)
- Optional SQLCipher

**[PROPOSED]**
- Enable foreign-key enforcement.
- Use schema migrations with explicit version numbers.
- Use transactions for multi-record learning updates and pack installation metadata.
- Add indexes based on measured query patterns.
- Keep the database in application-private storage.
- Define a database integrity check and recovery procedure.
- Never store model binary blobs in relational tables.

**[OPEN]** SQLCipher adoption, key lifecycle, key recovery and platform-backed key storage require a security review. Do not claim encryption-at-rest is enabled until it is implemented and tested.

### 5.4 Logical entity model

The parent pack identifies SQLite as the store but does not provide a complete approved table-by-table schema. The following is a **proposed logical model** to be reviewed against the separate Learning System, Curriculum, Diagnostic Assessment, Content Library and AI specifications.

| Entity | Purpose | Main relationships |
|---|---|---|
| `learner_profile` | Local learner preferences and onboarding answers | One learner has many plans, sessions and progress records |
| `diagnostic_attempt` | A diagnostic assessment attempt and placement result | Belongs to learner; has assessment responses |
| `diagnostic_response` | Individual diagnostic task results and evidence | Belongs to diagnostic attempt |
| `learning_plan` | Current or historical four-week learning plan | Belongs to learner; contains plan items |
| `learning_plan_item` | Ordered lesson recommendation and rationale | Belongs to learning plan and references lesson |
| `cefr_level` | Curriculum level reference | Has modules/units/lessons |
| `module` | Curriculum grouping | Belongs to CEFR level |
| `unit` | Unit within a module | Belongs to module |
| `lesson` | Lesson definition and learning objectives | Belongs to unit; has activities |
| `lesson_activity` | Repeat, read aloud, completion, Q&A, listen-and-pick or guided dialogue activity | Belongs to lesson |
| `content_item` | Vocabulary, phrase, grammar, listening or scenario content | May be referenced by activities |
| `vocabulary_item` | Word metadata and learner-facing content | May have review records |
| `vocabulary_review` | Spaced-review history and next due date | Belongs to learner and vocabulary item |
| `practice_attempt` | Attempt-level result, duration and error tags | Belongs to learner and activity |
| `speaking_session` | AI Talk or guided speaking session metadata | Belongs to learner; has turns |
| `speaking_turn` | Turn metadata, transcript if locally retained, analysis and correction metadata | Belongs to speaking session |
| `skill_progress` | Current evidence-based progress per skill | Belongs to learner and skill |
| `skill` | Controlled skill/weak-area taxonomy | Referenced by diagnostic and progress records |
| `model_pack` | Installed pack metadata and verification state | Referenced by download records |
| `download_task` | Resumable download state | References a model/content pack |
| `local_event` | Local operational and learning event log | Associated with learner/session where appropriate |

### 5.5 Proposed relationship outline

```text
learner_profile
  ├── diagnostic_attempt
  │     └── diagnostic_response
  ├── learning_plan
  │     └── learning_plan_item ─────── lesson
  │                                  ├── lesson_activity
  │                                  └── content_item
  ├── speaking_session
  │     └── speaking_turn
  ├── practice_attempt
  ├── vocabulary_review ───────────── vocabulary_item
  ├── skill_progress ──────────────── skill
  └── local_event

cefr_level
  └── module
       └── unit
            └── lesson

model_pack
  └── download_task
```

### 5.6 Important schema rules

**[PROPOSED]**
1. Use stable IDs for curriculum/content records so pack updates do not invalidate learner history.
2. Keep content-pack version separate from the learner's progress schema version.
3. Keep diagnostic evidence separate from the final placement label.
4. Store assessment confidence/evidence where defined by the diagnostic specification; do not invent confidence values.
5. Keep raw attempts immutable where practical; calculate current progress from validated evidence.
6. Record the reason for a plan recommendation so the UI can display “why this lesson”.
7. Store timestamps in a consistent UTC representation internally; render in device-local time.
8. Use explicit soft-delete/retention rules only after the data-retention policy is approved.
9. Avoid storing raw audio unless a separately approved feature requires it.
10. Do not store sensitive personal details that are not necessary for the learning experience.

### 5.7 Schema fields and migration approval

**[OPEN]** Exact column names, types, constraints, indexes, deletion semantics, retention windows and migration policy are not defined in the parent pack.

Before implementation, the engineering owner must produce:
- SQLite DDL
- Entity relationship diagram
- Migration sequence from an empty database
- Upgrade tests across supported app versions
- Data-retention and deletion rules
- Backup/export format, if approved

The logical entities above are not a substitute for those reviewed artifacts.

---

## 6. API contracts and static delivery contracts

### 6.1 MVP application APIs

**[SOURCE]** The parent pack defines no learner-facing REST/GraphQL API and no application backend for the MVP.

The mobile application must not depend on a remote API for:
- Starting lessons
- Running diagnostic assessment
- Generating or updating the local learning plan
- AI Talk
- Pronunciation feedback
- Vocabulary review
- Progress calculation
- Local reminders

These functions are designed to run on-device.

### 6.2 Static manifest contract

**[SOURCE]** The manifest is a small JSON document with:
- Schema version
- Pack ID
- Pack type
- Pack version
- URL
- Size
- SHA-256 hash
- Minimum app version
- Minimum RAM
- Languages
- Dependencies

**[PROPOSED]** The following illustrates the shape only. It is not an approved final schema or a real endpoint.

```json
{
  "schemaVersion": 1,
  "packs": [
    {
      "id": "example-pack-id",
      "type": "model",
      "version": "1.0.0",
      "url": "https://static.example.invalid/packs/example-pack",
      "sizeBytes": 123456789,
      "sha256": "REPLACE_WITH_VERIFIED_SHA256",
      "minAppVersion": "1.0.0",
      "minRamGb": 4,
      "languages": ["en"],
      "dependencies": []
    }
  ]
}
```

Do not ship the placeholder domain, hash or sample values. Real values must be generated from the actual release artifact and validated by the pack pipeline.

### 6.3 Download protocol

**[SOURCE]** The pack flow is:

1. Fetch manifest at launch.
2. Use a cached manifest when offline.
3. Determine the packs required for the device tier and learner.
4. Queue downloads.
5. Resume interrupted downloads.
6. Verify SHA-256.
7. Move the verified pack atomically into the pack store.
8. Register the pack in the local database.
9. If verification fails, delete and retry once; then report failure.

**[PROPOSED]** Use HTTPS, support HTTP range requests for resumability, and never mark a pack as installed before hash verification and atomic placement complete.

### 6.4 API error and compatibility rules

**[PROPOSED]**
- Reject unsupported manifest schema versions with a user-safe update message.
- Reject packs requiring a newer app version.
- Reject a pack whose hash does not match.
- Do not install a pack with missing dependencies.
- Preserve the last known-good installed pack if an update fails.
- Keep the last valid manifest available for offline startup.
- Make pack rollback possible by publishing a corrected manifest.

**[OPEN]** Manifest signing, key rotation, CDN authentication, cache headers, endpoint paths and release-channel policy require approval.

---

## 7. Authentication and authorization

### 7.1 MVP

**[SOURCE]** Cloud sync is an MVP non-goal, and the parent pack does not specify user accounts or remote identity.

**[PROPOSED]** Do not require sign-up or login to use the MVP's core offline learning features. The local learner profile is an on-device profile, not a verified cloud identity.

### 7.2 Local access controls

**[OPEN]**
- Whether the app needs an optional app lock
- Whether multiple learner profiles can exist on one device
- Whether local profile deletion requires confirmation or device authentication
- Whether SQLCipher is enabled
- How encryption keys are generated, protected and invalidated

These are product/security decisions, not implied by SQLite.

### 7.3 Phase 3 identity

**[SOURCE]** Phase 3 introduces real-person rooms and matching by age band and level, with moderation, report and block flows.

**[OPEN]** A remote identity and authorization design will be required before Phase 3. It must define:
- Account identity and verification
- Authentication/session mechanism
- Room membership authorization
- Age-band handling and safeguards
- Matching eligibility
- Report/block enforcement
- Rate limits and abuse prevention
- Account deletion and retention
- Whether any third-party voice SDK processes call data

Do not select an authentication provider or token format in this MVP document.

---

## 8. Audio storage and privacy architecture

### 8.1 Core rule

**[SOURCE]** Audio never leaves the learner's device.

This rule applies to the MVP's microphone capture, speech recognition, tutor processing and pronunciation analysis.

### 8.2 Audio lifecycle

```text
Microphone
   |
   v
Platform noise suppression / echo cancellation
   |
   v
16 kHz mono, 30 ms frames
   |
   v
VAD and utterance buffer
   |
   v
On-device STT
   |
   v
On-device tutor / analysis
   |
   v
On-device TTS and speaker
```

### 8.3 Storage policy

**[SOURCE]**
- The data layer includes a pack store for models and audio.
- Audio never leaves the device.
- Telemetry must not contain audio or transcripts.

**[OPEN]** The parent pack does not specify whether learner microphone recordings are retained after a turn, whether learners can replay recordings, or how long any local audio remains.

**[PROPOSED]**
- Keep live microphone buffers in memory for processing.
- Do not persist raw learner audio by default.
- Clear temporary buffers after processing or when a session is abandoned.
- Persist only the minimum learning evidence required by the approved learning/data specifications.
- Treat bundled TTS/audio assets as content packs, distinct from learner recordings.
- If a future recording/replay feature is approved, define explicit consent, local encryption, retention, deletion and export behavior before implementation.

### 8.4 Telemetry and diagnostics

**[SOURCE]**
- Opt-in telemetry is limited to counts and timings.
- No audio or transcripts are sent.
- Crash reporting is opt-in.
- Learners can export a debug bundle and choose whether to share it.

**[PROPOSED]** Inspect debug-bundle contents before export and provide a clear preview/consent step. Exclude audio, transcripts, personal identifiers and secrets by default.

---

## 9. Speech-processing workflow

### 9.1 MVP processing pipeline

**[SOURCE]**

```text
Microphone
   ↓
Noise suppression + echo cancellation
   ↓
16 kHz mono frames (30 ms)
   ↓
Voice Activity Detection
   ↓
Utterance buffer
   ↓
Speech-to-Text
   ↓
Tutor LLM
   ↓
Sentence splitter
   ↓
Text-to-Speech queue
   ↓
Speaker
```

### 9.2 Turn state machine

**[SOURCE]**

```text
Idle
  → Listening
  → Endpointing
  → Transcribing
  → Thinking
  → Speaking
  → Listening
```

If the learner interrupts, `Speaking` returns to `Listening` only when the configured audio mode supports safe interruption.

### 9.3 Turn-taking rules

| Rule | Behavior | Status |
|---|---|---|
| End-of-speech silence A1–A2 | 800 ms default | [SOURCE; provisional/tunable] |
| End-of-speech silence B1+ | 600 ms default | [SOURCE; provisional/tunable] |
| Manual endpoint | Learner can tap to finish | [SOURCE] |
| No headset | Half-duplex; microphone closed while tutor speaks | [SOURCE] |
| Barge-in | Only with headset or confirmed echo cancellation | [SOURCE] |
| Low STT confidence | Ask learner to repeat rather than correcting | [SOURCE] |
| MVP captions | Display after utterance ends | [SOURCE] |
| Live captions | Streaming STT option | [2] |
| Tutor reply A1–A2 | 1–2 short sentences | [SOURCE] |
| Correction policy | At most one correction per turn | [SOURCE] |

### 9.4 Tutor orchestration

**[SOURCE]** Prompt layers:
1. Fixed tutor persona and rules.
2. Learner snapshot of 150 tokens or fewer: level, native language, three weak areas and goal.
3. Lesson context: scenario, target words and chunks.
4. Last six conversation turns.

Other parent-pack requirements:
- Use constrained decoding with GBNF in llama.cpp for app-parsed JSON.
- Run quick rule checks per turn.
- Run deeper LLM analysis once at session end.
- Return structured errors, corrections and target words used.
- Correct at most one issue per turn, naturally modeling the correct sentence first.
- Use a lexical-level checker based on the approved vocabulary list.
- If more than 5% of reply words exceed the learner's band, regenerate shorter or use a scripted reply.
- Include a blocklist and refusal template.
- Never ask for personal data.
- Cap reply length.
- Provide scripted fallback replies for every scenario.

### 9.5 Pronunciation workflow

**MVP [SOURCE]**
- Word-level feedback.
- Use STT word timestamps and confidence.
- Compare recognized words with expected text and accepted variants.
- Do not claim phoneme-level accuracy.

**Phase 2 [SOURCE]**
- CTC phoneme model.
- Forced alignment against expected phonemes.
- A phonemizer such as espeak-ng.
- Goodness-of-Pronunciation scoring.
- Calibration against teacher ratings.
- Accept common Indian English variants; the goal is intelligibility, not imitation of a particular accent.

---

## 10. Real-time communication architecture

### 10.1 MVP

The AI conversation is real-time but local. It is not a WebSocket session with a remote AI server.

**[SOURCE]**
- On-device VAD, STT, LLM and TTS.
- Tutor LLM streaming.
- Sentence splitting and TTS queue.
- Start TTS as soon as the first sentence is ready.
- Reuse cached system-prompt state/KV cache between turns.
- Half-duplex without a headset.
- Barge-in only when safe.

**[PROPOSED]** Define typed local events between the application orchestrator and native runtime, such as:
- `listeningStarted`
- `speechDetected`
- `utteranceFinalized`
- `transcriptionReady`
- `tutorFirstSentenceReady`
- `ttsChunkReady`
- `playbackStarted`
- `playbackCompleted`
- `turnInterrupted`
- `runtimeFallbackActivated`
- `sessionError`

These are local application events, not network API endpoints.

### 10.2 Phase 3 person-to-person communication

**[SOURCE]** Phase 3 may include:
- A small stateless matching and signaling service
- TURN relay or managed voice SDK
- Moderation queue
- Report and block flows
- Matching by age band and level

Each phone continues to run its own speech recognition and scoring on its own microphone; only call audio travels between peers.

**[OPEN]** Protocol, voice SDK, TURN provider, identity, signaling transport, encryption model, retention, moderation operations and service hosting are not selected.

Do not implement Phase 3 communication as part of the MVP.

---

## 11. Background work and queues

### 11.1 MVP background work

**[SOURCE]**
- Android WorkManager and a foreground service for downloads.
- iOS background URLSession when iOS support is introduced.
- Downloads are optional, resumable and Wi-Fi friendly.
- Local reminders use scheduled notifications.
- App-kill recovery resumes downloads.
- Session checkpoints are saved after every turn.

### 11.2 Work categories

| Work | Execution model | Network required? |
|---|---|---|
| Model/content pack download | WorkManager + foreground service as appropriate | Yes |
| Hash verification and pack registration | Local background work | No |
| Learning plan/adaptive decisions | Local deterministic application service | No |
| Vocabulary review scheduling | Local database + scheduler | No |
| Local reminders | Platform scheduled notifications | No |
| Session checkpoint | Local transaction after every turn | No |
| Tutor inference | Local foreground session | No |
| Real-person matching | Phase 3 service | Yes |

### 11.3 Queue decision

**[SOURCE]** A download queue is part of pack delivery. The parent pack does not specify a cloud job queue.

**[PROPOSED]** Do not add Redis, RabbitMQ, Kafka, cloud workers or a server-side queue to the MVP. Use the platform's durable background-work facilities for downloads and local scheduled work.

**[OPEN]** Download concurrency, retry backoff, battery constraints, network constraints, and cancellation semantics must be finalized in the Pack Manager implementation specification.

---


### 11.4 BL-15 execution and network-policy refinement — 7 December 2026

**[APPROVED — product-owner design direction]** Refine the original WorkManager/foreground-service source choice using current Android transfer guidance. Keep a single application-facing PackTransferScheduler contract and select the native execution adapter by runtime API level and transfer type:

- Long-running, explicitly user-initiated downloads on Android 14/API 34+ SHOULD use JobScheduler User-Initiated Data Transfer (UIDT) jobs. Schedule while the app is visible; provide estimated transfer bytes where known and a user-visible progress notification.
- Short/interruptible or deferrable background work SHOULD use WorkManager with explicit constraints and unique work identity.
- Below API 34 (within the app's declared minimum supported SDK), long user-started transfers SHOULD use WorkManager long-running work with foreground notification and the correct target-SDK/service declarations.
- On Android 16/API 36+, prefer UIDT for long user-started downloads rather than relying on long-running WorkManager workers, because Android documents job-quota exhaustion risk for the latter.
- Hash verification, manifest checks, registration and cleanup are local work. They do not require a network scheduler.
- Pack downloads are explicit learner actions, unmetered/Wi-Fi by default, one large active transfer at a time. A per-download mobile-data override requires size disclosure and confirmation.
- Pause retains a validated partial checkpoint and requires explicit Resume. Cancel ends the attempt and removes partial staging bytes. Process-death recovery reconciles local and scheduler state; force-stop completion is never promised.
- Keep learner data, audio and transcripts local. No server-side worker fleet, cloud queue or conventional learner backend is added.

This is a scheduling-policy refinement, not downloader implementation. Exact minimum SDK, target-SDK service declarations, manifest compatibility, retry budget, Range/If-Range behavior and device support matrix must be verified when BL-14 and pack-delivery implementation begin. See ADR-015.

## 12. Caching strategy

### 12.1 Parent-defined caching

**[SOURCE]**
- Cache the manifest for offline startup.
- Keep model packs in the local pack store.
- Reuse cached system-prompt state/KV cache between conversation turns.
- Keep local learner and content data in SQLite.

### 12.2 Proposed cache boundaries

| Cache | Purpose | Invalidation |
|---|---|---|
| Manifest cache | Allows offline startup and known pack metadata | Replace only after valid manifest parsing and compatibility checks |
| Model-pack cache/store | Avoid repeated large downloads | Remove through explicit pack manager action or verified replacement |
| Content-pack cache/store | Offline lesson and learning content | Versioned content-pack update |
| LLM KV/prompt cache | Reduce repeated prompt processing within a session | Clear on session end, model change or runtime invalidation |
| In-memory utterance buffer | Current speech turn | Clear after processing/abandonment |
| SQLite query cache | Not separately required | Add only if profiling demonstrates need |

**[PROPOSED]** Do not add a remote cache for learner data. Avoid introducing a general-purpose caching library until a measured use case exists.

---

## 13. Logging, monitoring and observability

### 13.1 MVP observability

**[SOURCE]**
- Local event log in SQLite.
- Opt-in telemetry limited to counts and timings.
- No audio or transcripts in telemetry.
- Opt-in crash reporting.
- User-controlled debug-bundle export.

### 13.2 Proposed event categories

These are event categories, not a final event schema:

- App lifecycle and startup
- Onboarding completion
- Diagnostic completion and duration
- Lesson start/completion
- Practice attempt count and duration
- Speaking session start/end
- Voice pipeline stage timings
- Model load/unload outcomes
- Pack download/resume/verification outcomes
- Memory and thermal fallback events
- Crash and fatal error metadata

### 13.3 Required privacy exclusions

Do not include in telemetry:
- Raw audio
- Audio buffers
- Full transcripts
- Tutor conversation text
- Personal data spoken by the learner
- Authentication secrets or tokens
- Local file paths that expose sensitive device information

### 13.4 Performance measurements

The parent pack lists provisional targets, including:
- End-of-speech to first tutor audio: ≤3 seconds on a mid-range phone and ≤5 seconds on a low-end phone at the 90th percentile.
- Crash-free sessions: ≥99.5%.
- App install under 150 MB.
- Approximate model-pack ceilings by tier.
- Battery target for a 10-minute conversation.

These are **provisional targets** and must be validated by the parent pack's model/device evaluation plan. Do not present them as achieved production metrics.

---

## 14. Security and privacy architecture

### 14.1 Security principles

**[SOURCE]**
- Audio never leaves the device.
- Inference runs locally.
- Static pack delivery uses HTTPS.
- Pack hashes are verified.
- Telemetry is opt-in and excludes audio/transcripts.
- Crash reporting is opt-in.
- The tutor must not request personal data.
- A blocklist and refusal template are required.

### 14.2 Proposed controls

| Area | Proposed control |
|---|---|
| Local database | Application-private storage; assess SQLCipher |
| Pack integrity | SHA-256 verification before installation |
| Pack installation | Atomic move into final pack location |
| Network | HTTPS for manifest and pack downloads |
| Secrets | Do not embed server secrets in the mobile app |
| Debug export | User preview and explicit share action |
| Audio buffers | Memory-first processing; clear temporary data |
| Local permissions | Request microphone permission only when needed; explain purpose |
| Logging | Redact personal data and exclude audio/transcripts |
| Dependency governance | Pin versions and review licenses/security advisories |
| Release integrity | Signed application builds and controlled release access [PROPOSED] |

### 14.3 Privacy decisions still required

- SQLCipher adoption and key management
- Local audio retention/replay policy
- Local profile deletion and database wipe behavior
- Debug-bundle redaction and retention
- Consent wording for opt-in telemetry and crash reports
- Legal review of model, dataset and voice licenses
- Phase 3 identity, age-band and moderation safeguards

---

## 15. Deployment and CI/CD

### 15.1 MVP deployment model

**[SOURCE]**
- Monorepo.
- CI.
- Real-device test farm.
- Static manifest and pack hosting.
- New models first go to beta users through the manifest.
- Rollback can be performed by changing the manifest.

**[OPEN]** The parent pack does not select a CI provider, source-hosting provider, Android build service, app distribution provider, CDN, object storage vendor or release-management tool.

### 15.2 Proposed CI pipeline

```text
Pull request
   |
   v
Formatting + static analysis
   |
   v
Unit tests
   |
   v
Native module / integration tests
   |
   v
Database migration tests
   |
   v
Pack manifest + hash validation
   |
   v
Android build
   |
   v
Automated device tests
   |
   v
Performance / memory / thermal checks
   |
   v
Review and merge
   |
   v
Internal or beta distribution
   |
   v
Production release approval
```

This is a proposed pipeline structure, not a selection of CI vendor or release service.

### 15.3 Model and content pack release

**[SOURCE]**
- Every model gets a model card in the repository.
- Model cards include version, source, license, quantization and test results.
- A fixed regression suite of 200 prompts and 100 audio clips runs on every model or prompt change.
- New models ship first to beta users through the manifest.
- Rollback is a manifest change.

**[PROPOSED]** Treat app releases and model/content-pack releases as separate versioned artifacts. A model pack must not be published to the production manifest until compatibility, hash, license and evaluation gates pass.

### 15.4 Release gates

- Build succeeds reproducibly.
- Unit and integration tests pass.
- Database migration tests pass.
- Pack hashes match actual release artifacts.
- Required licenses and notices are present.
- Fixed model/prompt regression suite passes.
- Low-end and mid-range device checks pass.
- Offline acceptance tests pass.
- Privacy review confirms no audio/transcript telemetry.
- Beta rollout and rollback path are verified.

---

## 16. Backup and recovery

### 16.1 Parent-pack recovery requirements

**[SOURCE]**
- Manifest is cached for offline use.
- Interrupted downloads resume.
- Pack hash failures trigger one retry, then report.
- Verified packs are moved atomically.
- App-killed sessions checkpoint after every turn.
- A session can resume or close with partial credit.
- Learners can export a debug bundle and choose to share it.

### 16.2 Local recovery strategy

**[PROPOSED]**
- Use SQLite transactions for state changes.
- Keep a valid database schema migration path.
- Preserve the last known-good pack while installing an update.
- Never replace a working pack with an unverified download.
- Reconcile incomplete download records at startup.
- Detect missing/corrupt pack files and offer repair download.
- Restore session state from the last completed-turn checkpoint.
- If session state is unrecoverable, close safely with partial credit rather than inventing progress.

### 16.3 Backup policy

**[OPEN]** The parent pack does not specify cloud backup, device-to-device migration, or user-managed learner-data export.

Because cloud sync is an MVP non-goal, do not silently add cloud backup.

**[PROPOSED]** Decide whether a local encrypted export/import feature is needed. If approved, define:
- Exported tables and content
- Encryption and password/key handling
- Import validation and schema compatibility
- Duplicate learner/profile behavior
- Deletion and replacement semantics
- User warnings about loss of data when uninstalling or changing devices

### 16.4 Disaster recovery for static packs

**[PROPOSED]**
- Retain immutable release artifacts and their hashes.
- Keep the previous known-good manifest available.
- Test restoration of static pack files.
- Document manifest rollback.
- Keep release metadata and model cards in version control.

**[OPEN]** Hosting-provider backup, replication, retention and recovery-time objectives require a provider decision.

---

## 17. Automated testing strategy

### 17.1 Testing principles

**[SOURCE]**
- Deterministic application decisions must be unit-tested.
- Build and test use a monorepo, CI and real-device test farm.
- Model and prompt changes run a fixed regression suite of 200 prompts and 100 audio clips.
- Measure accuracy, speed, memory, thermal behavior, quality and safety.

### 17.2 Test layers

| Layer | What to test |
|---|---|
| Unit | Plan service, adaptive engine, scoring, lesson orchestration, vocabulary review and deterministic rules |
| Database | Constraints, relationships, migrations, transaction behavior and recovery |
| Native integration | Microphone capture, frame format, VAD, STT, LLM, TTS, playback and lifecycle |
| Pack manager | Manifest parsing, compatibility, resumable downloads, hash verification, atomic installation and retry |
| Voice pipeline | State transitions, endpointing, low-confidence repeat, interruption and fallback |
| AI evaluation | Tutor quality, CEFR fit, correction policy, lexical-level limits, structured output and safety |
| Pronunciation | Word-level matching, timestamps, confidence and accepted variants |
| Offline | Every MVP feature after required packs are downloaded, in airplane mode |
| Device performance | Tier L/M/H latency, RAM, thermal behavior, battery and storage |
| Accessibility/usability | Adjustable text size, captions, slow speech and core flows |
| Release | Build integrity, pack compatibility, manifest rollback and release checks |

### 17.3 Required model regression suite

**[SOURCE]**
- 200 fixed prompts.
- 100 audio clips.
- Run after every model or prompt change.

Evaluate the parent pack's provisional gates:
- WER ≤20% on A2+ speech.
- Target-word recall ≥90%.
- A confidence threshold with 80% precision.
- Tutor quality mean ≥4/5.
- Zero unsafe replies.
- False-correction rate <3%.
- TTS clarity ≥4/5.
- Phase 2 pronunciation-score correlation ≥0.6.

These gates are provisional until validated. The test report must record actual results by device tier and relevant learner groups.

### 17.4 Failure-path tests

At minimum:
- Microphone permission denied.
- Microphone unavailable or interrupted.
- Empty or low-confidence transcription.
- Two failed recognition attempts followed by typing/skip.
- LLM load failure.
- LLM too slow.
- TTS unavailable.
- Low-memory callback.
- Thermal throttling.
- Low storage before download.
- Network loss during download.
- App termination during download.
- Hash mismatch.
- Missing dependency.
- App termination during a speaking session.
- Database migration failure.
- Corrupt local pack.
- Offline startup with cached manifest.

### 17.5 Device test matrix

**[SOURCE]** Android devices vary in RAM (approximately 3–12 GB), chipsets and storage. The product is designed Android-first.

**[PROPOSED]** Maintain a representative physical-device matrix for:
- Tier L: low RAM / lower-performance chipset
- Tier M: mid-range device
- Tier H: high-memory device
- Different Android versions supported by the app
- Different microphone/headset configurations
- Quiet and noisy environments

Emulators are useful for UI and deterministic logic but cannot replace physical-device tests for speech latency, thermals, microphone behavior and battery.

---

## 18. Architecture decisions required before implementation

| ID | Decision | Current status | Required action |
|---|---|---|---|
| ADR-01 | React Native or Flutter | [OPEN within parent alternatives] | Select after team assessment and native voice-loop spike |
| ADR-02 | Exact MVP backend | No conventional backend defined | Confirm static hosting only for MVP |
| ADR-03 | SQLite schema | [OPEN] | Approve DDL, ERD and migrations |
| ADR-04 | SQLCipher | Optional in parent | Security review and decision |
| ADR-05 | Local learner identity | [OPEN] | Decide single/multiple local profiles and app-lock needs |
| ADR-06 | Raw audio retention | [OPEN] | Define whether recordings are ever persisted |
| ADR-07 | Manifest signing | [OPEN] | Security review and threat model |
| ADR-08 | Static hosting/CDN provider | [OPEN] | Select provider and verify current pricing/egress |
| ADR-09 | CI and app distribution provider | [OPEN] | Select based on Android build and device-test needs |
| ADR-10 | Local data export/import | [OPEN] | Decide whether required for MVP |
| ADR-11 | Phase 3 identity and signaling | [3 / OPEN] | Separate architecture decision before Phase 3 |
| ADR-12 | Telemetry/crash provider | [OPEN] | Select only after opt-in privacy requirements are satisfied |

---

## 19. Implementation sequence

1. Confirm the UI framework using the native voice-loop spike.
2. Define application/native module boundaries.
3. Produce the SQLite ERD, DDL and migration plan.
4. Implement local database and repository layer.
5. Implement manifest parsing and pack manager.
6. Implement resumable download, SHA-256 verification and atomic installation.
7. Integrate VAD, STT, tutor LLM and TTS native runtimes.
8. Implement voice state machine and local event interfaces.
9. Implement memory/thermal governor and scripted fallbacks.
10. Integrate lesson, diagnostic, plan and adaptive services with local persistence.
11. Implement opt-in local event telemetry and debug export.
12. Build CI, automated tests and physical-device test coverage.
13. Validate full airplane-mode operation.
14. Complete privacy, licensing and security reviews before release.

Do not begin Phase 3 service implementation as a prerequisite for MVP.

---

## 20. Definition of done

This specification is implementation-ready only when:

- [ ] React Native or Flutter is selected and documented.
- [ ] The MVP backend boundary is confirmed as static manifest/pack delivery unless a new requirement is approved.
- [ ] SQLite ERD and DDL are reviewed.
- [ ] Database migrations and upgrade tests exist.
- [ ] Local profile and authentication decisions are documented.
- [ ] Audio retention behavior is explicit and tested.
- [ ] Manifest schema and compatibility behavior are finalized.
- [ ] Pack download, resume, hash verification and atomic installation pass tests.
- [ ] Voice pipeline state machine is implemented.
- [ ] Low-confidence and runtime fallback behavior is tested.
- [ ] Local event logging and opt-in telemetry comply with privacy requirements.
- [ ] CI and real-device testing are operational.
- [ ] Offline acceptance tests pass.
- [ ] Backup/export and recovery decisions are documented.
- [ ] Model and content licensing is verified before shipping.
- [ ] All provisional performance and quality gates have measured results.

---

## 21. Coding-agent instructions

1. Treat the parent Product & Engineering Documentation Pack as the source of truth.
2. Preserve the offline-first, Android-first MVP.
3. Run AI inference on-device. Do not add cloud AI or upload learner audio.
4. Do not create a conventional backend, account system, cloud database, Redis queue or cloud synchronization layer unless a separately approved requirement calls for it.
5. Use SQLite in WAL mode for local learner/content data. Keep model/content binaries in the pack store.
6. Keep React Native and Flutter as alternatives until the framework decision is approved.
7. Use the parent-pack model/runtime choices and verify licenses before shipping.
8. Keep Phase 2 and Phase 3 capabilities out of the MVP implementation unless explicitly authorized.
9. Do not treat proposed schema entities, sample JSON, event names or CI steps as approved contracts until reviewed.
10. Do not invent performance measurements. Record test results from actual devices.
11. Do not log audio, transcripts or personal data in telemetry.
12. Update this document and the decision log whenever an approved architecture or contract changes.

---

## 22. Source alignment and unresolved scope

The parent pack explicitly specifies the device architecture, SQLite, AI runtime families, voice pipeline, static pack delivery, local reminders, local event logging, opt-in telemetry, model regression suite, and Phase 3 matching/signaling concept.

It does **not** specify a full SQL schema, conventional MVP backend, REST API, account authentication, cloud database, audio-recording retention policy, cloud job queue, remote cache, CI vendor, hosting vendor, or cloud backup strategy.

Those items are intentionally marked **[OPEN]** or **[PROPOSED]** rather than being presented as established decisions.

**End of Document 7.**

---

## 23. Current code alignment — SQLite schema v5 (6 December 2026)

**Status:** [IMPLEMENTED] in `feat/android-frontend-foundation`; this section records the current source implementation and does not convert the still-open logical schema review in Section 5 into a formally approved complete ERD.

The current application migration sequence reaches `PRAGMA user_version = 5`. Migration v5 creates:

```sql
CREATE TABLE IF NOT EXISTS local_appearance_settings (
  setting_id INTEGER PRIMARY KEY NOT NULL CHECK (setting_id = 1),
  color_scheme TEXT NOT NULL CHECK (color_scheme IN ('system', 'light', 'dark')),
  updated_at TEXT NOT NULL
);
```

The row stores an app-level appearance preference. It is deliberately separate from learner profile, lesson attempts, progress and activity tables, so learner-data export/deletion does not treat the device's app display preference as learner progress. No remote preference API or synchronization is introduced.

The source repository validates the enum before writes and performs a transactional upsert. A missing row resolves to `system`. The root provider applies the value through NativeWind and uses System as a safe appearance fallback if a read fails.

**Verification boundary:** `scripts/test-appearance-settings.mjs` covers the schema, repository default/read/write/invalid-value behavior and provider/settings wiring. Browser workflow 47660590725 passed selection and reload persistence checks. Full Android workflow 47660609731 is still required for native build verification; force-stop/restart, OS-theme lifecycle, TalkBack and large-font behavior remain device acceptance items under AND-23.
