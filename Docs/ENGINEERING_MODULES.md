# SpeakBuddy — Engineering Modules and Component Boundaries

**Status:** [PROPOSED] logical module map, not a code audit of implemented modules  
**Audit note:** The audited default branch contains Docs/ only. No application source, package manifest, native project, build configuration, router or test suite was present. The modules below describe the intended architecture; they must not be described as existing classes/files.

## 1. Layered architecture

| Layer | Responsibility | Depends on |
|---|---|---|
| Presentation | Screens, accessible controls, UI state and navigation | Application services |
| Application orchestration | Use cases, workflows, transactions and coordination | Domain contracts |
| Domain | Assessment, plan, activity, scoring, vocabulary and adaptation rules | Pure types/rules |
| AI runtime adapters | VAD, STT, LLM, TTS, pronunciation analysis and model governor | Native runtimes |
| Data | SQLite repositories, pack metadata, local event log and migrations | Storage adapters |
| Platform adapters | Microphone, audio routing, WorkManager, notifications, filesystem, thermal/memory signals | Android OS |
| Static delivery adapter | Manifest retrieval and verified pack downloads | HTTPS origin |

## 2. Proposed modules

### 2.1 App shell and navigation
Owns startup, route registration, navigation guards, deep-link validation, app lifecycle and error boundaries. Must not contain learning/scoring business rules.

### 2.2 Onboarding
Captures five approved answers: goal, deadline, daily minutes, native language and comfort. Validates completeness, supports resume, and stores local answers. Authentication is not part of this module unless separately approved.

### 2.3 Diagnostic assessment
Schedules and presents the three-minute spoken test, records task evidence and calls the placement evaluator. Output is an A1–B2 estimate with weak-area tags only where evidence supports them. Must distinguish unavailable/low-confidence result from a valid level.

### 2.4 Learner placement
Converts diagnostic evidence into a placement result and initial skill snapshot. Must not invent certainty or silently equate self-assessment with measured speech.

### 2.5 Learning-plan service
Creates the four-week plan, stores reason-for-recommendation for every card, and supports weekly regeneration. Plan selection should be deterministic and unit-tested.

### 2.6 Adaptive engine
Applies explicit rules: weekly re-plan and re-plan after three consecutive failures on a skill. Receives typed evidence; emits next plan and explanation. Keep rule evaluation separate from LLM text generation.

### 2.7 Curriculum/content service
Loads versioned CEFR content, lessons, activities, target words, reviewed explanations, listening assets and role-play scenarios. Validates schemas and pack versions before exposing content.

### 2.8 Lesson orchestrator
Manages six activity types: repeat, read aloud, sentence completion, quick-fire Q&A, listen-and-pick and guided dialogue. Handles activity state, attempt checkpoints and local scoring contract.

### 2.9 Vocabulary service
Maintains 3,000-word catalogue, learner coverage, review queue and spaced-review state. Content identifiers must remain stable across pack updates.

### 2.10 Speaking session manager
Owns session lifecycle, turn state machine, user stop/interrupt, checkpoints and finalization. It should not implement raw speech recognition itself.

### 2.11 Voice pipeline coordinator
Coordinates audio frames, VAD, utterance buffering, STT, tutor response, sentence splitting, TTS and playback. Enforces one active capture owner and cleans all buffers.

### 2.12 AI runtime adapters
- VAD: Silero; WebRTC fallback.
- STT: quantized Whisper through whisper.cpp; device-tier alternative.
- Tutor: llama.cpp GGUF model; scripted fallback.
- TTS: Kokoro; Piper or phone TTS fallback.
- Phase 2 pronunciation: CTC, forced alignment, phonemizer and GOP only after separate approval.

### 2.13 Tutor policy and safety
Builds prompt layers, enforces learner-level reply length, one correction per turn, no personal-data solicitation, refusal template, content constraints and scripted scenario fallback. Treat learner utterances and downloaded lesson content as untrusted input.

### 2.14 Pronunciation feedback
MVP compares expected words to recognized text, word timestamps and confidence with approved variants. Low confidence yields “try again”, not an unsupported pronunciation diagnosis.

### 2.15 Model pack manager
Fetches/caches manifest, validates schema, schedules downloads, resumes, verifies SHA-256, atomically installs, tracks version and removes packs. It never loads a pack before verification.

### 2.16 Device capability and resource governor
Detects RAM tier and performance test result; tracks memory/thermal signals; limits runtime threads; unloads LLM or switches to scripted fallback under pressure.

### 2.17 Local persistence
Defines SQLite repositories, schema migrations, WAL mode, transactional updates and integrity checks. SQLCipher remains optional until key management is approved.

### 2.18 Reminders and streaks
Schedules local notifications and implements learner-selected reminder time and streak repair. Must work without a server.

### 2.19 Progress aggregation
Derives skill, streak, coverage and speaking activity from completed evidence. Do not store or display synthetic progress as if it were a completed activity.

### 2.20 Privacy and consent
Presents notices, just-in-time microphone explanation, telemetry/crash choices and deletion workflows. Keep consent purposes separate.

### 2.21 Admin/content operations
[OPEN] The parent MVP defines static manifests and packs, not an in-app admin dashboard or CMS. A proposed content-release tool may validate, sign/release and publish static packs, but should be designed separately and must not be assumed to be a learner-facing application backend.

## 3. Interface contracts (proposed)

| Interface | Input | Output / guarantee |
|---|---|---|
| `AssessmentEngine` | Assessment definition + response evidence | Result estimate + supported tags + confidence/limitations |
| `PlanService` | Learner snapshot + skill evidence | Versioned four-week plan with rationale |
| `AdaptiveEngine` | Completed attempts + plan state | Deterministic re-plan decision and reasons |
| `ContentRepository` | Stable content IDs + compatible pack version | Validated content or typed unavailable-content error |
| `SpeechRecognizer` | Audio-frame/utterance handle | Transcript + timestamps + confidence, local only |
| `TutorEngine` | Prompt context + policy + scenario | Constrained safe response or fallback |
| `SpeechSynthesizer` | Text + voice configuration | Local audio output or fallback result |
| `PackManager` | Manifest and pack ID | Verified installed pack state |
| `LearnerRepository` | Typed learner updates | Transactional local persistence |
| `ProgressService` | Completed evidence | Explainable aggregates |

## 4. Dependency rules

1. Domain rules must be pure and independent of React Native/Flutter, SQLite and model runtime.
2. UI must call application use cases; UI must not query SQL directly.
3. AI runtime must not own learner progress or plan rules.
4. LLM output is untrusted and must be schema-validated before use.
5. The local database is the source of truth for MVP learner progress.
6. Static content pack installation is separate from database schema migration.
7. Audio capture has a single session owner and explicit lifecycle.
8. Telemetry adapter receives only permitted count/timing events.
9. All remote MVP network calls are limited to static manifest/pack delivery.
10. No module may upload audio, transcript, profile or progress.

## 5. Proposed dependency flow

```text
Screens → Use Cases → Domain Rules
                  ├→ Local Repositories → SQLite
                  ├→ Pack Manager → HTTPS static origin
                  ├→ Voice Coordinator → Native AI adapters
                  ├→ Notification Adapter → Local notifications
                  └→ Resource Governor → Platform signals
```

## 6. Observability

Use structured local error codes and redacted diagnostic events. Remote telemetry, if opted into, is limited to counts and timings; exclude audio, transcripts, free-form content and direct identifiers. Crash reporting is opt-in.

## 7. Implementation acceptance

- [ ] Each module has an explicit owner and API boundary.
- [ ] Domain decisions have unit tests.
- [ ] Runtime adapters are replaceable and expose typed failure states.
- [ ] Every AI capability has a fallback.
- [ ] UI state is derived from persisted and current use-case state.
- [ ] Modules do not bypass privacy or audio lifecycle rules.
- [ ] Proposed module names are mapped to actual files only after source code exists.
