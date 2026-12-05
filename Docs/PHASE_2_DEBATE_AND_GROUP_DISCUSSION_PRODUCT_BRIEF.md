# SpeakBuddy — Phase 2 Debate and AI Group Discussion Product Brief

**Date:** 5 December 2026  
**Branch:** `feat/android-frontend-foundation`  
**Status:** Planning brief — proposed interaction defaults; not an implementation or assessment-policy approval  
**Parent authority:** `Docs/Product & Engineering Documentation Pack.md`, FR-13 and `Docs/Specialized_Learning_and_Practice_Features_Specification.md`, Sections 5.5–5.6

## 1. Purpose and release boundary

Define a coherent, high-quality Phase 2 experience for:

1. **AI Debate:** one learner and one simulated AI opponent.
2. **AI Group Discussion:** one learner and three simulated AI participants.

The parent pack identifies AI debate and group discussion as Phase 2 features, unlocked at about B1. The detailed workflows and AI behavior in the companion specification are marked `[PROPOSED]`; this brief keeps them proposed until curriculum, product and evaluation review is complete.

This document does not move either feature into the MVP. The roadmap's Phase 2 entry condition remains: MVP stable and separate review, followed by signed Phase 2 acceptance. FE-18 passing CI is not evidence that the MVP is production-stable.

## 2. Planning defaults

The user has asked to move forward with the recommended approach. Use these defaults to shape UX and engineering planning; retain them as planning defaults rather than silently treating unresolved policy or evaluation decisions as approved.

| Decision | Planning default |
|---|---|
| Feature scope | Both Debate and simulated AI Group Discussion |
| Group size | Three AI participants plus the learner |
| Interaction | Voice-first, with text fallback |
| Feedback | Detailed review after the session; avoid interrupting the learner's speaking turn |
| Topics | Reviewed, bundled offline topic library first |
| AI turns | Sequential; never play multiple AI voices simultaneously |
| Runtime | Android-first, on-device/offline; no cloud inference or audio upload |
| Phase boundary | Real-person rooms remain Phase 3 |

## 3. Learner eligibility and difficulty

- Source alignment: both features target approximately B1 and above.
- Do not invent an exact numeric CEFR threshold or automatically unlock based on an unvalidated score.
- Until a validated placement/access rule exists, the UI must describe availability as a planned level-appropriate experience rather than assert that the learner has achieved B1.
- Difficulty adaptation may adjust vocabulary support, sentence starters, turn length and argument scaffolding only when the rules and content are reviewed.
- Language ability and argument quality must be evaluated separately.

## 4. Experience A — AI Debate

### 4.1 Learning outcomes

Help learners state a position, organize reasons, provide examples, respond to counterarguments and conclude clearly in spoken English.

### 4.2 Proposed learner journey

1. **Choose a motion:** browse reviewed topics with a short neutral description and difficulty label.
2. **Understand the format:** show the motion, objective, expected stages and a concise explanation of the task.
3. **Choose a side:** learner selects a side where the motion supports a balanced discussion; otherwise the app assigns a side and explains it.
4. **Prepare:** optional preparation card with key vocabulary, useful expressions and an argument outline. Do not write a personal argument that the learner cannot explain.
5. **Opening:** AI opponent presents a concise opening position.
6. **Learner response:** learner speaks; text entry remains an accessible fallback.
7. **Counterargument:** AI responds to the learner's stated reasoning, not to presumed beliefs or identity.
8. **Rebuttal:** learner answers the counterargument.
9. **Conclusion:** learner gives a short closing statement.
10. **Review:** show evidence-based language feedback and a separate argument-structure reflection; allow a retry of one stage or the full debate.

### 4.3 Debate interaction principles

- Challenge reasoning, never attack the learner.
- Present balanced opposing arguments and avoid presenting contested claims as settled facts.
- Do not score political, religious or ideological alignment.
- Distinguish argument strength from English fluency and grammatical accuracy.
- Offer a simpler scaffold when the learner is stuck.
- Keep prompts age-appropriate; the approved age/child-safety policy remains an external gate.
- Avoid requiring the learner to disclose personal or sensitive experiences.

## 5. Experience B — Simulated AI Group Discussion

### 5.1 Learning outcomes

Help learners express opinions, give reasons/examples, respond to different viewpoints, agree/disagree respectfully, take turns and summarize a discussion.

### 5.2 Proposed participant design

Three AI participants, each with a distinct discussion function rather than a fictional human biography:

- **Analytical contributor:** introduces structured reasons and examples.
- **Critical contributor:** asks clarifying questions and surfaces alternative viewpoints.
- **Inclusive facilitator:** invites the learner to contribute, asks follow-up questions and helps the discussion move forward.

These are interaction roles, not claims that the AI participants are real people. Names, avatars, voice identities and persona details remain design decisions.

### 5.3 Proposed learner journey

1. Choose a reviewed discussion topic.
2. Review the discussion objective, key vocabulary and optional useful expressions.
3. Enter a clearly labelled simulated discussion room.
4. AI participants introduce different viewpoints in short, sequential turns.
5. The learner contributes by giving an opinion, reason, example, question, respectful disagreement or summary.
6. The facilitator invites the learner back in when they have not had a meaningful turn; it must not pressure or shame the learner.
7. The group explores the topic through controlled turn-taking, with no overlapping AI audio.
8. The learner summarizes the discussion.
9. Review the learner's contributions and language evidence; offer a retry with a new prompt or role.

### 5.4 Turn-management principles

- Only one participant speaks at a time.
- Keep each AI turn concise and level-appropriate.
- Provide pause, replay, repeat, skip-with-explanation and exit controls where supported.
- Let the learner request a hint or useful expression without losing their place.
- Text transcript/captions must remain synchronized with the active turn when the selected speech runtime supports this.
- Never imply that AI participants are human peers or that a live social room exists.

## 6. Shared session experience

Both modes should share a common practice shell while retaining separate task orchestration.

**Shared learner-facing capabilities (proposed):**
- Session introduction and objective.
- Topic/motion card and vocabulary support.
- Voice capture state and clear microphone permission rationale.
- Text fallback when speech is unavailable or the learner prefers typing.
- Active speaker/turn indicator.
- Repeat/replay and pause controls.
- Optional transcript/captions.
- Recoverable low-confidence speech recognition: ask the learner to repeat rather than fabricate a correction.
- Session exit confirmation when an active turn would be lost.
- Detailed post-session review and retry.

Do not add inert controls. A control is visible only when its behavior is implemented and available on the device.

## 7. Feedback and evaluation policy

### 7.1 Debate evidence dimensions — proposed

- Position clarity.
- Reasoning structure.
- Relevant supporting examples.
- Response to a counterargument.
- Conclusion clarity.
- Spoken intelligibility and level-appropriate language.

### 7.2 Group discussion evidence dimensions — proposed

- Relevant contributions.
- Clarity of opinion.
- Reasons and examples.
- Response to another viewpoint.
- Respectful turn-taking.
- Spoken intelligibility and use of target expressions.

### 7.3 Feedback presentation

Use two separate sections:

1. **English communication:** intelligibility, clarity, grammar/vocabulary evidence and one or two actionable language improvements.
2. **Discussion/argument skills:** structure, relevance, reasoning and response to viewpoints.

Do not combine them into a single proficiency score. Do not show numeric scores until a teacher-reviewed rubric, calibration dataset, confidence rules and evaluation thresholds are approved. A single debate or discussion must never assign or change general CEFR placement.

## 8. Offline content strategy

Start with a small reviewed offline topic library rather than unconstrained topic generation.

Each topic record will eventually need a reviewed schema containing:
- Stable topic ID and version.
- Mode compatibility: debate, group discussion or both.
- Neutral title and short context.
- Motion or discussion question.
- Learning objective.
- Difficulty metadata (not an unvalidated learner placement).
- Vocabulary and useful expressions.
- Balanced viewpoint notes and safety review.
- Content provenance, reviewer and licence status.
- Locale/help-language availability.

Exact topic count, topic list, localization coverage, age classification and licensing are `[OPEN]`. Do not invent a content catalogue or claim review is complete.

## 9. Proposed engineering architecture

Keep the architecture local-first and aligned with the parent system:

- **Shared speaking session shell:** lifecycle, permissions, active turn, pause/exit, transcript presentation and fallback.
- **Debate orchestrator:** motion, side, opening, response, counterargument, rebuttal and conclusion state transitions.
- **Group discussion orchestrator:** participant queue, facilitator invitations, sequential turns and learner contribution state.
- **On-device speech adapters:** capture, VAD, STT, confidence, optional captions and TTS; use only approved and measured runtimes.
- **Offline topic registry:** validated, versioned and licensed topic content.
- **Review composer:** separates language evidence from task reasoning evidence; no unvalidated score.
- **Local session record:** persistence only after data fields, retention, deletion and recovery semantics are approved.

Do not add cloud inference, remote speech processing, audio uploads, remote rooms, mandatory authentication or a backend for these simulated sessions. The actual model stack and runtime availability remain gated by the parent model evaluation and device acceptance work.

## 10. Safety, privacy and accessibility

- Audio remains on-device; do not persist raw recordings by default.
- Do not upload speech, transcripts or session content.
- Use age-appropriate, balanced and non-inflammatory reviewed topics.
- Do not generate personal attacks, targeted harassment or persuasive extremist content.
- Do not infer or score a learner's ideology, identity or personal beliefs.
- Explain microphone permission at the point of use and request it only after an explicit learner action.
- Provide text fallback and accessible controls.
- Support system text scaling, TalkBack semantics, reduced motion, keyboard behavior and recoverable interruption.
- Exact age policy, consent, data retention and deletion semantics remain `[OPEN]`.

## 11. Dependencies and release gates

Phase 2 implementation must not begin as a production feature until the roadmap's MVP-stability and separate-review gate is met. Required dependencies include:

1. Approved MVP release/stability review and signed Phase 2 scope.
2. Verified on-device speech capture and selected STT/TTS runtime on representative Tier L/M devices.
3. Measured low-confidence handling and speech latency.
4. Approved topic content, licensing and age/safety review.
5. Teacher-reviewed feedback rubrics and evaluation dataset.
6. Approved local session persistence, retention and deletion contract.
7. Accessibility and interruption/recovery acceptance criteria.

A successful Android APK build alone does not satisfy these gates.

## 12. Delivery sequence after the gate

| Step | Workstream | Exit condition |
|---|---|---|
| P2-01 | Product, curriculum and safety review | Scope, topic policy and open decisions signed |
| P2-02 | UX flow and screen/state inventory | Debate and group discussion journeys reviewed |
| P2-03 | Shared speaking-session contract | Turn, pause, repeat, exit and fallback states tested |
| P2-04 | Offline topic registry | Schema, provenance and validation tests pass |
| P2-05 | Debate orchestrator | Deterministic state and safety tests pass |
| P2-06 | Group discussion orchestrator | Sequential multi-agent turn tests pass |
| P2-07 | On-device speech integration | Device, privacy, confidence and latency gates pass |
| P2-08 | Feedback and evaluation | Teacher-reviewed rubric and calibration gates pass |
| P2-09 | Accessibility, resilience and offline QA | Android acceptance suite passes |
| P2-10 | Phase 2 acceptance review | Product owner signs release acceptance |

## 13. Open decisions — do not silently resolve

- Exact unlock rule and evidence required for approximately B1 access.
- Debate duration, turn limits and whether learners can choose/receive a side.
- Group discussion session duration and turn-count limits.
- AI participant names, visual identity, voice selection and voice licensing.
- Exact offline topic list, count, localization and content review ownership.
- Whether transcripts are stored locally; if so, retention and deletion semantics.
- Whether any rubric can display numeric scores and how it is calibrated.
- Age eligibility, child safety, consent and sensitive-topic policy.
- Supported Android device tiers and degraded-mode behavior.
- Exact on-device STT/TTS models, artifact versions, licenses and measured performance.

## 14. Explicit exclusions

- Real-person rooms, matching, signaling, moderation/report/block: Phase 3.
- Cloud AI, cloud speech processing, audio uploads and server-hosted live sessions.
- Leaderboards, public rankings and ideology scoring.
- Unvalidated CEFR placement or generic proficiency scores from a single session.
- Unreviewed free-form topic generation as the default topic source.
- Persistent raw audio recordings.
