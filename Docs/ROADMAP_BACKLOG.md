# SpeakBuddy — Roadmap Backlog

**Updated:** 2026-12-07 (BL-15 execution policy recorded)  
**Branch context:** `feat/android-frontend-foundation`  
**Purpose:** Capture future engineering work and external gates without expanding an active UI task silently.

## Priority and status legend

Use only: `NOT STARTED`, `IN PROGRESS`, `IMPLEMENTED — NOT VERIFIED`, `TESTED`, `BLOCKED`, `DEFERRED`.

## Product and device gates

| ID | Work item | Status | Dependency / notes |
|---|---|---|---|
| BL-01 | Run Android storage persistence and force-stop/relaunch QA | DEFERRED | Tracked in Docs/ANDROID_STUDIO_DEFERRED_WORK.md; resume when Android SDK/emulator or physical test device is available |
| BL-02 | Validate 16 kHz mono PCM capture on Tier L and Tier M devices | DEFERRED | Tracked in Docs/ANDROID_STUDIO_DEFERRED_WORK.md; requires two physical Android devices and measured capture metadata |
| BL-03 | Approve Android device/API and minimum RAM support matrix | DEFERRED | Requires measured Tier L/Tier M hardware results; record evidence under AND-09 in Docs/ANDROID_STUDIO_DEFERRED_WORK.md before product approval |
| BL-04 | Finalize age eligibility, child privacy and consent policy | BLOCKED | Product/legal approval; not inferred by frontend implementation |

## Speech and AI runtime

| ID | Work item | Status | Dependency / notes |
|---|---|---|---|
| BL-05 | Evaluate and integrate on-device VAD | NOT STARTED | Runtime Lab inference adapter; approved artifact and device benchmark |
| BL-06 | Evaluate Whisper.cpp / approved offline STT adapter | NOT STARTED | PCM gate, licensed pinned model, accuracy and latency evaluation |
| BL-07 | Integrate offline tutor LLM | NOT STARTED | Approved model/voice artifact, prompt/safety tests and Tier L memory budget |
| BL-08 | Integrate on-device TTS | NOT STARTED | Approved voice artifact and playback/device tests |
| BL-09 | Implement pronunciation feedback from reliable word timestamps/confidence | BLOCKED | Requires validated STT and evaluation dataset; avoid false corrections |
| BL-10 | Implement evidence-based diagnostic and conservative placement | BLOCKED | Requires speech pipeline, assessment rubric, confidence thresholds and validation |
| BL-11 | Implement production adaptive plan generation | NOT STARTED | Requires curriculum schema, diagnostic evidence and approved adaptation rules |

## Content and model packs

| ID | Work item | Status | Dependency / notes |
|---|---|---|---|
| BL-12 | Pin exact model artifacts, version, filename, byte size, SHA-256 and HTTPS source | BLOCKED | Artifact selection must precede downloads |
| BL-13 | Complete artifact/voice license and redistribution review | BLOCKED | Per-artifact legal approval required; Runtime Lab install gate must remain closed until approved |
| BL-14 | Validate resumable foreground downloader on Android and real host | DEFERRED | Native HTTP Range, redirect, process-restart and checksum checks are listed under AND-12 in Docs/ANDROID_STUDIO_DEFERRED_WORK.md |
| BL-15 | Decide background WorkManager transfer, pause/cancel and network preferences | IMPLEMENTED — NOT VERIFIED | ADR-015 records the API-aware policy: UIDT for long user-initiated transfers on API 34+, WorkManager for short/interruptible work and below-API-34 fallback, Wi-Fi/unmetered default, per-transfer mobile-data consent, one active transfer and explicit pause/resume/cancel. Native adapter/device verification is gated by BL-12/13/14 and the final pack contract. |
| BL-16 | Build reviewed curriculum/content pack and Hindi help content | NOT STARTED | Content IDs, editorial review and license/attribution |

## Platform expansion and non-MVP proposals

| ID | Work item | Status | Notes |
|---|---|---|---|
| BL-17 | Admin web console / content publishing system | DEFERRED | Not part of approved learner MVP; separate product/security approval |
| BL-18 | Remote accounts, authentication, cloud backup and sync | DEFERRED | Excluded from the current local-first MVP |
| BL-19 | Real-person rooms, matching, moderation and trust/safety | DEFERRED | Phase 3 |
| BL-20 | AI debate, group discussion, streaming captions and phoneme scoring | DEFERRED | Phase 2 |
| BL-21 | iOS parity | DEFERRED | After Android MVP stabilizes |

## Phase 2 product review

| ID | Work item | Status | Dependency / notes |
|---|---|---|---|
| BL-31 | Complete and sign off Phase 2 Debate/Group Discussion product, curriculum, safety and assessment review | IN PROGRESS | Review register prepared in `Docs/PHASE_2_DECISION_REGISTER.md`; approvals and MVP/device/runtime gates remain open. Do not begin production feature implementation until the required gates are signed. |

## Frontend follow-on work

| ID | Work item | Status | Notes |
|---|---|---|---|
| BL-22 | Add analytics/telemetry UI and event pipeline | DEFERRED | Only after opt-in, privacy and event-minimization decisions; no transcript/audio |
| BL-23 | Add local practice streak tracking and weekly missed-day recovery | TESTED | ADR-003; SQLite v4, approved-lesson attempt integration, Progress UI and recovery policy passed full Android CI in workflow 47629933249. Android migration/restart/timezone/TalkBack acceptance remains DEFERRED under AND-19. Sample previews are excluded. |
| BL-24 | Add learner export and deletion workflows | TESTED | ADR-004; versioned allowlisted JSON export, share preview, confirmation-gated deletion, reminder cancellation and transactional learner-row deletion passed full Android CI in workflow 47629933249. Android share-sheet/deletion/TalkBack acceptance remains DEFERRED under AND-20. Pack deletion is separate. |
| BL-25 | Tablet/foldable responsive navigation rail and master-detail layouts | TESTED | Phone bottom tabs, 768dp+ navigation rail, 1024dp+ vocabulary master/detail, responsive width helpers and route behavior passed workflow 47629933249. Physical fold/unfold, split-screen, TalkBack and font-scale acceptance remains DEFERRED under AND-21. |
| BL-26 | Visual regression and automated UI test harness | TESTED — BROWSER E2E SCOPE | Playwright workflow 47658076938 passed Expo web export, Welcome/Privacy axe scans, five-question onboarding, diagnostic deferral, all five learner tabs, local profile read/edit/save/cancel, accessible-control and responsive overflow checks. Screenshot artifact 15991590588. Pixel-diff baselines are not implemented; native Android process-restart and device acceptance remain separate. |
| BL-27 | Android device, native SQLite, accessibility and Runtime Lab native acceptance | DEFERRED | See Docs/ANDROID_STUDIO_DEFERRED_WORK.md; source development and CI continue independently |
| BL-53 | Add device-local learner session resume, sign-out and protected-route enforcement | TESTED — AUTOMATED CI | SQLite v6 session marker; transactional onboarding activation; Welcome resume; confirmation-gated sign-out; protected-route enforcement. Backend regression [48277801131](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48277801131) and Android foundation [48277801347](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48277801347) completed SUCCESS. Android debug APK artifact `16271930533` (59,667,013 bytes; SHA-256 `388c4c4d3ddd960734e115228482931532e9bc1940ec11d461fb11dfe124ca07`). Not remote authentication or shared-device security; physical-device/TalkBack acceptance remains open. |

## Backlog policy

- Do not silently pull backlog work into the active branch checklist.
- Promote a backlog item to a branch task only when the current dependency and acceptance criteria are clear.
- Product/legal approvals remain explicit; code presence does not imply approval.
- Never claim runtime/device/accuracy verification based only on source code or CI compilation.
- Android Studio/emulator/physical-device gates are listed in Docs/ANDROID_STUDIO_DEFERRED_WORK.md and do not stop source-side implementation.


## Content validation infrastructure

| ID | Work item | Status | Dependency / notes |
|---|---|---|---|
| BL-28 | Review CONTENT-01 content validator/preflight edge cases against an approved content schema and editorial policy | NOT STARTED | The current Educational Content Library Specification is proposed v0.1; do not treat its proposed fields/numbers as approved |
| BL-29 | Author and editorially review the first real MVP content corpus and provenance records | NOT STARTED | Requires academic/editorial review, licensing evidence and versioned source records |
| BL-30 | Approve pack release governance and connect validated packs to a publisher/downloader/installer | BLOCKED | Current CONTENT-01 returns pack-build readiness only; release/install semantics, artifact rights and distribution policy require approval |
| BL-32 | Add durable local lesson-attempt event and snapshot persistence | TESTED | FE-19 repository, application service and sample lesson-player integration added with repository/application regression suites. Latest source adds activity-order guards and simulated interruption recovery coverage; Workflow 47497933446 passed the full configured CI and Android build. Android process-restart verification remains a device gate |
| BL-33 | Expose unfinished sample lesson and resume action on Learn dashboard | TESTED | FE-20 adds a safe read-only resume summary and Learn dashboard card. Application and UI contract tests are registered; verified in workflow 47497933446. Physical SQLite restart remains AND-06/AND-07 |
| BL-34 | Allow learners to explicitly end an unfinished sample lesson attempt | TESTED | FE-21 adds a confirmation-gated abandonment action, terminal local lifecycle event and safe new-attempt behavior. Service/UI tests and the Android foundation CI passed in workflow 47497933446; device SQLite lifecycle remains AND-06/AND-07 |

| BL-35 | Show a read-only history of local sample lesson activity in Progress | TESTED | FE-22 projects only lesson/activity labels, lifecycle status, completed/total preview counts and last-activity date. No response content, assessment result, mastery or CEFR value is exposed. Full CI including APK build passed in workflow 47497933446; Android SQLite restart remains a device gate. |

| BL-36 | Refresh local sample activity history whenever the learner returns to the Progress tab | TESTED | FE-23 refreshes the existing bounded SQLite history query on tab re-entry; the initial mount uses the normal async-resource load. Workflow 47501072448 passed the full configured regression suite, TypeScript, ESLint, Android/web exports, Prebuild, native autolinking, Gradle APK assembly and artifact upload. Physical-device SQLite restart remains AND-06/AND-07. |
| BL-37 | Validate persisted local lesson-attempt snapshots before application/UI use | TESTED | FE-24 strict snapshot validation, lifecycle receipt replay, safe DATABASE_CORRUPT errors and non-destructive repository tests passed in workflow 47522196911; Android debug APK uploaded as artifact 15934491435. Device QA remains deferred. |


## Async-resource error handling

| ID | Work item | Status | Notes |
|---|---|---|---|
| BL-38 | Preserve safe async-resource errors and prevent retry affordances for terminal local-history corruption | TESTED | FE-25 safe immutable error-envelope propagation, raw-exception redaction and corruption-aware Progress retry policy passed focused/full CI. Workflow 47524747556 SUCCESS; APK artifact 15935213691 uploaded. Physical-device acceptance remains deferred. |
| BL-39 | Validate persisted learner-profile rows before application use | TESTED | FE-26 strict runtime row validation, safe DATABASE_CORRUPT mapping and non-destructive repository reads passed focused/full CI. Workflow 47527286422 SUCCESS; APK artifact 15935564896 uploaded. Physical-device QA remains deferred. |
| BL-40 | Complete Practice skill routes and Pack Manager visual/interaction experience | TESTED | FE-UX-06 routes refactored and covered by focused contract tests; workflow 47528920172 SUCCESS with Android APK artifact 15937061430. Physical visual/TalkBack/font-scale QA remains deferred. |
| BL-41 | Complete Welcome, Privacy, five-step Onboarding and Diagnostic learner journey | TESTED | FE-UX-07 verified by workflow 47543376464, including full regressions, native APK assembly and artifact upload; physical-device acceptance remains deferred. |
| BL-42 | Complete Android hardware-Back and lesson pause/exit navigation | TESTED | FE-UX-08 verified by workflow 47543376464, including Back and lesson pause/exit contracts plus native APK packaging; physical-device acceptance remains deferred. |
| BL-43 | Protect learner routes and preserve safe deep-link destinations through first launch | TESTED | FE-UX-09 verified by workflow 47543376464, including allowlist/route guard regressions and native APK packaging; physical deep-link cold-start acceptance remains deferred. |
| BL-44 | Add the opt-in device-local daily practice reminder | TESTED | FE-UX-10 source and all configured regression/build steps passed workflow 47547477986; APK artifact 15945285473 uploaded. Physical Android notification delivery, lifecycle, tap and accessibility checks remain DEFERRED under AND-18a–AND-18g. |

| BL-45 | Allow learners to edit device-local learning preferences safely | TESTED | FE-UX-14 five-step editor, allowlist validation, atomic SQLite update, rollback, onboarding/diagnostic preservation, save/cancel and route contracts passed workflow 47629933249. Android keyboard/navigation/TalkBack/large-font acceptance remains DEFERRED under AND-22. |

| BL-46 | Add automated WCAG 2.2 A/AA browser audits for Welcome and Privacy journeys | TESTED | Axe scans for WCAG 2.0/2.1/2.2 A/AA and responsive browser checks passed workflow 47635194308; screenshot artifact 15980893471 uploaded. Light-theme nested-card contrast tokens and regression coverage corrected. Android TalkBack/large-font/device acceptance remains DEFERRED. |
| BL-47 | Strengthen shared UI accessibility contracts and scan expanded Welcome states | TESTED | Shared-component accessibility contracts, expanded Welcome browser axe scans and Android source regressions passed. Workflow 47668675021 completed SUCCESS and uploaded Android artifact 15996204278. Android TalkBack, focus order and large-font acceptance remain DEFERRED as device gates. |
| BL-48 | Stabilize NativeWind web theme, SQLite v3 startup schema and first-launch route/profile refresh | TESTED | NativeWind class dark mode, executable SQLite schema migration test, structured onboarding route params, mounted root-stack access guard and Profile focus refresh passed browser E2E and Android foundation workflow 47668675021. Physical Android migration/restart/accessibility acceptance remains DEFERRED. |
| BL-49 | Complete device-local System/Dark/Light appearance preference and automated accessibility acceptance | TESTED | SQLite v5 persistence/provider/Settings, all enum contracts, browser Dark/Light/System behavior, rendered surfaces, reload persistence and accessibility checks passed. Android workflow 47668675021 completed SUCCESS with APK artifact 15996204278. AND-23 OS theme, restart, TalkBack and large-font acceptance remains DEFERRED. |
| BL-50 | Extend rendered accessibility and responsive acceptance to remaining existing learner routes | TESTED | Browser workflow 47664391334 passed the 23-route phone matrix, six wide-route checks and the interactive Grammar radio assertion. Extended browser workflow 47668615698 also passed the new Debate/GD routes with axe WCAG 2.2 A/AA, runtime and overflow checks (artifact 15995532854). Android workflow 47668675021 completed SUCCESS and uploaded artifact 15996204278. Device TalkBack/font-scale checks remain DEFERRED. |
| BL-51 | Add Debate and Group Discussion text-only UI prototypes | TESTED | Practice entry cards, protected Debate and Group Discussion routes, overview/briefing/session/pause/resume/summary flows and temporary-response clearing passed browser workflow 47668615698 (axe WCAG 2.2 A/AA, runtime and overflow; artifact 15995532854) and Android workflow 47668675021, which passed the full registered tests/exports and uploaded APK artifact 15996204278. This tests the text-only UI prototype only; production Phase 2 AI, topics, assessment, licences and policy approvals remain open under BL-20/BL-31. |

| BL-52 | Run full responsive accessibility matrix for every learner route | TESTED | Browser workflow 47673221408 completed SUCCESS (12/12 steps) on commit bd2dfd4386aa246606cd4dfca7bac2013edd9284. All 25 learner routes passed at 360×800, 390×844, 768×1024 and 1280×900 (100 route/viewport combinations), with axe WCAG 2.2 A/AA, runtime and horizontal-overflow checks. Screenshot artifact speakbuddy-web-ui-smoke ID 15997474099 (2,756,600 bytes). Physical Android/TalkBack/foldable acceptance remains separate. |

| BL-54 | Reconcile current-lockfile npm advisories and prepare Expo SDK 54-compatible dependency remediation | NOT STARTED | CI locked-dependency install run [48609348871](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48609348871) reported 30 advisories (23 moderate, 6 high, 1 critical); package.json/package-lock.json were unchanged through the 10 Dec task checkpoint. Re-run npm audit against the committed lockfile, identify advisory IDs and direct/transitive paths, verify production reachability, and test only SDK 54-compatible changes in an isolated candidate. Do not use npm audit fix --force, broad unverified overrides or promote a candidate without full CI. See DEPENDENCY_SECURITY_AUDIT.md. |

## Backend engineering workstream

| ID | Work item | Status | Dependency / notes |
|---|---|---|---|
| BE-01 | Harden SQLite schema-version handling and migration acceptance | TESTED | Commit 736a029c06fdc7d48fef2ec19dabded96b1202da; Android workflow 47676326590 passed all 74 steps, including migration tests, full registered regressions, Android/web exports, Prebuild, native autolinking, APK assembly and artifact upload. Physical-device SQLite migration/restart remains a separate deferred gate (50-task tracker Task 02). |
| BE-02 | Approve the canonical content schema, editorial states and required metadata | BLOCKED | Educational Content Library Specification remains proposed; requires explicit owner and curriculum/editorial approval. |
| BE-03 | Build deterministic content import, validation and pack-build pipeline | BLOCKED | Requires BE-02, real reviewed content, provenance and redistribution rights. |
| BE-04 | Implement local repositories over approved installed content packs and replace demo-backed content reads | BLOCKED | Requires approved content schema, validated pack and reviewed starter corpus. |
| BE-05 | Implement diagnostic evidence collection and placement evaluator | BLOCKED | Requires approved rubric/confidence policy, teacher calibration data and validated on-device speech recognition. |
| BE-06 | Implement explainable four-week plan generation and adaptive replanning | BLOCKED | Requires approved curriculum/competency mapping, placement evidence and accepted deterministic rules. |
| BE-07 | Populate Core-3000 vocabulary and persistent review/retention state | BLOCKED | Requires curated corpus, editorial review, rights/provenance and approved review policy. |
| BE-08 | Integrate production VAD, STT, on-device tutor LLM and TTS | BLOCKED | Requires pinned licensed runtime/model artifacts, speech evaluation and Tier L/Tier M benchmark evidence. |
| BE-09 | Implement static manifest retrieval, resumable download, hash verification and atomic pack install | BLOCKED | Requires final manifest contract, real pack metadata, approved HTTPS origin, rights and install/recovery decisions. |
| BE-10 | Production Debate / Group Discussion AI and assessment | DEFERRED | Phase 2; remain gated by the separate decision register and product/curriculum/privacy/assessment/runtime sign-offs. |

See `Docs/BACKEND_IMPLEMENTATION_PLAN.md` for sequencing and definition of done. These IDs do not authorize overriding a blocked product or legal decision.
