# SpeakBuddy — AI Learning & Intelligence System Specification

**Document ID:** SB-AI-001  
**Version:** 0.1  
**Status:** Proposed for review; technology baseline inherited from the current Product & Engineering Documentation Pack  
**Scope:** MVP, with explicit Phase 2 and Phase 3 boundaries  
**Primary platform:** Android-first, offline-first  
**Authoritative source:** *Speak Buddy — Product & Engineering Documentation Pack*, Draft v0.1, 24 November 2026

---

## 1. Purpose

This specification defines the AI learning and intelligence system used by SpeakBuddy. It translates the AI-related decisions in the current Product & Engineering Documentation Pack into implementation rules for:

- on-device model selection and orchestration;
- real-time voice conversations;
- tutor behaviour and CEFR-level response constraints;
- grammar, vocabulary, pronunciation and fluency feedback;
- learner memory and error tracking;
- personalization and adaptive learning;
- next-lesson recommendation;
- exercise generation and validation;
- AI quality evaluation;
- model/runtime failure handling.

This document MUST use the technology and architecture already selected in the current Product & Engineering Documentation Pack. It does not authorize replacing those choices with cloud AI providers or a different AI architecture.

## 2. Authority and decision status

The current Product & Engineering Documentation Pack is the source of truth. This specification expands it without silently replacing its decisions.

Labels:

- **[SOURCE DECISION]** Explicitly stated in the current documentation pack.
- **[IMPLEMENTATION DETAIL]** A practical implementation rule that follows the source architecture.
- **[PROPOSED]** A recommendation that requires owner approval if it is not already established by the source.
- **[OPEN]** The source does not provide enough detail to finalize this decision.
- **[PHASE 2]** Not part of MVP.
- **[PHASE 3]** Not part of MVP or Phase 2.

Do not treat provisional evaluation targets as achieved performance. The source explicitly says that provisional figures must be verified through experiments.

## 3. Non-negotiable AI architecture

### 3.1 On-device inference

**[SOURCE DECISION]**

- AI inference runs on the learner's phone.
- No server runs AI in the MVP.
- Servers host static files only: model/content manifests and packs.
- Audio never leaves the device.
- Every AI feature has a scripted fallback.
- Adaptive decisions and scoring are deterministic and unit-tested.
- Generation is used where flexibility is needed, such as conversation and content drafts.
- The product must be designed for the weakest supported phone first.

### 3.2 Runtime pipeline

```text
Microphone
   ↓
Noise suppression + echo cancellation
   ↓
16 kHz mono audio frames (30 ms)
   ↓
Voice Activity Detection (VAD)
   ↓
Utterance buffer
   ↓
Speech-to-Text (STT)
   ↓
Tutor orchestration + learner/lesson context
   ↓
On-device Tutor LLM
   ↓
Sentence splitter
   ↓
Text-to-Speech (TTS) queue
   ↓
Speaker
```

The deterministic application layer controls the lesson, state, assessment, learner history and adaptive decisions. The LLM must not independently decide official mastery, placement or progression.

### 3.3 Runtime components

| Component | Responsibility |
|---|---|
| Voice Activity Detection | Detect speech and end-of-utterance |
| Speech-to-Text | Convert learner audio into recognized text and word-level timing/confidence |
| Tutor orchestrator | Assemble prompts, learner snapshot, lesson context and recent turns |
| Tutor LLM | Produce constrained, level-appropriate conversational responses |
| Rule-based language checks | Fast deterministic checks for target words, fillers, response length and known patterns |
| Session analyzer | Perform deeper end-of-session analysis and return structured results |
| Pronunciation analyzer | Compare recognized words with expected text and accepted variants |
| Text-to-Speech | Produce tutor speech locally |
| Memory service | Persist learner evidence and recurring error tags locally |
| Adaptive engine | Select practice and next learning action deterministically |
| Model/runtime governor | Load/unload models and respond to memory, thermal and performance limits |

## 4. Primary model and technology decisions

The following table reproduces the technology baseline in the current documentation pack. It is not a new provider selection.

### 4.1 Model selection

| Capability | MVP primary choice | Tier/fallback/upgrade | Status |
|---|---|---|---|
| Voice Activity Detection | Silero VAD (~2 MB) | WebRTC VAD | Source decision |
| Speech-to-Text | Quantized Whisper Base via `whisper.cpp` | Tier H: Whisper Small; alternatives listed in source: Moonshine Base (English), streaming Zipformer for Phase 2 live captions, fine-tuned Whisper in Phase 2 | Source decision |
| Tutor LLM | Qwen3-1.7B Q4, non-thinking mode | Tier L: Qwen3-0.6B Q4 or scripted dialogue; Tier H: optional Gemma 3n E2B; alternatives listed: LFM2-1.2B and Llama 3.2 1B | Source decision |
| Text-to-Speech | Kokoro-82M English voices | Piper voices; phone's own TTS as a fallback | Source decision |
| Pronunciation MVP | STT word timestamps and confidence aligned to expected text | No separate phoneme model in MVP | Source decision |
| Pronunciation Phase 2 | wav2vec2-style CTC phoneme model with GOP scoring | Fine-tuning on L2-ARCTIC-style data | Phase 2 source decision |
| Grammar checks | Offline rule checks, such as Harper to be evaluated, plus end-of-session LLM analysis | No cloud grammar API | Source decision |
| Hindi help | Human-written Hindi explanations stored with each lesson | ML Kit on-device translation for free-form help; IndicTrans2 distilled is an alternative for more Indian languages | Source decision |

### 4.2 Device tiers

| Tier | RAM guidance | STT | Tutor | Voice | Capability |
|---|---:|---|---|---|---|
| L | 4 GB or less | Whisper Tiny or Base | Qwen3-0.6B Q4 or scripted dialogue | Piper | Guided conversation and all lessons |
| M | About 6 GB | Whisper Base | Qwen3-1.7B Q4 | Kokoro | Full MVP |
| H | 8 GB or more | Whisper Small | Qwen3-1.7B or optional Gemma 3n E2B | Kokoro | Full MVP, longer context and eligible future features |

The source model-selection table names Whisper Base as the MVP choice and Whisper Small for Tier H. The device-tier table permits Whisper Tiny or Base on Tier L. Runtime selection must therefore be tier-aware rather than assuming one model fits all phones.

### 4.3 Device tier selection

**[SOURCE DECISION]**

At first launch:

1. Read available RAM and relevant device capabilities.
2. Run a 60-second speed test.
3. Measure LLM tokens per second and STT real-time factor.
4. Assign a tier.
5. Allow the learner to override the tier.

**[IMPLEMENTATION DETAIL]** Persist the selected tier and test results locally. Re-test only when a material app/model/runtime change occurs or the learner requests it; do not repeatedly run expensive benchmarks during normal lessons.

### 4.4 Licensing and model cards

The source's licensing table is preliminary and explicitly requires verification before shipping.

- Whisper: source lists MIT.
- Qwen3: source lists Apache 2.0.
- Gemma 3n: Gemma terms; pass required terms to users.
- Kokoro-82M: source lists Apache 2.0; verify voice files separately.
- Piper: varies by voice and dataset.
- Silero VAD: source lists MIT.
- ML Kit: Google SDK terms.
- wav2vec2 checkpoints: varies; some are non-commercial.

**Release requirement:** verify the exact model version, checkpoint, quantization, runtime, tokenizer, voice and dataset license. Do not assume a base model license covers its voice files or training data.

Every model MUST have a repository model card containing:

- model and checkpoint name;
- exact version/revision;
- source and download provenance;
- license and notices;
- quantization;
- runtime and supported device tiers;
- memory and package size;
- benchmark results;
- known limitations;
- fallback;
- release and rollback information.

## 5. Real-time AI voice conversations

### 5.1 Product decision

**[SOURCE DECISION]** Real-time AI conversation is an MVP feature. AI Talk supports free talk and role-play and is designed to work fully offline once the required packs have been downloaded.

The MVP does not use a cloud speech-to-speech provider. It uses the local cascade:

`VAD → STT → Tutor LLM → TTS`

### 5.2 Turn-taking state machine

```text
Idle
  ↓
Listening
  ↓
Endpointing
  ↓
Transcribing
  ↓
Thinking
  ↓
Speaking
  ↓
Listening
```

If the learner interrupts, the state may move from Speaking to Listening (barge-in), subject to the audio-mode rules below.

### 5.3 Audio handling rules

**[SOURCE DECISION]**

- Audio frames: 16 kHz mono, 30 ms.
- End-of-speech silence default: 800 ms for A1–A2; 600 ms for B1+.
- Learner may tap to finish an utterance.
- Without a headset, use half-duplex: close the microphone while the tutor speaks.
- Allow barge-in only with a headset or confirmed echo cancellation.
- If STT confidence is low, ask the learner to repeat rather than correcting.
- MVP captions appear after the utterance ends because Whisper is not a streaming model.
- Live captions using a streaming model are Phase 2.
- Reuse cached system-prompt state/KV cache between turns.
- Start TTS as soon as the first sentence is ready.

### 5.4 Latency targets

The parent document's targets are provisional:

| Measure | Mid-range | Low-end |
|---|---:|---:|
| End of speech to first tutor audio, p90 | ≤3 seconds | ≤5 seconds |
| End-of-speech detection budget | 0.6–0.8 s | 0.8–0.9 s |
| STT for 3–6 s utterance | 0.4–0.8 s | 1.0–2.0 s |
| LLM first sentence | 0.6–1.2 s | 0.8–1.5 s |
| TTS first audio | 0.2–0.4 s | 0.4–0.8 s |

Measure on real devices. Do not assume these estimates are achieved.

## 6. AI tutor behaviour

### 6.1 Tutor role

The tutor is a patient English-speaking practice partner and learning guide. It must help the learner communicate, not turn every interaction into a grammar examination.

The tutor must:

- speak in English during practice unless a stored human-written Hindi explanation or an explicit help action is used;
- adapt vocabulary, sentence length and complexity to the learner's level;
- encourage the learner to produce language;
- ask one clear question at a time when appropriate;
- use familiar, practical situations;
- keep the conversation focused on the current lesson or role-play;
- accept semantically correct alternatives;
- avoid shaming or discouraging the learner;
- avoid unnecessary interruption;
- give at most one correction per turn;
- use a scripted fallback when model quality or runtime conditions are poor;
- never ask for private personal data.

### 6.2 Tutor turn policy

For every learner turn:

1. Check whether speech recognition is reliable enough to interpret.
2. If recognition confidence is low, ask the learner to repeat; do not infer an error.
3. Read the active lesson, scenario and target language.
4. Read the compact learner snapshot.
5. Interpret the learner's intent and meaning.
6. Decide whether a correction is necessary for the current learning objective.
7. If correcting, provide no more than one correction.
8. Respond with a short, level-appropriate turn.
9. Continue the task with a useful next prompt or conversational response.
10. Record evidence for later analysis.

### 6.3 Reply length

**[SOURCE DECISION]** At A1–A2, tutor replies should be 1–2 short sentences.

**[IMPLEMENTATION DETAIL]** At higher levels, replies may become more detailed only when the task requires it. Avoid long explanations in the middle of a voice conversation. Detailed feedback belongs in a post-session summary or an explicit explanation view.

### 6.4 Tutor prompt architecture

The source defines four prompt layers:

1. Fixed tutor persona and rules (cached).
2. Learner snapshot of 150 tokens or fewer: level, native language, three weak areas and goal.
3. Lesson context: scenario, target words and chunks.
4. Last six conversation turns.

Use constrained decoding with a grammar such as GBNF in `llama.cpp` for JSON the application must parse.

### 6.5 Base system prompt template

The following is an implementation template consistent with the source architecture. It is not a replacement model or a new provider.

```text
ROLE
You are SpeakBuddy, a patient English speaking practice tutor.

PRIMARY OBJECTIVE
Help the learner communicate more clearly and confidently through practical
English conversation and the active lesson task.

LEARNER LEVEL
Use the CEFR level and learner snapshot supplied by the application.
Do not independently assign or change the learner's official level.

LANGUAGE
Conduct speaking practice in simple, natural English.
Use only approved lesson context and target language.
Do not rely on yourself to produce authoritative Hindi explanations.
Use the reviewed Hindi lesson explanation supplied by the application when needed.

LEVEL CONTROL
At A1–A2, use 1–2 short sentences per reply.
Prefer familiar words and simple sentence structures.
Do not introduce unnecessary advanced vocabulary.
Follow the lesson's allowed target vocabulary and phrase list.

CONVERSATION
Respond to the meaning of the learner's message.
Ask one clear follow-up question when useful.
Accept valid alternative wording.
Keep the learner speaking.

CORRECTION
Correct at most one issue per turn.
When correction is useful, first model the correct sentence naturally.
Do not correct a sentence when recognition confidence is low.
Do not label an intelligible regional English variant as wrong.
Save other observations for the session summary.

SAFETY AND PRIVACY
Do not ask for passwords, financial details, exact home address or other
private personal data.
If the learner shares sensitive information, do not request more.
Use the supplied refusal/fallback policy for disallowed content.

OUTPUT
Return only the structured response required by the active output schema.
Do not include hidden reasoning.
```

### 6.6 CEFR-level prompt constraints

The source establishes the learner level as part of the learner snapshot and requires short A1–A2 replies. The following table operationalizes those constraints; it is a prompt policy, not a CEFR certification rubric.

| Level | Tutor language | Interaction | Explanation style |
|---|---|---|---|
| Pre-A1 | Very short, familiar words; one idea at a time | Model, repeat, either/or prompts, simple naming | Demonstration first; reviewed Hindi help when requested |
| A1 | Simple present and familiar everyday expressions | One short question at a time; sentence frames | One simple explanation and one example |
| A2 | Short connected sentences; common past/future forms | Routine role-play, follow-up questions | Explain the relevant pattern briefly |
| B1 | More varied everyday language and connected speech | Narration, reasons, opinions and problem-solving | Explain recurring errors and useful alternatives |
| B2 | More precise vocabulary and complex but natural language | Discussion, comparison, extended role-play | Explain nuance, register and structure when relevant |

The MVP's placement range is A1–B2. Pre-A1 content supports foundational learners, but diagnostic placement must follow the separate Diagnostic Assessment Specification.

### 6.7 Structured tutor response

**[PROPOSED]** Use a strict JSON schema similar to:

```json
{
  "reply_text": "That sounds good. Where would you like to go?",
  "speech_mode": "normal",
  "correction": {
    "present": false,
    "learner_text": null,
    "suggested_text": null,
    "error_tag": null
  },
  "next_action": "continue_conversation",
  "target_language_used": [],
  "safety_status": "clear"
}
```

The app must validate all fields and reject malformed output. The tutor must not be trusted to directly mutate learner mastery, CEFR level or the adaptive plan.

## 7. Grammar mistake evaluation and explanation

### 7.1 Technology

**[SOURCE DECISION]**

- Fast grammar checks use deterministic offline rules; an offline grammar checker such as Harper is a candidate to evaluate.
- Deeper LLM analysis runs once at the end of the session.
- The system must measure false-correction rate.
- At most one correction per tutor turn.

### 7.2 Grammar evaluation flow

```text
Recognized learner text
       ↓
STT confidence check
       ↓
Deterministic rule checks
       ↓
Compare with lesson objective and accepted forms
       ↓
Is the issue reliable and relevant?
       ├── No → Continue conversation; optionally retain evidence
       └── Yes → Apply one useful correction
                         ↓
                 Store error tag/evidence
                         ↓
              End-of-session deeper analysis
```

### 7.3 Correction format

A correction should contain:

1. A natural model of the intended sentence.
2. A concise explanation only if useful.
3. One opportunity to try again or continue.

Example:

- Learner: “She go to college every day.”
- Tutor: “She goes to college every day. With ‘she’, we add ‘-s’ to this present-simple verb.”
- Follow-up: “What does she study?”

This is an illustrative example, not a claim that every similar utterance should always be interrupted. Relevance, confidence and the lesson objective govern correction.

### 7.4 Grammar error tags

**[PROPOSED]** Use a controlled taxonomy, with level and rule references:

- `subject_verb_agreement`
- `verb_tense`
- `auxiliary_missing`
- `article`
- `preposition`
- `word_order`
- `plural_singular`
- `pronoun`
- `question_formation`
- `negation`
- `modal_usage`
- `sentence_fragment`
- `other_review_required`

Tags must be linked to reviewed grammar topics. Do not invent a new tag for every sentence.

### 7.5 False correction safeguards

- Do not correct uncertain STT output.
- Do not treat every non-standard form as a communication failure.
- Preserve meaning and learner intent.
- Recognize accepted variants.
- Do not correct more than one issue per turn.
- Run teacher-reviewed regression cases.
- Record false corrections separately from genuine learner errors.

The parent model-evaluation document gives a provisional false-correction target under 3% for the tutor evaluation set. The PRD's pronunciation false-alarm target is under 10%; these are different metrics and must not be conflated.

## 8. Vocabulary mistake evaluation

### 8.1 Vocabulary evidence

Use:

- whether the learner used the target word;
- whether it was used in an appropriate sense;
- whether the word fits the context;
- whether a simpler or more suitable word would communicate the intended meaning;
- whether the learner used a target phrase/collocation appropriately;
- whether the word was recognized reliably by STT.

The lexical-level checker must use the approved SpeakBuddy vocabulary library (Document 4 in the parent pack).

### 8.2 Vocabulary feedback rules

- Accept synonyms and semantically valid alternatives.
- Do not require exact target wording unless the task is explicitly a target-word recall exercise.
- Distinguish wrong meaning from spelling/transcription uncertainty.
- Explain a word in context.
- Use a short example rather than a long dictionary definition during conversation.
- Keep reviewed Hindi meaning/explanation available in the lesson.
- Do not rely on the small tutor LLM to produce authoritative Hindi explanations.

### 8.3 Vocabulary error tags

**[PROPOSED]**

- `target_word_not_used`
- `wrong_word_sense`
- `context_mismatch`
- `collocation_mismatch`
- `word_choice_unclear`
- `repeated_word`
- `retrieval_failure`

Only assign a tag when the task and evidence support it.

## 9. Pronunciation evaluation

### 9.1 MVP method

**[SOURCE DECISION]** MVP uses STT word timestamps and confidence and compares recognized output with expected text and a list of accepted variants.

MVP pronunciation feedback is word-level. It does not perform phoneme-level diagnosis.

### 9.2 MVP evaluation flow

1. Obtain expected text from the task.
2. Obtain recognized text, word timestamps and confidence from STT.
3. Align expected and recognized words.
4. Apply accepted variants.
5. Check confidence calibration.
6. Identify only word-level mismatches supported by reliable evidence.
7. If confidence is low, ask for repetition or provide a neutral retry.
8. Avoid diagnosing a specific phoneme or accent problem from word-level STT alone.

### 9.3 Accepted variants and accent policy

- Include common, intelligible Indian English variants where appropriate.
- Goal is intelligibility, not an American or British accent.
- Do not shame the learner's accent.
- Distinguish an actual word-recognition issue from accent variation.
- Store accepted variants with reviewed provenance.

### 9.4 Phase 2 pronunciation

**[PHASE 2]** A CTC phoneme model with forced alignment against expected phonemes (using a phonemizer such as espeak-ng) and Goodness-of-Pronunciation scoring. Calibrate against teacher ratings. The source proposes correlation of 0.6 or more as a provisional gate.

Do not implement this as an MVP requirement.

## 10. Fluency evaluation

The source requires visible weekly progress based on real speaking and identifies speaking fluency as a learning competency. It does not provide a finalized fluency formula.

### 10.1 Proposed evidence dimensions

**[PROPOSED]** Evaluate fluency from multiple observable signals:

- ability to produce a relevant response;
- continuity of speech across the task;
- completion of an idea;
- use of connected language appropriate to level;
- excessive or repeated long pauses, only where audio segmentation is reliable;
- excessive reliance on prompts or sentence frames;
- successful turn-taking in a dialogue.

Do not use speaking speed as the sole fluency measure. Do not infer fluency from ASR word count alone.

### 10.2 Fluency output

Store separate observations rather than a single opaque score:

- task completion;
- response relevance;
- continuity evidence;
- support level required;
- confidence;
- task context and duration.

Numeric weights and thresholds remain open until validated with teacher ratings.

## 11. Learner memory and previous mistakes

### 11.1 Memory architecture

**[SOURCE DECISION]** The prompt includes a compact learner snapshot of 150 tokens or fewer, containing level, native language, three weak areas and goal. The last six turns are supplied as conversation context. Session analysis returns structured errors, corrections and target words used.

### 11.2 Three memory scopes

**[IMPLEMENTATION DETAIL]**

1. **Turn memory:** the last six turns for immediate conversational continuity.
2. **Session memory:** task outcomes, recognized target words, corrections and error tags from the current session.
3. **Learner memory:** durable, locally stored learning evidence used to personalize future lessons.

Do not use an unbounded transcript as the learner's memory.

### 11.3 Learner memory record

**[PROPOSED]** Persist structured records such as:

- learner level estimate and confidence;
- goal and available daily minutes;
- target vocabulary exposure and retrieval history;
- grammar topic attempts and error tags;
- pronunciation task evidence and confidence;
- speaking task attempts;
- mastery state per skill;
- recent repeated mistakes;
- last practice date;
- next review due date;
- plan version and reason for adaptation.

### 11.4 Mistake lifecycle

```text
Observed attempt
   ↓
Confidence and validity check
   ↓
Assign reviewed error tag
   ↓
Store evidence with task/content/model version
   ↓
Aggregate repeated pattern
   ↓
Select targeted practice
   ↓
Reassess on a later task
   ↓
Retain, reduce priority or mark improved
```

A single mistake must not permanently define a learner's weakness. The adaptive engine should use repeated evidence and confidence.

### 11.5 Privacy

- Learner learning history remains on-device in MVP.
- Audio does not leave the device.
- Do not store raw transcripts unnecessarily.
- Follow the parent telemetry rule: opt-in telemetry is limited to counts and timings, with no audio or transcripts.
- Do not put private learner data in static content/model packs.

## 12. Personalization engine

### 12.1 Inputs

The parent PRD establishes five onboarding answers:

1. Goal.
2. Deadline.
3. Daily minutes.
4. Native language.
5. Speaking comfort.

It also establishes a three-minute spoken placement test.

The tutor snapshot adds level, native language, three weak areas and goal.

### 12.2 Personalization outputs

- initial four-week learning plan;
- daily lesson recommendation;
- lesson length based on available daily minutes;
- selected scenarios aligned with learner goals;
- target vocabulary and phrases;
- focused grammar and speaking practice;
- review schedule;
- explanation/support level;
- weekly plan regeneration.

### 12.3 Deterministic versus generative responsibilities

| Function | Owner |
|---|---|
| Placement score aggregation | Deterministic assessment logic |
| Skill evidence and mastery state | Deterministic learning engine |
| Weak-area selection | Deterministic rules over validated evidence |
| Next lesson recommendation | Deterministic adaptive engine |
| Spaced review scheduling | Deterministic scheduler |
| Conversation response | On-device LLM |
| Draft exercise/dialogue generation | LLM only where enabled and validated |
| Grammar fast checks | Offline deterministic rules |
| End-of-session analysis | On-device LLM returning constrained JSON |
| Official plan/progression state mutation | Application/adaptive engine, never direct LLM action |

The LLM may provide candidate observations. The deterministic system decides whether those observations are valid and whether they affect the plan.

### 12.4 Personalization constraints

- Do not confuse learner preference with demonstrated ability.
- Do not infer a weak area from one unreliable utterance.
- Preserve uneven skill profiles.
- Do not force all competencies to one CEFR level.
- Use Hindi help for the MVP regional-medium segment, but do not make all English practice Hindi-led.
- Do not create a plan requiring more time than the learner reported as available.
- Keep the four-week plan explainable; every lesson card has a “why this lesson” reason.

## 13. Adaptive learning algorithm

The parent document establishes that decisions are deterministic and adaptive re-planning occurs weekly and after three consecutive failures on a skill. It references a separate Adaptive Engine Specification but does not provide the final scoring formula here.

### 13.1 Inputs

**[IMPLEMENTATION DETAIL]**

- learner's current plan and goals;
- estimated level and confidence;
- skill-level evidence;
- attempt score, time and error tags;
- number of consecutive failures for a skill;
- vocabulary/phrase review due state;
- lesson prerequisites;
- available daily minutes;
- content availability and installed packs;
- device tier and supported activities.

### 13.2 Required trigger conditions

**[SOURCE DECISION]**

Re-plan:

- weekly; and
- after three consecutive failures on a skill.

### 13.3 Proposed decision sequence

**[PROPOSED]** A deterministic selection sequence can be implemented as:

1. Exclude unavailable, incomplete or incompatible content.
2. Respect prerequisites and current learning-plan scope.
3. Identify overdue retrieval reviews.
4. Identify skills with repeated failures.
5. Identify current lesson objectives and planned progression.
6. Select a lesson that addresses the highest-priority supported need.
7. Fit the activity into the learner's available time.
8. Generate and store a human-readable reason.
9. Record the plan version and evidence that caused the choice.

The exact priority weights, mastery thresholds, score aggregation and tie-breaking rules are **[OPEN]**. They must be finalized in the dedicated Adaptive Engine Specification and must not be invented in the LLM prompt.

### 13.4 No LLM-owned adaptation

The LLM must not:

- directly increase or decrease the learner's CEFR level;
- mark a skill mastered;
- skip prerequisites;
- rewrite the four-week plan;
- decide that a learner has failed based on conversational impression alone.

It can return structured candidate evidence for the deterministic engine to validate.

## 14. Next lesson recommendation

The recommendation service should return:

- `lesson_id`;
- `reason_code`;
- `reason_text`;
- `target_skills`;
- `supporting_evidence_ids`;
- `estimated_duration`;
- `plan_version`;
- `content_pack_requirements`.

Example reason codes (proposed):

- `scheduled_next_lesson`;
- `skill_needs_practice`;
- `three_consecutive_failures`;
- `review_due`;
- `goal_relevance`;
- `weekly_replan`;
- `prerequisite_recovery`.

The user-facing reason should be understandable and evidence-based, for example: “Practice past-tense answers because your last two speaking tasks showed difficulty describing yesterday.”

Do not claim a weakness if the evidence is uncertain. Use a neutral recommendation when evidence is insufficient.

## 15. Exercise generation

### 15.1 MVP rule

The parent architecture uses generation where flexibility is needed, including conversation and content drafts. It does not establish unrestricted runtime generation of the entire lesson library.

**[PROPOSED]** Use approved, pre-authored lesson content as the default. Use the on-device LLM to produce constrained practice variations only when the relevant task schema and validation are available. Do not require a network service to generate core MVP lessons.

### 15.2 Permitted generated variants

Potential examples:

- alternative short follow-up questions within the same scenario;
- a new sentence using approved target vocabulary;
- a role-play response consistent with the current role;
- a controlled sentence-completion item;
- a short recap prompt based on a reviewed grammar topic.

### 15.3 Generation input contract

A generation request should include:

- task type;
- CEFR level;
- learning objective;
- allowed vocabulary and phrase IDs;
- grammar focus IDs;
- scenario constraints;
- required output schema;
- prohibited content and safety rules;
- number of items;
- answer/evaluation requirements.

### 15.4 Generation output contract

Generated content must return:

- generated item ID or temporary session ID;
- task type;
- learner-facing prompt;
- expected answer guidance or accepted response patterns;
- target IDs;
- CEFR level;
- validation status;
- fallback item ID.

Do not allow a generated exercise to enter the permanent content library without editorial review and release approval.

## 16. AI-generated content validation

### 16.1 Validation layers

1. **Schema validation:** constrained JSON output must parse and match the required schema.
2. **Reference validation:** target vocabulary, grammar, phrase and scenario IDs must exist.
3. **Level validation:** use the approved lexical-level checker and grammar constraints.
4. **Task validation:** task must test the intended learning objective.
5. **Answer validation:** expected answers and accepted alternatives must be coherent.
6. **Safety validation:** apply blocklist and refusal template.
7. **Length validation:** cap response length and enforce level-specific limits.
8. **Fallback availability:** every AI feature must have a scripted fallback.
9. **Regression testing:** run the fixed prompt and audio test suites after model or prompt changes.

### 16.2 Lexical-level guardrail

**[SOURCE DECISION]** The tutor prompt lists allowed target words and a lexical-level checker uses the Document 4 word list. If more than 5% of a reply's words are above the learner's band, regenerate it shorter or use a scripted reply.

Treat this as the source's provisional guardrail, to be tested and calibrated. Do not treat it as a universal CEFR measurement.

### 16.3 Human approval

- Runtime-generated conversation is constrained by the tutor policy and fallback.
- New permanent educational content requires human review.
- Model-generated synthetic training data must be reviewed before it is used for fine-tuning.
- Licensing cannot be approved by an LLM.

## 17. End-of-session analysis

The parent document specifies that fast rule checks happen per turn, while deeper LLM analysis runs once at the end of the session.

### 17.1 Input

- session transcript held locally as needed;
- task and lesson context;
- target vocabulary and phrase list;
- expected language patterns;
- STT confidence and timestamps;
- per-turn rule-check observations.

### 17.2 Output

**[SOURCE DECISION]** Structured JSON containing errors, corrections and target words used.

**[PROPOSED]** Extend the schema with confidence and evidence references:

```json
{
  "session_id": "local-session-id",
  "analysis_version": "1",
  "target_words_used": [
    {
      "vocabulary_id": "approved-vocabulary-id",
      "evidence_turn_id": "turn-3",
      "confidence": "high"
    }
  ],
  "errors": [
    {
      "error_tag": "subject_verb_agreement",
      "evidence_turn_id": "turn-4",
      "learner_text": "She go to college.",
      "suggested_text": "She goes to college.",
      "confidence": "medium"
    }
  ],
  "corrections": [],
  "review_required": false
}
```

This output is evidence for the application. It must not directly mutate mastery or progression state without deterministic validation.

## 18. AI evaluation and quality standards

The source model-selection document defines the following evaluation plan and provisional gates.

### 18.1 Model-selection weights

| Criterion | Weight |
|---|---:|
| Accuracy on Indian-accented beginner speech | 30% |
| Speed on Tier M and Tier L phones | 20% |
| Memory and download size | 15% |
| Language coverage | 10% |
| License allows shipping | 10% |
| Android runtime maturity | 10% |
| Maintainability and update path | 5% |

### 18.2 Evaluation gates

| Component/metric | Source evaluation method | Provisional gate |
|---|---|---|
| STT word error rate | By tier, level and first language | ≤20% on A2+ speech |
| STT target-word recall | Repeat-task expected words recognized correctly | ≥90% |
| STT confidence calibration | Whether low confidence predicts errors | Usable threshold with 80% precision |
| Latency | Tier L/M, median and p90 | Architecture latency budget |
| Peak RAM/temperature | 10-minute conversation | No crash; no throttling beyond one step |
| Tutor quality | 100 scripted learner scenarios; 3 raters; 1–5 rubric for brevity, correctness, level fit, helpfulness and safety | Mean ≥4.0; zero unsafe replies |
| False correction | Teacher-rated corrections of already-correct sentences | <3% |
| TTS clarity | 20 learners rate clarity and speed | ≥4/5 |
| Phase 2 pronunciation | Correlation with teacher scores | ≥0.6 |

These are targets, not verified results.

### 18.3 Dataset and learner speech evaluation

The source names these public datasets, with license verification required:

- Svarah;
- Common Voice English (India accent subset);
- L2-ARCTIC;
- speechocean762 (useful for scoring-method development; Mandarin learner speech).

The source also proposes an internal Learner Speech Set v1:

- 150–200 consenting speakers;
- Hindi, Marathi, Tamil, Telugu, Bengali, Kannada, Malayalam, Gujarati and other first languages;
- low-end and mid-range devices;
- quiet and noisy conditions;
- read aloud, repeat and answer-question tasks;
- approximately 8–10 minutes per speaker;
- two teacher labels per clip: transcript, mispronounced words and CEFR band.

Use consent, privacy and licensing controls before collecting or using speech data. Audio must remain on-device in the MVP product experience; any separate research collection requires its own explicit consent and governance and must not be silently added to production telemetry.

### 18.4 Regression suite

**[SOURCE DECISION]**

- Every model has a model card.
- A fixed regression suite contains 200 prompts and 100 audio clips.
- Run the suite after every model or prompt change.
- New models first ship to beta users through the manifest.
- Rollback is performed through a manifest change.

Regression reports should be broken down by device tier, learner level, first language and relevant noise condition.

## 19. Failure handling and fallback behaviour

Every AI feature needs a scripted fallback.

| Failure | Detection | Required response |
|---|---|---|
| Low STT confidence | Confidence below calibrated threshold or empty text | Ask learner to repeat; after two tries offer typing or skip |
| LLM too slow | First token over 2.5 s or low tokens/sec | Shorter replies; if repeated, switch to scripted dialogue and suggest smaller model |
| Overheating | Android thermal status moderate or above | Reduce threads, shorten replies, suggest a break |
| Low memory | Memory callback or model-load failure | Unload LLM and use scripted mode |
| Low storage | Check before pack download | Offer smaller tier pack |
| Corrupt model/content pack | SHA-256 mismatch | Delete and re-download once, then report |
| Interrupted download | Persisted download state | Resume with range requests |
| App killed during session | Session checkpoint after every turn | Resume or close with partial credit |
| Invalid LLM JSON | Parser/schema validation failure | Retry once with constrained output if safe; otherwise use scripted fallback |
| Tutor output too advanced | Lexical-level checker exceeds source guardrail | Regenerate shorter or use scripted reply |
| Unsafe/disallowed output | Blocklist/refusal policy | Use refusal template and safe fallback |
| Pronunciation evidence uncertain | Low STT confidence or ambiguous alignment | No pronunciation correction; ask for repeat |
| End-of-session analysis failure | Timeout, invalid schema or model unavailable | Preserve deterministic rule-check evidence; skip LLM summary; do not block lesson completion |

The last three rows are implementation details consistent with the source's guardrails and fallback principle.

## 20. Observability and privacy

**[SOURCE DECISION]**

- Keep a local event log in SQLite.
- Telemetry is opt-in and limited to counts and timings.
- Do not collect audio or transcripts through telemetry.
- Crash reporting is opt-in.
- Learner can export a debug bundle and choose to share it.

Additional implementation requirements:

- Include model, prompt, content and analysis versions in local diagnostic records.
- Avoid logging private learner data.
- Keep model diagnostics separate from learning content and learner profile.
- Do not upload conversation audio or transcripts as a hidden fallback.
- Do not add cloud inference without an explicit product decision and revised privacy architecture.

## 21. Phase boundaries

| Capability | MVP | Phase 2 | Phase 3 |
|---|---|---|---|
| On-device STT/LLM/TTS cascade | Yes | Continue | Continue |
| Offline AI Talk | Yes | Continue | Continue |
| Free talk and role-play | Yes | Extend | Extend |
| Word-level pronunciation | Yes | Continue | Continue |
| Phoneme-level CTC/GOP | No | Yes | Continue |
| Streaming STT/live captions | No | Yes | Continue |
| Fine-tuned Whisper | No | Candidate roadmap | As validated |
| LLM fine-tuning on reviewed dialogues/JSON analysis | No | Candidate roadmap | As validated |
| AI debate/group discussion | No | Unlock at about B1 | Continue |
| Real-person rooms | No | No | Yes; requires backend, signaling and moderation |

## 22. Decisions still requiring approval or further specification

The parent document already selects the principal technologies. These remaining details should be resolved without changing that baseline.

| ID | Open item | What remains to decide |
|---|---|---|
| AI-01 | Exact model revisions | Pin tested model/checkpoint revisions, quantization files and checksums |
| AI-02 | Runtime packaging | Finalize compatible Android builds and native integration for `whisper.cpp`, `llama.cpp` and `sherpa-onnx` |
| AI-03 | Tier thresholds | Finalize RAM/performance thresholds from real-device tests |
| AI-04 | STT confidence | Calibrate confidence thresholds by tier, level and first language |
| AI-05 | Tutor prompt variants | Review and test complete prompts for each level and activity |
| AI-06 | Structured output schemas | Finalize JSON/GBNF schemas and parser contracts |
| AI-07 | Grammar checker | Evaluate Harper or another offline rule checker; approve only after false-correction testing |
| AI-08 | Error taxonomy | Approve controlled grammar, vocabulary and speaking error tags |
| AI-09 | Fluency rubric | Define teacher-reviewed observable criteria and validated thresholds |
| AI-10 | Learner memory retention | Finalize exact local records, retention and deletion behavior in the Data Model/Privacy specifications |
| AI-11 | Adaptive scoring | Finalize weights, mastery thresholds, tie-breaks and re-planning policy in the Adaptive Engine Specification |
| AI-12 | Exercise generation | Decide which task types may be generated at runtime versus pre-authored only |
| AI-13 | TTS voice selection | Test Kokoro voices and Piper fallback for clarity, speed, device load and licensing |
| AI-14 | Model evaluation | Run the 200-prompt/100-audio regression suite and record measured results |
| AI-15 | Fallback thresholds | Calibrate timeouts, retry counts and confidence thresholds on supported devices |

## 23. MVP acceptance criteria

The AI Learning & Intelligence System is ready for MVP integration only when:

1. The app uses the source-selected on-device model stack and pinned model versions.
2. Tier L, M and H model selection is implemented and benchmarked on real devices.
3. AI Talk supports offline free talk and role-play after packs are downloaded.
4. The voice pipeline follows the documented states and audio handling rules.
5. A1–A2 tutor replies follow the 1–2 short-sentence rule.
6. Prompt layers use the fixed persona, compact learner snapshot, lesson context and last six turns.
7. LLM output consumed by the app is schema-constrained and validated.
8. At most one correction is made per tutor turn.
9. Low-confidence STT never triggers an unsupported correction.
10. Grammar checks use offline rules and end-of-session LLM analysis.
11. Vocabulary checks use the approved vocabulary library and accept valid alternatives.
12. MVP pronunciation feedback remains word-level.
13. Fluency evidence is not based on speaking speed alone.
14. Learner mistake history is stored as structured local evidence.
15. Personalization uses the five onboarding answers and the three-minute spoken placement test.
16. Adaptive decisions are deterministic and re-plan weekly and after three consecutive failures on a skill.
17. Every AI feature has a scripted fallback.
18. Model and prompt changes run the fixed regression suite.
19. Provisional quality gates are measured and results documented.
20. Audio remains on-device and telemetry contains no audio or transcripts.
21. Model licenses and voice asset rights are verified before release.

## 24. Instructions for the implementation agent

1. Read the current Product & Engineering Documentation Pack first. It is authoritative.
2. Do not substitute a cloud LLM, cloud STT or cloud TTS provider.
3. Use the source-selected stack: Silero VAD, `whisper.cpp` with Whisper, `llama.cpp` with Qwen3 (optional Gemma 3n Tier H), Kokoro, Piper fallback and the documented pronunciation approach.
4. Keep inference on-device and audio local.
5. Implement the deterministic application layer separately from the generative model.
6. Never let the LLM directly set official CEFR level, mastery or lesson progression.
7. Use constrained structured output for data consumed by the app.
8. Use the approved vocabulary and grammar libraries for lexical and grammar constraints.
9. Do not rely on the small tutor LLM for authoritative Hindi explanations.
10. Do not implement phoneme-level scoring in MVP.
11. Do not add live streaming captions in MVP; the source places them in Phase 2.
12. Provide a scripted fallback for every AI feature.
13. Do not claim provisional latency or quality targets have been met without measurements.
14. Verify exact model, runtime, checkpoint and voice licenses before shipping.
15. Do not upload learner audio or transcripts as telemetry or hidden cloud fallback.
16. Keep unresolved thresholds and scoring policies in the decision log; do not invent values.
17. Do not modify unrelated app architecture or backend services as part of this work without explicit approval.

---

**End of specification.**
