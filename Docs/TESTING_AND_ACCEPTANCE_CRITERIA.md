# SpeakBuddy — Testing Strategy and Acceptance Criteria

**Status:** [PROPOSED] test plan grounded in the parent pack; native runtime results must be recorded separately from CI unit-test results.

## 1. Quality goals

- Correct, evidence-aware placement and feedback.
- Reliable local learning progress and recovery.
- Offline operation after pack installation.
- Safe audio lifecycle and no audio/transcript network leakage.
- Usable performance on supported low-end Android devices.
- Deterministic adaptive decisions.
- Accessibility for core journeys.
- Valid, licensed model/content artifacts.

Parent-pack latency, crash-free and model-accuracy figures are provisional targets until measured.

## 2. Test pyramid

| Level | Coverage |
|---|---|
| Unit | Domain rules, assessment scoring, adaptation triggers, vocabulary scheduling, validation, shared route guards and state machines |
| Component | Navigation guards, activity controls, audio states, pack status, permission messaging |
| Integration | SQLite transactions/migrations, native repository persistence, process-restart recovery, native adapters, pack download/verify/install, notification scheduler |
| End-to-end | First launch, onboarding, placement, plan, lesson, talk, review, progress and deletion |
| Device/system | Android versions, RAM tiers, process death, interruptions, thermal/memory pressure, audio routes |
| Security/privacy | Network inspection, malformed packs, prompt injection, telemetry consent, log redaction |
| Accessibility | TalkBack, font scaling, contrast, touch targets, captions and motion |
| Linguistic/model QA | Indian-accented learner audio, teacher-rated feedback, tutor quality and TTS clarity |

## 3. Critical acceptance scenarios

### Activation and onboarding
- Five answers persist across app kill.
- Incomplete answers are not silently submitted.
- Onboarding resumes at the first unanswered required question.
- Shared route resolver sends a new learner to Welcome, an incomplete learner to Onboarding, a completed learner to Diagnostic until deferral, and a deferred learner to Learn.
- The learner-tab guard blocks incomplete profiles.
- Mic prompt appears only when the first speaking activity begins.
- Learner can understand privacy/local-processing notice.
- First spoken sentence activation is measured against the stated two-minute target.

### Native storage QA harness
The development-only route Me → Open local storage checks must run on an Android development build. It uses speakbuddy-native-qa.db, a separate persistent database containing synthetic data, and runs the same repository implementation as the production learner profile without touching speakbuddy.db.

The harness checks:
- Save and restore an incomplete draft.
- Reject onboarding completion when required answers are missing.
- Persist all five answers and the completion flag.
- Resolve the completed profile to Diagnostic before deferral.
- Persist diagnostic deferral and resolve to Learn.
- Use the same tab-access guard as the tab layout.

For process-restart acceptance, complete one run, force-stop the Android app from system settings, relaunch, and open the QA screen again without Fast Refresh. Only report restart success if the prior runtime checkpoint differs and the completed/deferred synthetic learner profile remains in the test database. The test harness is not considered passed until this manual Android check has been executed and recorded.

### Android speech input feasibility (development-only spike)
The route Me → Open speech input feasibility must run on a rebuilt Android development client. It requests `RECORD_AUDIO` only after an explicit tap and captures at most five seconds using the local Android AudioRecord module.

Acceptance for each tested device:
- Requested and reported sample rate is 16,000 Hz.
- Mono, 16-bit PCM input is initialized.
- At least one complete 480-sample / 30 ms frame is read.
- A full-duration run has no partial trailing samples.
- The audio input is released on duration completion and explicit stop.
- App backgrounding and route unmount stop the capture.
- Permission denial does not start AudioRecord.
- No raw audio file is created; raw PCM is not returned to JavaScript or transmitted.

Run on one physical Tier L device and one physical Tier M device. Record model, Android version, RAM tier and numeric capture metadata, not spoken content. An emulator may test permission UI and module availability, but it does not prove device microphone quality or performance.

The spike is not a speech-recognition test. No VAD, STT, transcription, learner score or CEFR placement is expected at this stage. A passing native build alone does not satisfy the physical-device acceptance criteria.

### Diagnostic
- Three-minute assessment can complete offline with required packs.
- Result is A1–B2 only when evidence supports it.
- Low confidence does not create false weak-area tags.
- Interrupted attempt resumes safely or restarts with clear explanation.
- Teacher comparison uses a controlled, consented evaluation set.

### Learning plan and lessons
- Plan covers four weeks and every card has a rationale.
- Six activity types load their correct content and scoring path.
- Completed activities persist exactly once.
- Three consecutive failures trigger the defined re-plan path.
- Weekly re-plan is deterministic and explainable.

### AI Talk and speech
- Pipeline follows Idle → Listening → Endpointing → Transcribing → Thinking → Speaking → Listening.
- A1–A2 tutor replies use one or two short sentences.
- Maximum one correction per turn.
- Low STT confidence causes repeat prompt, not false negative feedback.
- Half-duplex is enforced without headset.
- User stop, route leave, interruption and exception close mic and clear buffers.
- Every model failure reaches a scripted/TTS fallback.

### Packs/offline
- Manifest cache works offline.
- Download resumes after network loss and process death.
- Hash mismatch prevents install and retries once.
- Install is atomic.
- App works in airplane mode for all MVP features once required packs are installed.
- Pack deletion does not erase learner progress.

### Privacy/security
- Network capture shows no audio, transcript or learner progress upload.
- Telemetry opt-out is effective.
- Crash data is redacted and opt-in.
- Deep links cannot bypass permissions/consent or grant admin access.
- Prompt injection, unsafe replies and personal-data solicitation test cases pass.
- License inventory is complete before release.

### Recovery
- Process killed during every major transaction.
- Device storage exhausted during download.
- Model unload under memory pressure.
- Thermal-throttle test.
- SQLite migration interrupted.
- Corrupt database does not trigger silent destructive reset.
- Duplicate taps never grant duplicate completion credit.

## 4. Device test matrix

Test representative real devices, not emulators alone.

| Class | Minimum coverage |
|---|---|
| Tier L | 4 GB RAM or less, older supported Android, constrained storage |
| Tier M | Around 6 GB RAM, common mid-range hardware |
| Tier H | 8 GB+ RAM, modern hardware |
| Audio | Built-in mic/speaker, wired headset, Bluetooth headset where supported |
| Connectivity | Wi-Fi, slow mobile data, packet loss, airplane mode, reconnect |
| Lifecycle | Background, screen lock, incoming call, app kill, reboot |
| System | Low storage, thermal warning, memory pressure, permission revocation |

Exact Android version/device support list remains [OPEN] and must be approved before release.

## 5. Fixed regression assets and gates

Parent pack proposes a fixed suite of 200 prompts and 100 audio clips after model or prompt changes. Dataset licensing and consent must be verified.

Provisional model gates from parent pack (not yet measured):
- WER ≤20% on A2+ samples.
- Target-word recall ≥90%.
- Confidence threshold with 80% precision.
- Tutor quality mean ≥4/5.
- Zero unsafe replies in fixed suite.
- False correction <3%.
- TTS clarity ≥4/5.
- Phase 2 pronunciation correlation ≥0.6.

Do not report these as achieved until a reproducible evaluation run produces results and reviewer approval.

## 6. Test data governance

- Use synthetic/fabricated profiles for routine tests.
- Evaluation audio must be consented and access-restricted.
- No production learner audio/transcript in CI.
- Track dataset source, license, consent, label method and deletion obligations.
- Keep test snapshots free of personal identifiers.

## 7. Release gates

1. Product requirements and open decisions approved.
2. Android device matrix and supported tier minimum approved.
3. All P0/P1 correctness, recovery, privacy and safety tests pass.
4. Audio never leaves device verified in network capture.
5. No critical accessibility issue in core flows.
6. Model/content/runtime licensing verified.
7. Installation and pack download recovery pass.
8. No known data-loss issue.
9. Provisional performance targets either met or explicitly accepted with user-facing fallback.
10. Legal/privacy age policy and notices approved.

## 8. Definition of done for every feature

- User story and acceptance criteria approved.
- Loading, empty, error, offline and permission states implemented.
- Unit and integration tests added.
- Accessibility semantics and TalkBack checked.
- Privacy implications reviewed.
- Logs/events are redacted and minimized.
- Process-death/retry behavior tested where persistence/network/runtime is involved.
- No hidden backend dependency introduced.


---

## 9. Current feature-branch verification record — 4 December 2026

**Branch:** `feat/android-frontend-foundation`  
**Code commit:** `999ce5a3085cf6abfcc63e4a1957d6ffead07640`  
**Workflow conclusion:** SUCCESS; debug APK artifact uploaded  
**Artifact:** speakbuddy-android-debug — 58,903,665 bytes  
**Workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47345313357

The current workflow has passed:

- Expo Doctor, TypeScript and ESLint.
- Onboarding and navigation-guard regression suites.
- FE-UX-03 learner experience, FE-UX-04 Practice experience and FE-UX-05 learner evidence/Profile/Settings contracts.
- Deterministic demo learning, practice, grammar, vocabulary and progress tests.
- Local profile presentation and learner pack availability suites.
- Shared accessibility and layout/interaction contract suites.
- Presentation/Application dependency-boundary and typed Result/error tests.
- Expo Router route registry, theme contrast and design-system contracts.
- Android and web JavaScript bundle exports.
- Android SDK/toolchain setup, Expo Prebuild and SpeakBuddyAudio autolinking.

**Completed:** Android Gradle debug APK assembly and artifact upload both succeeded. This is CI packaging evidence, not physical-device installation evidence.

### Manual/system gates — still open

- [ ] Physical Android install, cold launch and route navigation.
- [ ] TalkBack focus order, group announcements, state announcements and action labels.
- [ ] System font scale up to 200% across all routes with no clipped or inaccessible content.
- [ ] Light/dark visual contrast checked on actual composited surfaces, not only base semantic tokens.
- [ ] Reduced-motion behaviour checked with Android system preference enabled.
- [ ] Keyboard overlap, Back navigation, top/bottom safe areas and resize behaviour checked on device.
- [ ] Synthetic SQLite process restart and database recovery test completed.
- [ ] Offline, low-storage, permission-denied and app lifecycle checks.
- [ ] Native audio capture on representative Tier L and Tier M hardware (separate feasibility gate).
- [ ] Privacy/network inspection confirms no audio/transcript leakage.

Follow Docs/ANDROID_STUDIO_DEFERRED_WORK.md when Android hardware is available, using Docs/ANDROID_DEVICE_ACCEPTANCE_RUNBOOK.md for execution. Automated source checks and APK compilation do not replace TalkBack or physical-device acceptance.


## 10. Application boundary and async resource verification — 4 December 2026

**Source commit:** `ca46cde6df9f319d0259754d609afa3a1c1b0475`  
**Workflow:** https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47333659567

Passed: Expo Doctor, TypeScript, ESLint, onboarding/navigation/learning/practice/grammar/vocabulary/progress/profile/pack tests, accessibility/layout contracts, Presentation/Application dependency boundary, typed Result/error tests, route registry, theme contrast, Android and web bundle exports, Android SDK/toolchain, Expo Prebuild and SpeakBuddyAudio autolinking.

Still running at documentation update: Android Gradle debug APK assembly. Artifact upload is pending. Physical-device acceptance remains separate and open.
