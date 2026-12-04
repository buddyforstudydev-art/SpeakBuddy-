# SpeakBuddy — Speaking and Pronunciation Experience Specification

**Document:** 5 — Speaking and Pronunciation Experience  
**Version:** 0.1  
**Status:** Draft for review  
**Scope:** MVP, with explicit Phase 2 and Phase 3 boundaries  
**Authority:** Speak Buddy — Product & Engineering Documentation Pack, Draft v0.1, 24 November 2026

---

## 1. Purpose

This document defines how learners speak with SpeakBuddy, how the application captures and processes speech, how feedback is presented, and how speaking improvement is measured.

It is an implementation specification for the product, mobile, AI-runtime, content, and QA teams. It must be read together with the existing Product & Engineering Documentation Pack and the separate Learning System, Diagnostic Assessment, Educational Content Library, and AI Learning & Intelligence specifications.

### 1.1 Source-of-truth rules

The parent documentation pack is authoritative for technology and architecture decisions. This document does not replace those decisions.

- **[SOURCE]** — explicitly specified in the parent documentation pack.
- **[PROPOSED]** — a detailed product/UX decision proposed here to make implementation possible; requires review.
- **[OPEN]** — cannot be settled from the parent pack and needs product, teacher, engineering, or legal approval.
- **[M] / [2] / [3]** — MVP, Phase 2, and Phase 3 respectively.

Do not treat proposed interaction details or provisional targets as measured results.

---

## 2. Product principles

1. **Intelligibility over accent imitation.** SpeakBuddy helps learners become clearly understood. It does not train learners to erase their regional or first-language accent.
2. **Speaking is the primary evidence.** Progress must be based on actual learner speaking attempts, not only lesson completion or passive listening.
3. **Safe practice without social judgement.** Learners should be able to practise privately with the AI tutor and receive constructive, limited feedback.
4. **Offline-first.** Once required model and content packs are downloaded, all MVP speaking and pronunciation features must work in airplane mode.
5. **On-device privacy.** Audio remains on the learner’s device. No audio or transcripts are sent to a server for AI inference or telemetry in the MVP.
6. **Correct only when evidence is reliable.** Low-confidence speech recognition must trigger a repeat request, not a pronunciation or grammar judgement.
7. **One useful correction at a time.** The tutor corrects at most one issue per turn. Other issues are summarized after the session.
8. **Deterministic scoring, constrained generation.** Scores and progression decisions are computed by explicit rules; generative models support conversation and session analysis.

---

## 3. MVP scope and boundaries

| Capability | MVP | Phase 2 | Phase 3 |
|---|---|---|---|
| Guided speaking exercises | Yes | Extend | — |
| AI Talk free talk and role-play | Yes | More advanced scenarios | — |
| Hands-free voice conversation | Yes, subject to device capability | Improve streaming interaction | — |
| Microphone capture and local processing | Yes | Improve pipeline | — |
| Post-utterance captions/transcripts | Yes | — | — |
| Live/streaming captions | No | Yes, with streaming STT | — |
| Word-level pronunciation feedback | Yes | Retain and improve | — |
| Phoneme-level pronunciation scoring | No | Yes, after calibration | — |
| Repeat difficult words/sounds | Yes, using word-level practice and content audio | Add phoneme-targeted drills | — |
| AI debate and group discussion | No | Yes, unlock around B1 | — |
| Real-person speaking rooms | No | — | Yes |

**Important:** Phase 2 phoneme scoring is not to be simulated or presented as if it exists in MVP. MVP uses word timestamps and confidence from speech-to-text aligned to expected text.

---

## 4. Speaking experience modes

### 4.1 Two complementary modes [SOURCE + PROPOSED UX]

SpeakBuddy uses both guided and open speaking. They serve different learning purposes and should not be forced into one interaction model.

#### A. Guided Conversation

Purpose: reduce cognitive load and help beginners produce correct, useful sentences.

Characteristics:
- The learner sees a clear scenario and a small speaking goal.
- The tutor asks short, predictable questions.
- The learner can use prompts, sentence starters, target words, or an example response.
- The tutor keeps the conversation within the learner's CEFR band.
- The system can compare the response against expected content where the activity has a defined target.
- Feedback is focused on the activity objective.

Examples:
- Introduce yourself.
- Ask for directions.
- Order food.
- Describe a daily routine.
- Answer a basic interview question.

Guided activities reuse the parent pack's six lesson activity types:
1. Repeat.
2. Read aloud.
3. Sentence completion.
4. Quick-fire Q&A.
5. Listen-and-pick.
6. Guided dialogue.

#### B. Free Talk / Role-play (AI Talk) [SOURCE]

Purpose: transfer learned language into less predictable communication.

Characteristics:
- Learner speaks naturally rather than reading a fixed answer.
- Free talk uses a topic or goal but does not require a fixed script.
- Role-play assigns a situation and roles to the learner and tutor.
- The tutor asks relevant follow-up questions.
- The tutor does not interrupt every error.
- At A1–A2, tutor replies are limited to 1–2 short sentences.
- The tutor can naturally model a corrected sentence, with at most one correction per turn.

### 4.2 Recommended learner journey [PROPOSED]

1. Start with a guided prompt or a lesson speaking activity.
2. Complete one or more supported responses.
3. Receive a small amount of immediate feedback.
4. Repeat the target sentence or word if needed.
5. Move to a short role-play using the same language.
6. Attempt a short free-talk task when the learner has enough support.
7. Review the session summary and selected practice targets.

This is a proposed default journey, not a hard lock. Learners should be able to choose AI Talk directly where their level and device tier support it.

### 4.3 Session types

| Session type | Input structure | Main purpose | Feedback |
|---|---|---|---|
| Repeat-after-tutor | Expected phrase/sentence | Pronunciation and sentence production | Word-level where evidence permits |
| Read aloud | Visible text | Spoken clarity and reading fluency | Transcript comparison and word-level feedback |
| Prompted response | Question or visual/text prompt | Build independent sentences | One priority correction |
| Guided dialogue | Defined scenario and tutor turns | Interaction and useful phrases | Session-level summary |
| Role-play | Roles and scenario | Functional communication | Natural correction and summary |
| Free talk | Topic or learner-selected subject | Fluency and independent expression | Limited in-turn correction; end summary |

**[OPEN]** Exact session lengths, turn counts, and the number of activities per session must be confirmed through learner testing. Do not hard-code arbitrary duration limits into the domain model.

---

## 5. Speaking-session lifecycle

### 5.1 Session states [SOURCE]

The voice interaction follows the existing pipeline and state machine:

`Idle → Listening → Endpointing → Transcribing → Thinking → Speaking → Listening`

A learner interruption may transition `Speaking → Listening` only when the device setup supports safe barge-in.

### 5.2 End-to-end pipeline [SOURCE]

`Microphone → platform noise suppression / echo cancellation → 16 kHz mono audio frames (30 ms) → VAD → utterance buffer → STT → tutor LLM → sentence splitter → TTS queue → speaker`

The MVP uses:
- Silero VAD, with WebRTC VAD as fallback.
- Whisper Base quantized through `whisper.cpp`; Tier H may use Whisper Small.
- Qwen3-1.7B Q4 non-thinking mode on Tier M; Qwen3-0.6B Q4 or scripted dialogue on Tier L; optional Gemma 3n E2B on Tier H.
- Kokoro-82M English voices, with Piper or phone TTS fallback.
- `llama.cpp`, `whisper.cpp`, and `sherpa-onnx` as described in the parent pack.

Do not substitute cloud speech APIs or cloud AI services for this design.

### 5.3 Turn-taking and silence detection [SOURCE]

- Default end-of-speech silence: **800 ms for A1–A2**.
- Default end-of-speech silence: **600 ms for B1 and above**.
- Learner may tap a “Finish speaking” control rather than waiting.
- Without a headset, use half-duplex: microphone closes while tutor audio plays.
- Enable barge-in only with a headset or confirmed echo cancellation.
- If recognition confidence is low, ask the learner to repeat rather than judging the response.

These are source-specified defaults and should remain configurable for testing. Do not interpret silence as a learner failure.

### 5.4 Session start and end [PROPOSED UX]

**Start**
- Show session purpose, scenario, approximate activity, and microphone status.
- Explain whether the task is guided, role-play, or free talk.
- Request microphone permission only when needed and explain why.
- Provide a visible start/stop control even when hands-free mode is available.
- Check that the required local model packs are installed and that the microphone is available.

**During**
- Show a clear listening/speaking/thinking state.
- Show tutor captions.
- Keep learner controls available: finish turn, repeat tutor audio, pause, end session.
- Avoid displaying a score while the learner is still speaking.
- If a model is unavailable or the device overheats, move to the documented fallback mode.

**End**
- Stop microphone capture and close the audio stream.
- Persist the completed turn and session checkpoint locally.
- Run deeper LLM analysis once at session end, not on every turn.
- Show transcript, selected corrections, word-level pronunciation feedback when reliable, and next practice targets.
- Allow the learner to replay their own recording only if the local recording option described below is enabled.

---

## 6. Microphone, recording, and privacy behaviour

### 6.1 Microphone permissions [PROPOSED UX]

- Ask for microphone permission at the first feature that needs recording, not on an unrelated app launch.
- Explain that audio is processed on the phone to recognize speech and provide feedback.
- If permission is denied, show a clear explanation and a route to device settings.
- Do not repeatedly prompt after denial.
- Provide a non-microphone alternative where the activity supports it (typing or skipping after repeated recognition failure, as specified in the parent pack).

### 6.2 Recording behaviour [SOURCE + OPEN]

**Source decisions**
- Audio never leaves the device.
- AI inference runs on the learner's phone.
- Telemetry is opt-in and limited to counts and timings; no audio or transcripts.
- Local event logging is stored in SQLite.
- Session checkpoints are saved after every turn.

**Proposed default**
- Capture audio in memory for the active utterance and process it locally.
- Do not retain raw audio recordings by default after processing.
- Persist transcript, timestamps, confidence and derived feedback locally only as required for learner history and progress.
- If a recording-replay feature is enabled, make it an explicit learner-controlled local recording setting, with clear delete controls and storage disclosure.

**[OPEN — MUST DECIDE BEFORE IMPLEMENTATION]**
- Whether MVP retains a local audio recording for replay.
- If yes: retention period, storage limit, encryption requirement, deletion behaviour, backup/export behaviour, and whether recording is opt-in per session or globally.
- Whether a learner can disable transcript history while retaining aggregate progress.

Do not silently store recordings merely because the microphone was used.

### 6.3 Recording replay [OPEN / PROPOSED]

The parent pack does not explicitly decide whether learners can replay their own voice recordings.

Recommended decision for review:
- MVP should support **Replay my answer** only if a local-retention design passes privacy, storage, and device testing.
- If persistent recording is not approved, provide **Replay tutor audio** and **Retry this answer**; do not imply that the learner's own audio is saved.
- Audio replay must never require uploading the clip.
- The learner must be able to delete retained recordings from the device.

---

## 7. Transcript and caption behaviour

### 7.1 MVP: post-utterance transcript [SOURCE]

Whisper Base is not a streaming model in the selected MVP design. Therefore:
- Do not promise live word-by-word captions while the learner is speaking.
- Show the recognized transcript after the utterance ends and STT completes.
- Show tutor captions for tutor speech.
- The transcript should be labelled as an AI recognition result, not as a guaranteed exact record.
- If recognition confidence is low, ask for a repeat instead of presenting potentially misleading corrections.

### 7.2 Phase 2: live captions [SOURCE]

Live captions are a Phase 2 capability using a streaming speech-to-text model such as the streaming Zipformer option already listed in the parent pack.

Do not introduce streaming STT into MVP without an explicit architecture and model-selection review.

### 7.3 Transcript display [PROPOSED UX]

For each learner turn, display:
- Recognized text.
- A subtle indication when recognition confidence is low or the transcript may be incomplete.
- The tutor's response.
- Any selected correction, visually separated from the raw recognized transcript.

Never silently replace the learner's transcript with a corrected sentence. Preserve the distinction between:
1. what the system recognized;
2. what the tutor recommends;
3. what the learner practises next.

---

## 8. Pronunciation feedback

### 8.1 MVP pronunciation technology [SOURCE]

MVP pronunciation feedback is **word-level**.

Use:
- Word timestamps and confidence from speech-to-text.
- Alignment against the expected text for repeat/read-aloud tasks.
- A list of accepted variants.
- Teacher-rated evaluation to measure false alarms.

MVP does not have phoneme-level acoustic scoring. It must not claim to detect precise tongue placement, individual phoneme quality, or phoneme-level accuracy.

### 8.2 Feedback presentation [PROPOSED UX]

Use a small, actionable feedback hierarchy:

1. **Understood clearly** — no correction needed.
2. **Try this word again** — one target word is uncertain or likely misrecognized.
3. **Recognition was unclear** — the system cannot confidently assess the word; ask the learner to repeat.
4. **Practise this phrase** — the phrase-level target needs another attempt.

When showing a target word:
- Highlight the target word in the transcript.
- Show the reference word or phrase.
- Provide a clear play button for the reference pronunciation.
- Provide a “Try again” action.
- Explain the goal in terms of clarity/intelligibility, not accent conformity.
- Avoid precise numeric pronunciation scores unless the score is calibrated and approved.

**Important distinction:** Low STT confidence means “the system is uncertain,” not “the learner pronounced this incorrectly.”

### 8.3 Accepted pronunciation variants [SOURCE]

The accepted set must include common Indian English variants where they remain intelligible. The goal is clear communication, not imitation of a single American or British accent.

The accepted-variant list must be:
- Explicitly maintained in content/model data.
- Reviewed by qualified English teachers or phonetics reviewers.
- Versioned.
- Tested against false-positive corrections.
- Kept separate from ASR recognition alternatives where appropriate.

Do not classify every difference from one reference voice as an error.

### 8.4 Difficult sounds and repeated practice [M + PROPOSED]

MVP practice loop:
1. Identify a word-level target from a reliable attempt or curated lesson.
2. Play the reference audio.
3. Let the learner listen once or repeat as needed.
4. Ask the learner to say the word or phrase.
5. Compare the recognized word with the expected target using the MVP word-level method.
6. If confidence is low, request another attempt rather than marking it wrong.
7. Offer the target again in a later lesson or spaced review.

The MVP can practise words and phrases containing difficult sounds, but it cannot claim phoneme-isolated diagnosis.

Phase 2:
- Add CTC phoneme model with forced alignment.
- Derive expected phonemes using a phonemizer such as `espeak-ng`.
- Use Goodness-of-Pronunciation (GOP) scoring.
- Calibrate against teacher ratings.
- Include common Indian English variants in the accepted set.
- Release only after the Phase 2 correlation gate is met.

---

## 9. Sentence-level correction

### 9.1 In-conversation correction policy [SOURCE]

- At most **one correction per tutor turn**.
- The tutor should naturally repeat or model the corrected sentence first.
- Other mistakes should be recorded for the session summary rather than interrupting the learner repeatedly.
- If speech recognition confidence is low, ask the learner to repeat; do not correct from uncertain text.
- The tutor should preserve conversational flow and learner confidence.

### 9.2 Correction categories [PROPOSED]

The end-of-session analysis may classify supported issues into:
- Grammar.
- Word choice / vocabulary.
- Word order.
- Missing or extra words.
- Sentence completeness.
- Pronunciation target (word-level only in MVP).
- Recognition uncertainty (not a learner error).

These are analytical tags, not a reason to correct every category in real time.

### 9.3 Correction display [PROPOSED]

For a selected correction, show:

| Element | Example |
|---|---|
| What you said | “Yesterday I go to college.” |
| Better sentence | “Yesterday I went to college.” |
| Short explanation | “Use the past form because the action happened yesterday.” |
| Practice | “Say the corrected sentence once.” |

The example is illustrative. The correction engine must only make a correction when the transcript and context support it.

Avoid:
- Red error walls.
- Rewriting the learner's entire response when one small correction is enough.
- Penalizing a valid regional variant.
- Treating a stylistic alternative as a grammar error.
- Giving multiple corrections in one tutor turn.

---

## 10. Fluency evaluation

### 10.1 What fluency means

Fluency is not simply speaking fast. SpeakBuddy must not reward speed at the expense of intelligibility, meaningful content, or appropriate pauses.

### 10.2 MVP evidence [PROPOSED, grounded in available local data]

The MVP may derive cautious fluency indicators from:
- Duration of the learner's speaking turn.
- Recognized words and sentence completion.
- Long pauses or repeated restarts only where reliably detectable.
- Use of fillers, if the transcript/model can identify them reliably.
- Ability to respond to the prompt.
- Continuity across multiple turns.

These are indicators, not a validated psychometric fluency score.

### 10.3 Recommended MVP presentation [PROPOSED]

Do not show a single authoritative “fluency percentage” until it is validated.

Use descriptive feedback such as:
- “You completed the answer.”
- “You used a complete sentence.”
- “You paused before answering.”
- “Try connecting these two ideas.”
- “Your answer was easier to follow this time.”

Only display an indicator when the underlying evidence is sufficient. Otherwise show “Not enough speech to assess.”

### 10.4 Fluency score [OPEN]

The parent pack does not define a formula, weights, or validated threshold for a numeric fluency score.

Before implementing a numeric score, approve:
- Construct definition and dimensions.
- Minimum speech duration / word count.
- Pause and restart definitions.
- Handling of ASR errors and silence.
- Teacher-rating protocol.
- Calibration and reliability thresholds.
- Whether the score is session-specific or a longitudinal trend.

Do not invent a 0–100 score or combine arbitrary metrics and present it as CEFR fluency.

---

## 11. Accent handling and intelligibility policy

### 11.1 Product policy [SOURCE]

- Learners may speak with different first-language-influenced English accents.
- The goal is intelligibility: being clearly understood.
- Accent reduction is explicitly a non-goal for MVP.
- Common Indian English variants must be accepted where intelligible.
- Evaluation datasets must include Indian-accented and learner speech.

### 11.2 Model evaluation [SOURCE]

Evaluate speech recognition by:
- Tier (L, M, H).
- CEFR level where available.
- First language.
- Device class.
- Quiet and noisy environments.

Use the parent pack's proposed datasets, subject to license verification:
- Svarah.
- Common Voice English (India accent subset).
- L2-ARCTIC.
- Internal Learner Speech Set v1 with consent and teacher labels.

### 11.3 Accent-safe feedback [PROPOSED]

The UI and tutor must:
- Never label a learner's accent as bad, wrong, or inferior.
- Never require an American or British accent.
- Explain only a communication-relevant contrast.
- Accept a teacher-approved variant if it is intelligible.
- Separate recognition failure from learner pronunciation.
- Avoid inferring a learner's first language from their accent.

---

## 12. Speaking difficulty progression

### 12.1 Level alignment [SOURCE + PROPOSED]

The placement system estimates A1–B2 for MVP. Speaking tasks should use that estimated level and the learner's skill evidence. The learner may have an uneven profile; difficulty must not assume every speaking subskill is identical.

| Level | Speaking task characteristics [PROPOSED] |
|---|---|
| A1 | Familiar words, short answers, repetition, sentence starters, one idea at a time |
| A2 | Everyday exchanges, short descriptions, simple past/future references, guided role-play |
| B1 | Longer connected answers, familiar opinions, follow-up questions, less scripted role-play |
| B2 | More sustained discussion, explanations, comparisons, defending an opinion, interview-style tasks |

The table describes task design, not a new placement rule or a claim that the MVP supports all CEFR bands equally.

### 12.2 Support reduction [PROPOSED]

Increase difficulty by changing one dimension at a time:
- Reduce sentence starters.
- Increase response length expectations.
- Use less predictable follow-up questions.
- Introduce more complex communicative purposes.
- Reduce tutor scaffolding.
- Increase the number of connected ideas.
- Move from guided dialogue to role-play and then free talk.

Do not increase several dimensions simultaneously for a learner who is struggling.

### 12.3 Progression evidence [SOURCE + PROPOSED]

Use:
- Session and attempt scores.
- Time and error tags.
- Repeated performance on target skills.
- End-of-session analysis.
- Placement and weekly re-planning.

The parent pack requires adaptive re-planning weekly and after three consecutive failures on a skill. This speaking specification must feed evidence to that deterministic adaptive engine; it must not invent a separate conflicting progression algorithm.

---

## 13. Measuring speaking improvement over time

### 13.1 Core principle [SOURCE]

Visible weekly progress must come from real speaking. Do not equate opened lessons, watched tutor audio, or completed downloads with speaking improvement.

### 13.2 MVP progress dimensions [PROPOSED]

Track separate dimensions rather than collapsing all evidence into one opaque score:

| Dimension | Evidence | Display |
|---|---|---|
| Speaking practice | Completed speaking turns and active speaking minutes | Weekly activity |
| Response completion | Whether the learner produced a usable response to the task | Completion trend |
| Interaction | Responses to follow-up turns in guided dialogue / AI Talk | Interaction trend |
| Word-level pronunciation | Reliable word-level comparisons only | Words to practise / clearer attempts |
| Sentence production | Supported sentence completeness and selected corrections | Common improvement areas |
| Fluency indicators | Validated descriptive indicators only | Descriptive trend |
| Skill mastery | Repeated lesson/assessment evidence | Skill progress |

### 13.3 Baseline and comparison [PROPOSED]

- Use the initial three-minute spoken placement test as the initial speaking baseline.
- Compare later evidence with the learner's own earlier performance on comparable tasks.
- Prefer repeated or equivalent prompts over comparing unrelated tasks.
- Separate changes in task difficulty from changes in learner performance.
- Show the number of attempts behind a trend.
- Mark insufficient evidence clearly.
- Reassess weekly as part of the existing plan regeneration cycle.

### 13.4 Suggested progress screen [PROPOSED]

A speaking progress view should include:
1. Speaking minutes this week.
2. Number of completed speaking attempts.
3. Skills practised.
4. Words or phrases selected for additional practice.
5. A small number of teacher/tutor-supported improvement observations.
6. A comparison with the learner's previous comparable period.
7. A “Practise next” action linked to the adaptive plan.

Do not display false precision or rank learners against one another.

### 13.5 Success metrics from the parent pack [SOURCE]

These are targets, not verified benchmarks:

| Metric | Parent-pack target |
|---|---:|
| Speaking minutes per active learner per week | 30 or more |
| False-alarm rate for word-level pronunciation feedback | Under 10% on teacher-rated samples |
| Tutor quality | Mean 4.0/5 or more across 100 scripted learner scenarios and 3 raters |
| False-correction rate | Under 3% |
| TTS clarity | 4/5 or more from 20 learners |
| Latency, end of speech to first tutor audio | 3 s or less on mid-range; 5 s or less on low-end at 90th percentile |
| Crash-free sessions | 99.5% or higher |

The parent model-evaluation section also lists provisional STT gates: WER 20% or less on A2+ speech, target-word recall 90% or more, and a usable confidence threshold with 80% precision. These gates must be measured by tier and learner group.

---

## 14. AI tutor behaviour during speaking

### 14.1 Conversation behaviour [SOURCE]

- Use a fixed tutor persona and rules.
- Include a learner snapshot of no more than 150 tokens: level, native language, three weak areas, and goal.
- Include lesson context: scenario, target words and chunks.
- Include the last six turns.
- Use constrained JSON decoding for machine-parsed output.
- Keep A1–A2 tutor replies to 1–2 short sentences.
- Run quick rule checks per turn.
- Run deeper LLM analysis once at the end of the session.
- At most one correction per turn.
- If more than 5% of reply words are above the learner's band, regenerate shorter or use a scripted reply.
- Never ask for personal data; use a blocklist/refusal template and reply-length cap.
- Maintain scripted fallback replies for every scenario.

### 14.2 Tutor should [PROPOSED]

- Ask one clear question at a time for beginner learners.
- Allow sufficient response time.
- Encourage the learner to finish an idea.
- Use familiar language and target vocabulary.
- Rephrase a question if the learner does not understand.
- Model natural English without shaming the learner.
- Praise a specific communicative success rather than giving generic praise after every turn.
- Ask follow-up questions that match the learner's level.
- Offer a repeat or simpler prompt when the learner is stuck.

### 14.3 Tutor should not [PROPOSED]

- Interrupt for every grammar or pronunciation issue.
- Overcorrect a response that was understandable.
- fabricate a pronunciation diagnosis from low-confidence STT.
- Treat accent difference as an error.
- ask for personal, financial, contact, or sensitive information.
- claim to assess phonemes in MVP.
- claim a precise fluency score without validation.
- generate an exercise or correction that contradicts the approved content library.

---

## 15. Failure and recovery behaviour

Use the parent pack's failure policy:

| Failure | Required response |
|---|---|
| Low recognition confidence or empty transcript | Ask learner to repeat; after two tries offer typing or skip |
| LLM too slow | Shorter reply; if repeated, scripted dialogue and suggest smaller model |
| Overheating | Reduce threads, shorten replies, suggest a break |
| Low memory / model load failure | Unload LLM and use scripted mode |
| Low storage | Offer smaller tier pack |
| Corrupt model/content pack | Re-download once, then report |
| Interrupted pack download | Resume |
| App killed mid-session | Checkpoint after every turn; resume or close with partial credit |
| Microphone permission unavailable | Explain permission state and offer supported non-mic alternative |
| Speech recognition unavailable | Do not fabricate transcript or pronunciation score; use scripted/non-speaking lesson fallback |

The application must never imply that a failed recognition attempt is proof of poor English.

---

## 16. Local data and event requirements

All learner speech data remains on the device in the MVP.

### 16.1 Suggested logical records [PROPOSED]

These are logical entities, not a mandate to change the parent pack's data model before review.

**SpeakingSession**
- `id`
- `sessionType` (repeat, read_aloud, prompted_response, guided_dialogue, role_play, free_talk)
- `scenarioId`
- `cefrTarget`
- `startedAt`
- `endedAt`
- `status`
- `modelTier`
- `completionState`

**SpeakingTurn**
- `id`
- `sessionId`
- `sequence`
- `speaker` (learner/tutor)
- `recognizedText` (learner turn only)
- `recognitionConfidence`
- `startedAt`
- `endedAt`
- `recognitionStatus`
- `audioRetentionStatus`

**SpeakingFeedback**
- `id`
- `turnId`
- `feedbackType`
- `targetText`
- `suggestedText`
- `evidenceConfidence`
- `acceptedVariantId`
- `isActionable`
- `createdAt`

**SpeakingSkillEvidence**
- `id`
- `sessionId`
- `skillTag`
- `evidenceType`
- `result`
- `confidence`
- `recordedAt`

**PracticeTarget**
- `id`
- `targetType` (word/phrase/sentence/skill)
- `targetId`
- `reason`
- `sourceSessionId`
- `reviewState`
- `nextReviewAt`

### 16.2 Data rules

- Persist only what is required for learner history, local progress, and adaptive planning.
- Do not send audio or transcripts in telemetry.
- Telemetry remains opt-in and limited to counts and timings.
- Raw audio retention is an explicit unresolved product/privacy decision.
- Store timestamps and model versions so evaluations can be reproduced.
- Respect local deletion and export behaviour approved by the privacy specification.

---

## 17. Quality assurance and validation

### 17.1 Required test coverage

1. Microphone permission granted, denied, revoked, and unavailable.
2. Quiet and noisy environments.
3. Different supported Android devices and RAM tiers.
4. Hindi, Marathi, Tamil, Telugu, Bengali, Kannada, Malayalam, Gujarati and other first-language backgrounds represented in the evaluation set where consented.
5. Slow speech, pauses, hesitations, self-corrections, and short answers.
6. Common Indian English variants.
7. Correct learner sentences that must not be falsely corrected.
8. Recognition uncertainty that must trigger a repeat request.
9. Session interruption, app backgrounding, process kill, and resume.
10. Low memory, overheating, low storage, and model-load failure.
11. Offline use after packs are downloaded.
12. Recording retention and deletion if replay is approved.

### 17.2 Parent-pack quality gates [SOURCE]

| Area | Gate |
|---|---|
| Word error rate | 20% or less on A2+ speech |
| Target-word recall | 90% or more |
| Confidence threshold | Usable threshold with 80% precision |
| Pronunciation false alarms | Under 10% on teacher-rated samples |
| Tutor quality | Mean 4.0/5 or more; zero unsafe replies |
| False correction | Under 3% |
| TTS clarity | 4/5 or more |
| Latency | Within the device-tier budget |
| Crash-free sessions | 99.5% or higher |
| Phase 2 phoneme scoring | Correlation with teacher scores 0.6 or more |

All figures are provisional until tested. Report results by device tier, CEFR band, and first-language group where sample size permits.

---

## 18. Implementation sequence

Recommended order:

1. Implement the session state machine and local session manager.
2. Integrate microphone capture, 16 kHz mono framing, VAD, and utterance buffering.
3. Integrate Whisper Base through `whisper.cpp` and expose transcript plus confidence/timestamps.
4. Implement post-utterance transcript UI and low-confidence repeat handling.
5. Integrate tutor LLM and scripted fallbacks for guided dialogue and role-play.
6. Integrate TTS and half-duplex turn-taking.
7. Add word-level pronunciation comparison for expected-text activities.
8. Add one-correction-per-turn behaviour and end-of-session analysis.
9. Persist local session and skill evidence in SQLite.
10. Add speaking progress views and feed evidence to the deterministic adaptive engine.
11. Run device-tier, accent, privacy, false-correction, and offline QA gates.
12. Only after review and calibration, implement optional local recording replay.
13. Plan Phase 2 streaming captions and phoneme-level pronunciation as separate work.

Do not start Phase 2 work as a hidden part of MVP implementation.

---

## 19. Decisions requiring approval

| ID | Decision | Current position | Required owner |
|---|---|---|---|
| SPEAK-01 | Guided and free speaking | Both are required: guided lesson practice plus AI Talk free talk/role-play | Product / Learning |
| SPEAK-02 | Hands-free interaction | Required for AI Talk, subject to half-duplex and safe barge-in rules | Product / Engineering |
| SPEAK-03 | Microphone processing | On-device pipeline; audio never leaves device | Product / Privacy |
| SPEAK-04 | Retain learner audio for replay | Not specified by parent pack; proposed opt-in local-only feature | Product / Privacy |
| SPEAK-05 | Transcript timing | Post-utterance in MVP; live captions Phase 2 | Product / Engineering |
| SPEAK-06 | Pronunciation feedback | Word-level MVP; phoneme-level Phase 2 | Product / ML |
| SPEAK-07 | Sentence correction | At most one correction per turn; other issues in session summary | Learning / AI |
| SPEAK-08 | Numeric fluency score | Not defined; descriptive indicators proposed until validated | Learning Science / QA |
| SPEAK-09 | Accent policy | Intelligibility, accept common Indian English variants, no accent reduction | Learning / Linguistics |
| SPEAK-10 | Speaking progression | Guided support reduces as learner demonstrates skill; detailed algorithm belongs to Adaptive Engine Spec | Learning / Product |
| SPEAK-11 | Difficult-sound drills | Word/phrase practice in MVP; phoneme-targeted drills Phase 2 | Content / ML |
| SPEAK-12 | Longitudinal speaking metrics | Real speaking evidence, weekly progress; dimensions proposed in this document | Product / Analytics |

---

## 20. Acceptance criteria

The MVP speaking and pronunciation experience is ready for release only when:

- [ ] Learners can complete guided speaking activities offline after required packs are downloaded.
- [ ] AI Talk supports free talk and role-play within the selected device tier.
- [ ] The voice pipeline follows the documented states and 16 kHz mono framing.
- [ ] A1–A2 and B1+ end-of-speech defaults are applied as specified, with manual finish available.
- [ ] Half-duplex is used without a headset; barge-in is gated by headset or confirmed echo cancellation.
- [ ] Learner transcripts appear after utterance completion, not as false live captions.
- [ ] Low-confidence recognition requests a repeat rather than issuing an error judgement.
- [ ] Word-level pronunciation feedback uses expected text, timestamps, confidence, and approved variants.
- [ ] The product does not claim phoneme-level scoring in MVP.
- [ ] Tutor corrections follow the one-correction-per-turn rule.
- [ ] Deeper analysis runs at session end and returns structured output.
- [ ] Accent feedback follows the intelligibility policy.
- [ ] Session evidence is stored locally and used for progress/adaptive planning.
- [ ] No audio or transcripts are included in telemetry.
- [ ] All AI and speaking features have scripted or documented fallbacks.
- [ ] Parent-pack accuracy, false-alarm, false-correction, latency, TTS, and stability gates are measured on representative devices and learner speech.
- [ ] The audio-retention/replay decision is explicitly approved before persistent recording is implemented.

---

## 21. Open issues and dependencies

1. Approve whether raw learner audio may be retained locally for replay.
2. If replay is approved, define retention, encryption, storage limits, deletion, and backup behaviour.
3. Approve the fluency construct and teacher-rating rubric before exposing a numeric score.
4. Define the accepted Indian English pronunciation-variant review process.
5. Finalize speaking task duration and turn-count guidance through learner testing.
6. Align speaking skill evidence with the separate Adaptive Engine Specification.
7. Verify model and voice licenses for exact shipped checkpoints and voice files.
8. Verify all quality gates using the internal Learner Speech Set v1 and approved public datasets.

---

## 22. Instructions for the AI coding agent

When implementing this document:

1. Treat the parent SpeakBuddy Product & Engineering Documentation Pack as the source of truth.
2. Do not replace the specified on-device model stack with cloud APIs or unrelated providers.
3. Do not send audio or transcripts to a server.
4. Do not add live captions to MVP; Whisper-based MVP captions appear after utterance completion.
5. Do not implement or claim phoneme-level pronunciation scoring in MVP.
6. Do not invent a numeric fluency score or unapproved scoring weights.
7. Do not retain raw recordings unless SPEAK-04 and its privacy requirements are approved.
8. Keep recognition uncertainty separate from learner error.
9. Preserve the one-correction-per-turn rule and end-of-session deeper analysis.
10. Keep guided conversation and AI Talk free talk/role-play as distinct but connected practice modes.
11. Make every MVP feature work offline after required packs are downloaded.
12. Reuse existing architecture, database decisions, model tiers, prompt rules, and adaptive-engine boundaries.
13. Keep all proposed decisions clearly marked until approved.
14. Add unit, integration, device, offline, privacy, and regression tests for each implemented capability.

**End of Document 5 — Speaking and Pronunciation Experience Specification**


---

## FE-UX-04 frontend preview presentation note — 4 December 2026

**Status:** [IMPLEMENTED — NOT VERIFIED] visual refinement only. This note does not approve or implement the production AI Talk speech pipeline described elsewhere in this specification.

- The Practice hub distinguishes Free Talk, Role-play, Grammar, Listening and Pronunciation by their actual current availability. Listening audio and validated word-level speech recognition remain not connected.
- Free Talk and Role-play retain the repository-authored, deterministic scenario identifiers and sample copy. They remain separate modes with distinct learner purposes.
- The shared preview Session labels the opening prompt as a fixed Buddy sample, learner input as temporary, and any revealed Buddy line as an authored scripted example. The sample line does not depend on the learner's response.
- The preview Summary states that no session result was recorded. It does not infer fluency, pronunciation, CEFR placement or longitudinal progress.
- No microphone permission, recording, audio playback, STT, TTS, LLM, cloud service or network operation is introduced by the UI refinement.
- The current companion mark uses existing UI iconography and theme tokens. Bespoke Buddy character artwork and poses remain [PROPOSED] until explicitly approved.

Automated route/content/privacy contract and Android foundation CI are tracked in `Docs/tasks/feat-android-frontend-foundation.md`; device visual/accessibility tests remain separate.
