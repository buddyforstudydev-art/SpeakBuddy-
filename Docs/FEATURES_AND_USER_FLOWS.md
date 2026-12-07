# SpeakBuddy — Features and End-to-End User Flows

**Status:** [PROPOSED] implementation contract grounded in parent requirements  
**Scope:** MVP with Phase 2/3 boundaries. See companion page-level specification for UI element detail.

## 1. Feature inventory

| Feature | MVP behaviour | Explicit exclusions |
|---|---|---|
| Onboarding | Five answers: goal, deadline, daily minutes, native language, comfort | Mandatory remote account |
| Placement | Three-minute spoken test; A1–B2 estimate and weak-area tags only when supported by evidence | Claiming exact proficiency from insufficient speech |
| Plan | Personalized four-week plan; explain why each lesson is suggested; weekly re-plan | Cloud sync |
| Lessons | Repeat, read aloud, sentence completion, quick-fire Q&A, listen-and-pick, guided dialogue | Social classroom |
| AI Talk | Free talk and role-play; hands-free local speech pipeline | Cloud AI or audio upload |
| Pronunciation | Word-level feedback using STT timestamps/confidence and accepted variants | Accent reduction or phoneme scoring |
| Vocabulary | 3,000-word system, coverage meter, spaced review | Unsupported vocabulary claims |
| Adaptation | Weekly and after three consecutive failures on a skill | Opaque unconstrained ranking |
| Packs | Download, resume, verify SHA-256, atomic install, delete | Unverified model execution |
| Reminders | Local reminders and streak repair | Server push dependency |
| Progress | Skill, streak, vocabulary coverage and real speaking activity | Public leaderboard |
| Offline | Every MVP feature works in airplane mode after necessary packs are downloaded | Cloud-dependent core loop |

## 2. First-launch journey

**Trigger:** first app launch.

1. Show welcome and core value: private, supportive speaking practice.
2. Present privacy notice and explain that AI inference is on-device and audio does not leave the phone [SOURCE].
3. Do not request microphone permission yet.
4. Collect five onboarding answers in sequence: learning goal, deadline, daily minutes, native language, speaking comfort.
5. Validate required answers inline; preserve completed answers if app closes.
6. Explain the three-minute diagnostic and that the result is an estimate, not a formal certification.
7. At the first spoken task, show a microphone rationale screen, then request OS permission.
8. Run the spoken assessment with progress indication and accessible captions/instructions.
9. On completion, compute level A1–B2 and weak-area tags only when evidence supports them.
10. Generate the four-week local plan and a rationale on every lesson card.
11. Recommend packs based on device tier and learner need; download is optional/resumable.
12. Route to Today and show the smallest useful first action so the user can speak a sentence quickly.

**Success:** learner reaches their first spoken sentence within two minutes as the product activation goal. This is a target, not a measured result.

## 3. Returning learner journey

1. Load local profile and current plan from SQLite.
2. Resolve any pending local migration before rendering editable progress.
3. Check cached manifest and installed pack metadata without blocking access to local content.
4. Show Today with next recommended activity, due vocabulary and recent progress.
5. Keep offline mode fully functional.
6. If plan is due for weekly review, run deterministic local re-planning and record the plan version/reason.

## 4. Lesson journey

1. Learner opens a lesson card.
2. Lesson detail shows objective, expected practice and required content availability.
3. Start validates that content and any required model are installed.
4. Lesson Orchestrator loads activity instructions and creates a local attempt/checkpoint.
5. Run the lesson's six possible activity types as authored:
   - Repeat: listen, capture repetition, evaluate with permitted feedback.
   - Read aloud: present text, capture speech, compare recognition.
   - Sentence completion: accept validated response and give feedback.
   - Quick-fire Q&A: short prompt and response sequence.
   - Listen-and-pick: play audio, accept selected answer.
   - Guided dialogue: scaffolded conversational turns with fallback.
6. Each attempt logs score, duration and error tags as required by the parent PRD.
7. Show one useful correction at a time; do not overwhelm beginner learners.
8. Save progress transactionally after each completed activity.
9. Show lesson summary and next recommended action.
10. If the app is killed, restore the last committed checkpoint and never count an incomplete activity as completed.

## 5. AI Talk journey

1. Learner chooses Free Talk or Role-play.
2. App checks model availability, memory tier, temperature and audio route.
3. Show a concise reminder that speech is processed on-device.
4. Request microphone permission if not previously granted.
5. Learner explicitly starts the session.
6. Pipeline: microphone → noise/echo handling → 16 kHz mono frames → VAD → utterance buffer → STT → tutor LLM → sentence splitter → TTS → speaker.
7. Use turn states: Idle → Listening → Endpointing → Transcribing → Thinking → Speaking → Listening.
8. End-of-speech silence: 800 ms A1–A2; 600 ms B1+; learner may tap to finish.
9. Without headset, use half-duplex; only allow barge-in with headset or confirmed echo cancellation.
10. Tutor replies in one or two short sentences at A1–A2 and corrects at most one item per turn.
11. Low STT confidence triggers a repeat request, not a false correction.
12. If model latency or memory is unacceptable, reduce response length or switch to scripted dialogue.
13. On end, run deeper session analysis once; present concise feedback and target words.
14. Clear temporary audio after processing/cancellation; do not upload audio/transcripts.

## 6. Vocabulary and review journey

1. Vocabulary home shows overall coverage against the 3,000-word system.
2. Review list is generated from due local review records.
3. Present a word, meaning, usage and appropriate practice cue from approved content.
4. Capture learner answer and update spaced-review schedule according to the approved learning specification.
5. If no words are due, show an empty state and suggest a lesson rather than manufacturing due work.
6. If vocabulary pack is missing, show download state and preserve the review queue.

## 7. Progress and adaptive planning

1. Aggregate completed lesson attempts, speaking activity and vocabulary reviews locally.
2. Separate observed evidence from estimated CEFR level and self-reported comfort.
3. Show skill progress with evidence/date; avoid fake precision.
4. Re-plan weekly.
5. Re-plan after three consecutive failures on a skill.
6. Show what changed and why; preserve previous plan history if required by approved data policy.
7. Do not claim causation or fluency improvement solely from app opens or streak days.

## 8. Pack download journey

1. Read cached manifest, then refresh when network is available.
2. Validate manifest schema/version and allowlisted origin.
3. Calculate required pack set for device tier and selected features.
4. Explain size and network preference before large downloads.
5. Queue download; persist progress and byte-range state.
6. Resume after network loss or process death.
7. Verify SHA-256 before install.
8. Atomically move verified artifact into pack store and update SQLite metadata.
9. On mismatch, delete and retry once; after second failure show recoverable error.
10. Deleting a pack does not silently delete learner progress; warn when it removes a capability.

## 9. Permission and recovery journeys

| Situation | Expected flow |
|---|---|
| Mic denied | Explain settings path; offer typing/skip where supported; no repeated prompt loop |
| Mic revoked mid-session | Stop capture, clear buffers, save checkpoint, show state |
| No network | Use cached manifest and local packs; defer refresh |
| Storage low | Show required/free space and smaller tier option if available |
| Device too weak | Choose supported tier and scripted fallback |
| Thermal pressure | Reduce threads/response complexity; suggest break |
| Low recognition confidence | Ask learner to repeat; after two tries offer typing/skip |
| LLM failure | Retry once within budget, then scripted dialogue |
| App killed | Resume from last completed turn/activity checkpoint |
| Database issue | Stop unsafe writes and offer recovery path without destructive reset |
| Pack corruption | Quarantine, retry once, report error |

## 10. Phase boundaries

- [M] Offline local learner, diagnostic, four-week plan, lessons, AI Talk, word-level pronunciation, 3,000-word vocabulary, adaptation, packs, reminders and progress.
- [2] B1 AI debate/group discussion, phoneme-level pronunciation and streaming captions as defined by source pack.
- [3] Real-person rooms, matching/signaling, moderation and required trust/safety service.

## 11. Flow completion criteria

- [ ] No core MVP feature requires a live application backend.
- [ ] App works in airplane mode after packs are installed.
- [ ] Audio stays on device and is deleted after temporary processing.
- [ ] Every generated response has a safe scripted fallback.
- [ ] Incomplete work resumes from a durable checkpoint.
- [ ] Adaptation has deterministic, explainable triggers.
- [ ] Every learner-facing flow handles permission denial, offline and low-resource states.
- [ ] No mandatory login/admin workflows are shipped until their [OPEN] decisions are approved.


---

## 12. Current feature implementation boundary — 4 December 2026

The flows in Sections 2–9 describe intended MVP product behaviour. The table below records what is implemented on feat/android-frontend-foundation and must be used when describing the current build.

| Feature flow | Current branch implementation | Not yet implemented |
|---|---|---|
| First launch | Welcome, current-build privacy notice, five saved onboarding answers, local SQLite profile, diagnostic deferral | Active microphone assessment, CEFR placement and generated plan |
| Today / Path / Plan | Today reads saved daily goal; fixed four-week sample outline and authored lesson reasons | Personalized/adaptive plan and installed curriculum |
| Lesson | Lesson detail and six preview activity patterns; text-only sample summary | Production lesson content, speech activities, durable attempts/checkpoints and validated scoring |
| Practice / AI Talk | Separate Free Talk and Role-play entries with fixed scripted scenarios and temporary text session | VAD/STT/LLM/TTS, microphone session, live AI reply and learner feedback |
| Vocabulary | Searchable small sample catalogue and word detail | Approved Core-3000 catalogue, audio and spaced-review scheduling |
| Progress | Skill areas and not-yet-measured states | Streaks, skill metrics, CEFR estimates and evidence-backed history |
| Profile / Settings | Device-local profile summary and five-step preference editor; saved edits preserve onboarding/diagnostic state. Grouped Settings exposes persisted System/Dark/Light appearance, system font/reduced-motion, local reminders and privacy controls. The appearance preference is a separate app setting, not learner progress. | Automatic plan regeneration is intentionally not performed; a future production planner needs an explicit rebuild action. Remote accounts remain out of scope. |
| Packs | Learner-facing availability inventory | Production registry, verified lesson-pack installation and approved model downloads |

### Required copy and data rules

- Fixed lesson, vocabulary and role-play examples remain labelled as preview/sample content.
- Typed responses in sample activities and conversations are temporary component state; they are not uploaded, persisted, assessed or counted as progress.
- Do not present the fixed four-week outline as a generated personalized plan.
- Do not show due-word counts or review dates until a spaced-review engine exists.
- Do not display skill percentages, CEFR level, streaks or mastery before verified local evidence exists.
- Do not expose model install/download controls until exact artifact metadata, integrity verification and redistribution approval pass.


## 13. Frontend pathway coverage update — 4 December 2026

- Practice is organized into Speaking (Free Talk and Role-play) and Language Skills (Grammar in Use, Listening, Pronunciation).
- Grammar currently has a deterministic three-question sample flow with explanation. The sample does not write learning progress.
- Listening and Pronunciation routes have truthful unavailable/readiness states until reviewed offline audio and the approved word-level speech runtime are integrated.
- Vocabulary review now has a five-word sample flow with reveal, next and finish states. It is not a due-review queue and does not write mastery or dates.
- These are UI/interaction previews where the real content/runtime service is absent. Production integrations and release gates are listed in `FRONTEND_COMPLETION_MATRIX.md`.


## 14. Local learner profile preference editing — 6 December 2026

- Profile and Settings → Learning open the same five-step editor for goal, optional goal detail, timeline, daily minutes, native language and self-reported speaking comfort.
- Existing values are loaded into the form; navigation/back before Save discards only the draft in screen memory.
- Save validates values against the current onboarding option sets and updates the existing learner row in one SQLite transaction.
- The update does not write onboarding completion markers or diagnostic status. It does not assign a CEFR level or rerun placement.
- The current four-week plan is a sample outline and does not change when profile preferences are edited. A future approved adaptive planner must offer an explicit, separate rebuild action.
- The editor returns to the route from which it was opened. A failed write preserves the previous profile and keeps the learner on the editor with a retryable message.


## 15. Responsive vocabulary master/detail — 6 December 2026

- On compact phone windows (<1024dp), the Words catalogue remains a list that opens the dedicated /word/[wordId] detail route.
- At 1024dp and wider, the Words tab becomes a two-pane workspace: sample word list on the left and the selected word's meaning, example and learning hint on the right.
- The learner can select another word in place; the selected state is accessible. The full detail route remains available from the detail panel.
- Search and empty states remain consistent. Selection falls back to the first filtered word if the active selection is no longer in the result set.
- This is a presentation change only; no review, pronunciation, progress or mastery is saved.



## 16. Combined frontend implementation and CI status — 6 December 2026

- FE-UX-11–FE-UX-15 are implemented and passed their registered automated tests on branch head `6ef917367e80e6e62f4523f945af4458fa145bf1`; Android workflow 47629933249 passed including debug APK assembly and upload.
- Browser smoke workflow 47629933155 passed DB-independent Welcome/Privacy and responsive overflow/runtime/accessibility-control checks at phone/tablet/desktop widths; screenshots are artifact 15979287647. It does not exercise web SQLite persistence.
- The five learner tabs, profile edit route, local privacy controls, reminder, streak, vocabulary responsive master/detail and learner lesson/practice sample flows are source-complete at the current automated CI scope.
- Physical Android tests remain open for SQLite migration/restart, notifications, export/delete, keyboard, resizing, fold/unfold, TalkBack and large fonts (AND-19–AND-22).
- Production STT/TTS/VAD/LLM, pronunciation assessment, validated diagnostic/CEFR placement, approved curriculum/content packs, adaptive planning, Phase 2 Debate/Group Discussion and iOS remain gated or deferred. A debug APK build does not close those dependencies.

## 17. Appearance preference implementation boundary — 6 December 2026

The current frontend branch implements Settings → Appearance as a device-local app preference. The UI offers System, Dark and Light; the preference is stored separately from the learner profile in SQLite schema v5 and is restored through the root appearance provider. The default is System when no saved row exists. Invalid values are rejected, and the preference is not part of learner-data export/deletion.

[TESTED — BROWSER] Workflow 47660590725 passed Dark/Light/System selection, selected-state exposure, reload persistence for the System choice, axe checks and responsive overflow checks. Repository regression coverage tests persistence of all three enum values.

[IN PROGRESS — ANDROID CI] Workflow 47660609731 must complete the Gradle debug APK and artifact upload before source/automated-CI closeout.

[DEFERRED — DEVICE] OS theme-change behavior, explicit override behavior, process-restart persistence and TalkBack/large-font acceptance remain open under AND-23. This implementation does not introduce cloud sync or remote preferences.


## 18. Phase 2 Debate and Group Discussion UI prototype — 6 December 2026

The Practice area now exposes two explicitly labelled Phase 2 interface previews at /practice/debate and /practice/group-discussion. They demonstrate the planned screen journey only: overview, briefing, sequential text turns, pause/resume and a sample summary. Debate uses one scripted simulated opponent; Group Discussion uses three scripted simulated discussion roles. The topics and turns are illustrative examples pending content review.

Both prototypes are text-only. They do not call an AI model, open the microphone, play audio, create captions, save or upload responses, update progress, assign scores or change CEFR placement. Typed responses remain in screen memory and are cleared when submitted. Their summary screens show where future feedback may be separated into English communication and task performance, but no result is calculated.

The Phase 2 product gates remain open in PHASE_2_DECISION_REGISTER.md. The prototypes are not evidence that the production Debate/GD feature or its curriculum, topic licensing, speech runtime, assessment rubric, privacy policy or release approvals are complete.


---

## FE-UX-25 frontend preview behavior — 7 December 2026

The current lesson route renders a dedicated interface for each of the six activity patterns listed in the lesson journey. The visual UI provides text entry, choice selection, optional hints/examples, retry feedback, read-only review of earlier steps, pause/resume, save-and-exit confirmation and a sample summary.

[IMPLEMENTED] The frontend-only prototype uses deterministic authored sample content and local component/session state. Typed responses and answer selections are not recorded as assessment evidence. The local lesson attempt retains the activity position and lifecycle events for resume; it does not persist the learner's sample answers.

[IMPLEMENTED] Repeat and Read Aloud present text-only demonstrations and explain that microphone/audio assessment is not active. Listen-and-pick presents a sample transcript and labels the interaction as transcript-only, not a listening test. Quick-fire Q&A and Guided Dialogue show authored examples on demand and do not generate an AI answer.

[OPEN] Complete final acceptance for interrupted/restarted attempts, skip/not-assessable handling and summary semantics. A required activity must not be marked complete just because it is skipped. Production audio, speech recognition, AI feedback, scoring and content services remain separate integration work.
