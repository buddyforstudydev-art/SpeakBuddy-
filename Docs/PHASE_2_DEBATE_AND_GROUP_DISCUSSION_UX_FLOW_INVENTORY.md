# SpeakBuddy — Phase 2 Debate and Group Discussion UX Flow Inventory

**Date:** 5 December 2026  
**Branch:** `feat/android-frontend-foundation`  
**Status:** Proposed UX inventory — design planning only  
**Depends on:** `Docs/PHASE_2_DEBATE_AND_GROUP_DISCUSSION_PRODUCT_BRIEF.md`  
**Implementation gate:** MVP stability + separate Phase 2 review + approved speech/content/policy dependencies

## 1. UX objectives

- Make the difference between Debate and Group Discussion immediately understandable.
- Keep the learner focused on speaking rather than managing a complicated interface.
- Make every AI participant visibly simulated.
- Preserve a clear active-speaker and turn state; never overlap AI voices.
- Offer text fallback without making the learner feel that voice is mandatory.
- Separate language-learning feedback from reasoning/discussion feedback.
- Make pause, retry, exit and recovery predictable.
- Keep the offline/local-first product promise visible and truthful.

## 2. Entry and navigation

**Proposed entry:** two feature cards in the existing Practice area:
- Debate — practise building an argument and responding to a counterargument.
- Group Discussion — practise sharing ideas and responding to different viewpoints.

The cards should be introduced only when the Phase 2 feature gate is approved. Exact availability/lock copy depends on an approved learner-level rule; do not hardcode a CEFR threshold yet.

Do not add new bottom tabs. Keep the existing five-tab navigation unchanged. Proposed route names below are conceptual identifiers, not approved Expo Router paths.

## 3. Shared screen inventory

| Screen | Purpose | Primary actions |
|---|---|---|
| Practice entry | Explain both modes and their learning outcomes | Open Debate / Open Group Discussion |
| Topic library | Browse reviewed offline topics | Select topic, filter by mode/difficulty |
| Session briefing | Explain objective, format, vocabulary and controls | Start, view useful expressions, back |
| Preparation | Optional outline and vocabulary support | Begin session, hide preparation |
| Active session | Focused voice/text turn-taking workspace | Speak/type, submit, repeat, pause, hint, exit |
| Pause/recovery sheet | Explain paused/interrupted state and current turn | Resume, restart turn, exit |
| Session summary | Summarize what happened without unsupported score claims | View detailed review, retry, finish |
| Detailed review | Show language evidence and task-skill observations separately | Retry a stage, retry session, finish |

## 4. Debate-specific flow

### 4.1 Topic and side selection
- Show the motion, a short neutral context note and the learning objective.
- Show both sides in balanced language.
- Allow the learner to choose a side only when the reviewed topic supports a fair argument on both sides.
- If a side is assigned, explain that assignment and allow a skip/retry only if approved by the final task policy.

### 4.2 Preparation
- Optional vocabulary and useful expressions.
- Optional argument outline: position → reason → example.
- No generated personal biography, fabricated personal experience or ready-made essay to memorize.

### 4.3 Active debate stages
1. AI opening argument.
2. Learner opening response.
3. AI counterargument.
4. Learner rebuttal.
5. Learner conclusion.
6. Review.

The active stage indicator must always show whose turn it is and what the learner is expected to do next. Exact time limits and number of retries remain open.

## 5. Group Discussion-specific flow

### 5.1 Topic and briefing
- Show topic, objective, expected discussion behaviors and optional vocabulary.
- Clearly label the room as a simulation with three AI participants and the learner.

### 5.2 Participant introduction
- Introduce the three discussion roles with short role descriptions.
- Avoid fictional personal histories or claims that they are real classmates.
- Voice/persona naming and visual identity remain open.

### 5.3 Active discussion
- Queue participant turns sequentially.
- Use the facilitator role to invite the learner when appropriate.
- Learner contribution types may include opinion, reason, example, clarification question, respectful disagreement or summary.
- Keep an explicit turn queue and active-speaker indicator.
- Provide a learner summary turn before the session ends.

## 6. Active-session layout

**Proposed hierarchy:**
1. Compact session header: mode, topic and exit action.
2. Stage/turn progress: current stage and next expected action.
3. Active speaker card: AI role label or “Your turn”.
4. Main prompt/transcript: readable, bounded text area.
5. Voice capture control: only when permission and runtime are available; explicit recording/listening state.
6. Text fallback: accessible input and submit action.
7. Secondary controls: repeat/replay, hint, pause and transcript visibility.

Do not show a microphone waveform, live transcript, speaker animation or timer unless it is backed by actual runtime state. Do not use decorative animation as a substitute for speech recognition progress.

## 7. Required states and recovery

| State | Expected UX |
|---|---|
| Topic list loading | Shared loading state; no blank screen |
| No reviewed topics | Explain that content is unavailable; do not invent topics |
| Topic unavailable/invalid | Recover to topic library |
| Session preparing | Clear progress and safe cancel |
| AI turn playing | Identify active simulated participant; learner input disabled until turn ends |
| Learner turn ready | Show prompt and voice/text options |
| Microphone permission not requested | Explain why permission is needed before explicit Start |
| Permission denied | Offer text fallback and clear Settings guidance; never loop permission prompts |
| Speech capture unavailable | Keep text fallback usable |
| Low-confidence transcription | Ask learner to repeat or type; do not produce corrective feedback from uncertain text |
| AI response unavailable | Use an authored, reviewed scripted fallback and label it appropriately |
| Offline topic available | Allow session to continue without network |
| Topic pack unavailable | Explain the local availability state and offer return to library |
| Paused | Preserve the current stage and show Resume |
| App backgrounded/interrupted | Stop capture safely; resume only from a known safe state |
| Exit with unsent turn | Explain whether the turn will be discarded; require confirmation |
| Session complete | Move to summary once; prevent duplicate completion |
| Summary unavailable | Show recoverable error and retain safe navigation |
| Low storage/database failure | Do not silently discard or claim a saved session; follow approved persistence policy |

## 8. Feedback screen structure

The review should have two clearly separated sections:

### English communication
- One or two high-value corrections or improvements.
- Clear examples of the learner's own wording and a suggested alternative only when the transcript confidence is sufficient.
- Vocabulary/phrase suggestions tied to the selected topic.
- No accent-reduction framing.

### Task performance
- Debate: position, reasoning, examples, counterargument response and conclusion.
- Group discussion: relevant contributions, response to others, turn-taking and summary.

Numeric scores, grade bands, progress changes and CEFR claims remain unavailable until a validated rubric and evidence policy are approved.

## 9. Accessibility and inclusive interaction

- Use semantic headings, labels, selected/disabled/busy states and live announcements.
- Support system text scaling and TalkBack focus order.
- Ensure text fallback is a complete interaction path, not a disabled placeholder.
- Provide replay/repeat controls for learners who need additional processing time.
- Avoid relying on color, audio tone or animation alone to communicate turn state.
- Respect reduced-motion settings.
- Keep keyboard, Back, safe-area and touch-target behavior consistent with the existing app foundation.

## 10. Proposed conceptual routes

These names are placeholders for route planning only; no route should be added before the implementation gate.

- `/practice/debate`
- `/practice/debate/topics`
- `/practice/debate/session/[sessionId]`
- `/practice/debate/summary/[sessionId]`
- `/practice/group-discussion`
- `/practice/group-discussion/topics`
- `/practice/group-discussion/session/[sessionId]`
- `/practice/group-discussion/summary/[sessionId]`

The exact route shape should be reconciled with the current route registry and navigation specification before implementation.

## 11. Acceptance criteria for the UX design phase

- [ ] Learners can explain the difference between Debate and Group Discussion before starting.
- [ ] Every screen has loading, empty, unavailable and recoverable-error behavior where applicable.
- [ ] Voice and text interaction paths are both specified.
- [ ] The active speaker and next expected action are always clear.
- [ ] AI turns are sequential and visibly simulated.
- [ ] Pause, repeat, hint, exit and interruption recovery are specified.
- [ ] Feedback separates English communication from reasoning/discussion skills.
- [ ] No unsupported score, CEFR claim, persistent recording or AI capability is implied.
- [ ] Accessibility review covers TalkBack, text scaling, reduced motion, keyboard and touch targets.
- [ ] Product, curriculum, safety and evaluation owners review the flows before engineering implementation.

## 12. Open decisions

- Exact route naming and navigation placement.
- Topic-library filters, topic count and content metadata.
- Debate time limits, side assignment and retry behavior.
- Group discussion turn limits and facilitator intervention frequency.
- Voice identities, avatar/persona naming and replay policy.
- Whether transcripts are ephemeral or persisted locally.
- Session resume semantics after process termination.
- Detailed feedback layout and any numeric scoring policy.
- Exact B1 access rule and child/age policy.

