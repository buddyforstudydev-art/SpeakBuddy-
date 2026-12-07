# SpeakBuddy — Application UI/UX and Wireframe Specification

**Document:** 6 — Application UI/UX and Wireframes  
**Version:** 0.4  
**Status:** Draft for product and design review  
**Scope:** MVP learner experience, proposed web experience, and separately scoped admin experience  
**Authority:** Speak Buddy — Product & Engineering Documentation Pack, Draft v0.1, 24 November 2026

---

## 1. Purpose

This document defines the proposed information architecture, screen inventory, low-fidelity wireframes, reusable components, interaction rules, and UI states for SpeakBuddy.

It is intended for product design, frontend/mobile engineering, content, QA, and the AI coding agent. It is a screen-level implementation reference, not a final visual design file.

### 1.1 Source-of-truth and decision labels

The parent Product & Engineering Documentation Pack is authoritative for product scope, technical architecture, and MVP/Phase 2/3 boundaries.

- **[SOURCE]** — explicitly present in the parent documentation pack or previously approved SpeakBuddy specifications.
- **[PROPOSED]** — a UX or information-architecture recommendation introduced here to make the screens implementable; requires review.
- **[OPEN]** — not settled by the source and requires an explicit decision.
- **[M] / [2] / [3]** — MVP, Phase 2, Phase 3.

Do not silently turn a proposed layout, web product, admin feature, design token, or interaction into an approved product requirement.

### 1.2 Important scope clarification

The parent pack specifies an **Android-first mobile application**, with the UI layer using **React Native (TypeScript) if the team is strongest in React, or Flutter as an equal alternative**. It lists the core learner navigation as:

`Onboarding · Today · Path · Practice · Progress · Me`

The parent pack does **not** define a web learner application, a web/mobile parity commitment, or an admin dashboard product specification. The web and admin sections in this document are therefore proposed extensions and must be approved before implementation. Do not assume that the web client should be built using a particular framework or that it shares all mobile capabilities.

---

## 2. Product and UX principles

1. **First spoken sentence quickly.** The product goal is to help a new learner speak a first sentence within two minutes of install.
2. **Low-friction onboarding.** Five short onboarding questions feed the personalized four-week plan.
3. **Practice-first navigation.** The learner should reach today's lesson or AI Talk without navigating through multiple menus.
4. **One clear next action.** Every primary learner screen should make the next recommended action obvious.
5. **Visible learning rationale.** Every roadmap lesson card should explain “Why this lesson?”.
6. **Level-appropriate simplicity.** The interface should not overwhelm A1 learners with advanced terminology or too many metrics.
7. **Private, confidence-building practice.** Avoid public rankings, social comparison, and judgemental language.
8. **Offline-first.** Every MVP feature must work in airplane mode after required packs are downloaded.
9. **Evidence-based progress.** Progress screens use real speaking and learning evidence, not merely app opens.
10. **Accessible by default.** Support text scaling, captions, slow speech, clear focus, and non-colour status indicators.

---

## 3. Platform scope and navigation

### 3.1 Mobile application [SOURCE]

**Primary platform:** Android first.  
**UI technology:** React Native (TypeScript) if the team is strongest in React; Flutter is an equal alternative. Do not choose between them in this UI document.

Proposed primary navigation based on the parent pack:

| Destination | Purpose | Primary action |
|---|---|---|
| Today | Daily learning overview | Continue today's recommended activity |
| Path | Personalized four-week plan and CEFR curriculum | Open the next lesson |
| Practice | Vocabulary, grammar, listening, pronunciation, and AI Talk entry points | Start a practice mode |
| Progress | Skill development, streak, vocabulary coverage, speaking evidence | Review improvement |
| Me | Learner profile, preferences, downloads, privacy and settings | Manage account/device preferences |

The Today screen is the default post-onboarding destination.

### 3.2 Web learner application [OPEN / PROPOSED]

A web learner application is requested in this task but is not specified in the parent pack.

Proposed responsive web navigation:
- Left sidebar on desktop: Today, Learning Path, Practice, Progress, Profile.
- Compact top navigation or drawer on small screens.
- Main content column with a maximum readable width.
- Practice and lesson layouts should adapt to keyboard, microphone, and audio controls.

**Important capability constraint:** Browser microphone access, local model runtime support, offline storage, background execution, and device performance must be validated independently. Do not promise full parity with the Android on-device AI experience until a technical spike proves it. If a web build cannot run the selected local models reliably, it must not silently switch to cloud AI.

### 3.3 Admin dashboard [OPEN / PROPOSED]

The parent pack does not define an admin dashboard or content-management architecture. The admin interface below is a proposed internal content and quality-management surface, not part of the learner MVP until approved.

Proposed areas:
- Overview.
- Curriculum and lesson management.
- Vocabulary and phrase library.
- Grammar library.
- Listening assets.
- Speaking scenarios and dialogue scripts.
- Model/content pack release status.
- Content QA and review queue.
- Evaluation reports.
- Roles and audit history.

No learner audio or transcripts should be exposed in the admin dashboard. The parent privacy rule that audio never leaves the device remains authoritative.

---

## 4. Information architecture

### 4.1 Learner application map

```text
SpeakBuddy
├── First launch
│   ├── Welcome
│   ├── Language/help-language confirmation [Hindi first for MVP]
│   ├── Five onboarding questions
│   ├── Microphone explanation and permission (when needed)
│   ├── Three-minute spoken placement test
│   ├── Placement result (A1–B2 estimate + evidence/weak areas)
│   ├── Personalized four-week plan
│   └── Today
│
├── Today
│   ├── Daily recommendation
│   ├── Continue learning
│   ├── Quick AI Talk entry
│   ├── Review due
│   └── Weekly progress preview
│
├── Path
│   ├── Current CEFR estimate
│   ├── Four-week plan
│   ├── CEFR level navigation
│   ├── Module
│   ├── Unit
│   └── Lesson
│
├── Practice
│   ├── Vocabulary
│   ├── Grammar in use
│   ├── Listening
│   ├── Speaking
│   │   ├── Guided dialogue
│   │   ├── Role-play
│   │   └── Free talk / AI Talk
│   └── Pronunciation
│
├── Lesson player
│   ├── Repeat
│   ├── Read aloud
│   ├── Sentence completion
│   ├── Quick-fire Q&A
│   ├── Listen-and-pick
│   └── Guided dialogue
│
├── Progress
│   ├── Skills
│   ├── Speaking activity
│   ├── Vocabulary coverage
│   ├── Streak
│   ├── Review history
│   └── Weekly summary
│
└── Me
    ├── Learner profile
    ├── Learning preferences
    ├── Help language
    ├── Audio and speech settings
    ├── Model/content downloads
    ├── Offline status
    ├── Privacy and local data controls
    └── About / support
```

### 4.2 Core navigation rules [PROPOSED]

- Keep the five primary destinations visible in the mobile bottom navigation.
- Keep the primary action on Today above secondary information.
- Avoid placing lesson content behind profile/settings navigation.
- Preserve the learner's current lesson and session state when switching tabs.
- Use a consistent back behaviour and do not unexpectedly discard an active speaking session.
- Show a persistent offline indicator only when it changes what the learner can do or when a download is required.

---

## 5. Onboarding screens

### 5.1 Welcome screen [PROPOSED]

**Goal:** explain the value and move the learner into setup quickly.

```text
┌──────────────────────────────────┐
│            SpeakBuddy             │
│                                  │
│     Speak English with confidence│
│                                  │
│  Short daily practice. Personal  │
│  guidance. Practice on your phone│
│                                  │
│        [ Get started ]           │
│                                  │
│  Already started? [ Continue ]   │
└──────────────────────────────────┘
```

Requirements:
- One primary CTA.
- Avoid long marketing paragraphs.
- Do not request microphone permission on this screen.
- Do not promise unsupported capabilities or guaranteed fluency outcomes.

### 5.2 Five onboarding questions [SOURCE]

The five required questions are:
1. Goal.
2. Deadline.
3. Daily minutes available.
4. Native language.
5. Speaking comfort.

Proposed interaction: one question per screen, with progress indicator and a clear back action. Store answers locally and allow the learner to revise them later.

```text
┌──────────────────────────────────┐
│  Set up your learning plan       │
│  ● ● ○ ○ ○                       │
│                                  │
│  What is your main goal?         │
│                                  │
│  ( ) Speak confidently           │
│  ( ) College / study              │
│  ( ) Job / interview              │
│  ( ) Daily conversation           │
│                                  │
│  [ Back ]          [ Continue ]  │
└──────────────────────────────────┘
```

The options above are illustrative UI copy. Product must approve the exact values and whether multiple goals are allowed.

### 5.3 Help language

The parent pack specifies Hindi-first support for regional-medium starters and human-written Hindi explanations stored with each lesson. Do not add additional help languages to MVP without a scope decision.

### 5.4 Microphone permission

Ask for microphone permission only when the learner reaches a speaking task or diagnostic step that requires it. Explain:
- Why the microphone is needed.
- That speech processing is on-device.
- That audio does not leave the device.
- What the learner can do if permission is denied.

The precise platform permission copy must be reviewed against actual implementation and privacy behaviour.

---

## 6. Diagnostic assessment screens

The diagnostic is a three-minute spoken placement test. The diagnostic specification defines the assessment itself; this document defines its UI.

### 6.1 Assessment introduction

```text
┌──────────────────────────────────┐
│  Your speaking check             │
│                                  │
│  About 3 minutes                 │
│  Speak naturally. Mistakes are   │
│  okay. This helps us choose your │
│  starting level.                 │
│                                  │
│  [ Check microphone ]            │
│  [ Start assessment ]            │
│                                  │
│  You can retry if speech is not  │
│  recognized clearly.             │
└──────────────────────────────────┘
```

### 6.2 Assessment task screen

The source diagnostic consists of five tasks:
1. Personal response.
2. Read aloud.
3. Listening response.
4. Description.
5. Follow-up interaction.

```text
┌──────────────────────────────────┐
│  Speaking check          2 of 5  │
│  ━━━━━━━━━━━━━░░░░               │
│                                  │
│  Tell us about your daily routine│
│                                  │
│  [ Listen to prompt ]            │
│                                  │
│          [ microphone ]          │
│        Listening / Recording     │
│                                  │
│  [ Finish speaking ]             │
│                                  │
│  You can take your time.         │
└──────────────────────────────────┘
```

Requirements:
- Show task progress without creating unnecessary time pressure.
- Show clear recording/listening states.
- Allow tap-to-finish.
- Do not show a live transcript in MVP; show the transcript after the utterance completes.
- If recognition confidence is low, request a repeat rather than marking the answer wrong.
- Save assessment progress safely if the app is interrupted, subject to diagnostic rules.

### 6.3 Placement result screen

```text
┌──────────────────────────────────┐
│  Your starting point             │
│                                  │
│          A2 estimate             │
│      Elementary / Waystage       │
│                                  │
│  Areas to practise               │
│  • Speaking confidence           │
│  • Sentence formation            │
│  • Word-level clarity            │
│                                  │
│  [ View my learning plan ]       │
│                                  │
│  Assessment confidence: Medium   │
└──────────────────────────────────┘
```

The level and weak areas must come from assessment evidence. The example is illustrative only. Do not force a result into A1–B2 if evidence is insufficient; follow the Diagnostic Assessment Specification.

---

## 7. Personalized roadmap and CEFR curriculum navigation

### 7.1 Learning Path screen

The parent pack requires a personalized four-week plan and a “why this lesson” reason on every lesson card.

```text
┌──────────────────────────────────┐
│  Learning Path                   │
│  Current estimate: A2            │
│                                  │
│  Week 1  ━━━━━━━░░░               │
│  Your focus: everyday speaking   │
│                                  │
│  TODAY                            │
│  ┌────────────────────────────┐  │
│  │ Introduce yourself         │  │
│  │ Speaking · 10 min          │  │
│  │ Why: practise clear        │  │
│  │ personal introductions     │  │
│  │ [ Start lesson ]           │  │
│  └────────────────────────────┘  │
│                                  │
│  NEXT                             │
│  [ Daily routines ]              │
│  [ Asking questions ]            │
│                                  │
│  [Today] [Path] [Practice] ...   │
└──────────────────────────────────┘
```

Card requirements:
- Lesson title.
- Skill/activity type.
- Estimated duration if configured.
- Completion state.
- “Why this lesson?” rationale.
- Primary action.
- Locked/available state only when justified by curriculum rules.

### 7.2 CEFR navigation [PROPOSED]

The curriculum should be navigable by level, module, unit, and lesson.

```text
Learning Path
└── CEFR level
    ├── Module
    │   ├── Unit
    │   │   ├── Lesson
    │   │   ├── Lesson
    │   │   └── Review
    │   └── Unit
    └── Module
```

MVP placement estimates A1–B2. The curriculum content architecture may describe Pre-A1 through C2, but do not expose levels or content as available until the corresponding curriculum has been authored, reviewed, and released.

The learner should see:
- Current recommended level.
- Other available levels, where appropriate.
- Units and lesson completion.
- Prerequisites or readiness explanations.
- A clear return to the personalized four-week plan.

Do not imply that completing a single lesson automatically changes the learner's CEFR level.

---

## 8. Learner dashboard — Today

### 8.1 Purpose

Today is the learner's home screen. It should answer:
- What should I do next?
- Why is it recommended?
- How much progress have I made this week?
- Can I practise now?

### 8.2 Wireframe

```text
┌──────────────────────────────────┐
│  Good morning                    │
│  Your English practice           │
│                                  │
│  ┌────────────────────────────┐  │
│  │ TODAY'S RECOMMENDATION     │  │
│  │ Everyday conversations    │  │
│  │ Why: strengthen short      │  │
│  │ spoken responses           │  │
│  │ [ Continue ]               │  │
│  └────────────────────────────┘  │
│                                  │
│  Quick practice                  │
│  [ AI Talk ] [ Vocabulary ]      │
│                                  │
│  This week                       │
│  Speaking: 18 min                │
│  Lessons: 3                      │
│  Vocabulary: 42 words reviewed  │
│                                  │
│  Review due                      │
│  [ Review words ]                │
│                                  │
│  Today  Path  Practice  Progress Me
└──────────────────────────────────┘
```

All numbers above are placeholders. Bind actual data from local progress records; never ship sample values as learner metrics.

---

## 9. Lesson player

### 9.1 Required activity types [SOURCE]

The MVP lesson player supports:
1. Repeat.
2. Read aloud.
3. Sentence completion.
4. Quick-fire Q&A.
5. Listen-and-pick.
6. Guided dialogue.

### 9.2 Common lesson layout [PROPOSED]

```text
┌──────────────────────────────────┐
│  ← Lesson             3 of 6     │
│  ━━━━━━━━━━━━━░░░                │
│                                  │
│  ACTIVITY: REPEAT                │
│                                  │
│  Listen and repeat this sentence │
│                                  │
│  "I usually wake up at seven."   │
│                                  │
│  [ Play audio ]                  │
│                                  │
│          [ microphone ]          │
│          [ Finish ]              │
│                                  │
│  [ Need help? ]                  │
└──────────────────────────────────┘
```

### 9.3 Activity-specific behaviour

| Activity | Primary UI | Result |
|---|---|---|
| Repeat | Reference sentence, audio playback, microphone | Attempt result and supported word feedback |
| Read aloud | Visible passage/sentence, audio playback, microphone | Post-utterance transcript and word-level evidence |
| Sentence completion | Sentence with missing segment and answer control | Correctness and short explanation |
| Quick-fire Q&A | One question at a time, spoken response | Response evidence and next question |
| Listen-and-pick | Audio prompt and answer choices | Selection feedback |
| Guided dialogue | Scenario, tutor turn, learner response controls | Dialogue progression and session summary |

### 9.4 Lesson completion

Show:
- Activities completed.
- Skills practised.
- Correct/incorrect or completed status where meaningful.
- One or two useful learning observations.
- Next recommended lesson or review.

Do not use a generic percentage if the activity does not produce a meaningful score.

---

## 10. Vocabulary learning interface

### 10.1 Core requirements

The parent pack requires a 3,000-word vocabulary system, a coverage meter, and spaced review. The Educational Content Library Specification defines vocabulary metadata and phrase records.

### 10.2 Vocabulary screen

```text
┌──────────────────────────────────┐
│  Vocabulary                      │
│                                  │
│  Your coverage                   │
│  [██████░░░░] 620 / 3,000        │
│                                  │
│  Review due: 12                  │
│  [ Start review ]                │
│                                  │
│  WORD                             │
│  confident                       │
│  Meaning: feeling sure about...  │
│  Example: I feel confident...    │
│                                  │
│  [ Listen ]                      │
│  [ I know it ] [ Practise again ]│
│                                  │
│  Related phrase                  │
│  feel confident about           │
└──────────────────────────────────┘
```

The word and values are illustrative. Use approved content records and licensed audio/voice assets.

### 10.3 Vocabulary interactions [PROPOSED]

- Learn a word in context.
- Listen to the word.
- View meaning and example.
- Practise a phrase/collocation.
- Mark recall confidence using approved review logic.
- Review due items.
- View coverage by level or category where meaningful.

Do not equate “seen” with “mastered.” Coverage and mastery must follow the vocabulary specification.

---

## 11. Grammar learning interface

### 11.1 Design principle

Teach grammar in use, through short explanations and examples connected to speaking tasks. Avoid turning the learner interface into a dense textbook.

### 11.2 Grammar screen

```text
┌──────────────────────────────────┐
│  Grammar in use                  │
│                                  │
│  Past simple                     │
│  When do we use it?              │
│                                  │
│  Use it for completed past       │
│  actions.                        │
│                                  │
│  Example                         │
│  "I visited my friend yesterday."│
│  [ Listen ]                      │
│                                  │
│  Try it                          │
│  Yesterday, I ____ to college.  │
│  [ went ] [ go ] [ going ]       │
│                                  │
│  [ Check answer ]                │
└──────────────────────────────────┘
```

### 11.3 Grammar feedback

- State whether the answer is accepted.
- Explain the rule briefly.
- Show one correct example.
- Offer a speaking or sentence-building follow-up.
- Do not present a stylistic preference as a grammar error.
- Use the approved Hindi explanation where appropriate for MVP regional-medium starters.

---

## 12. Listening practice interface

### 12.1 Listening screen

```text
┌──────────────────────────────────┐
│  Listening practice              │
│                                  │
│  Listen to the conversation      │
│                                  │
│       [ Play audio ]             │
│  [ Replay ] [ Slower ]           │
│                                  │
│  What time does she leave?       │
│                                  │
│  ( ) At 7 o'clock                │
│  ( ) At 8 o'clock                │
│  ( ) At 9 o'clock                │
│                                  │
│  [ Check answer ]                │
└──────────────────────────────────┘
```

Requirements:
- Captions/transcript visibility should follow the exercise's learning objective; do not reveal an answer before the learner attempts it unless the activity explicitly teaches with a transcript.
- Provide replay and slow-speech controls.
- Audio must be available offline as part of the downloaded content packs.
- Provide accessible controls and a text alternative where required.

---

## 13. AI conversation interface

### 13.1 Modes

The interface supports:
- Guided dialogue.
- Role-play.
- Free talk.

The AI Talk feature is hands-free, works offline after model packs are downloaded, and should keep A1–A2 tutor replies to 1–2 short sentences.

### 13.2 Conversation wireframe

```text
┌──────────────────────────────────┐
│  ← AI Talk          Role-play    │
│  Scenario: At a restaurant       │
│                                  │
│  Tutor                           │
│  Hello! What would you like?     │
│  [ Play tutor audio ]            │
│                                  │
│  You                             │
│  "I would like a..."             │
│  [ Transcript after turn ]       │
│                                  │
│  ┌────────────────────────────┐  │
│  │      Listening...          │  │
│  │        [ mic ]             │  │
│  │   [ Finish speaking ]      │  │
│  └────────────────────────────┘  │
│                                  │
│  [ Repeat tutor ] [ End session ]│
└──────────────────────────────────┘
```

### 13.3 Interaction rules

- Show the current turn state: Listening, Transcribing, Thinking, or Speaking.
- In MVP, learner transcript appears after utterance completion.
- Show captions for tutor speech.
- Use half-duplex without a headset.
- Permit barge-in only with a headset or confirmed echo cancellation.
- Ask for a repeat when recognition confidence is low.
- Keep at most one correction in a tutor turn.
- Deeper analysis is presented after the session.
- Provide a visible end-session action and preserve session checkpointing.

### 13.4 Conversation end screen

Show:
- Conversation completed.
- A short summary.
- One useful correction, if supported.
- Words/phrases used.
- Words/phrases to practise.
- Link to retry or continue with a related scenario.

Do not show a made-up “native speaker score” or unsupported phoneme score.

---

## 14. Pronunciation practice interface

### 14.1 MVP screen

```text
┌──────────────────────────────────┐
│  Pronunciation practice          │
│                                  │
│  Practise this word              │
│                                  │
│          comfortable             │
│          [ Play reference ]      │
│                                  │
│  Your turn                       │
│          [ microphone ]          │
│                                  │
│  Result                          │
│  "comfortable" was recognized.   │
│  [ Try again ]                   │
│                                  │
│  [ Next word ]                   │
└──────────────────────────────────┘
```

### 14.2 Feedback rules

- MVP feedback is word-level and uses STT timestamps/confidence aligned to expected text.
- A low-confidence result must be described as uncertain recognition, not a learner pronunciation error.
- Use accepted variants reviewed for intelligibility, including common Indian English variants.
- Avoid red/green judgement as the only feedback signal.
- Do not claim phoneme-level diagnosis in MVP.

### 14.3 Phase 2

Phoneme-level scoring, CTC alignment, phonemizer output, and GOP-based feedback are Phase 2. The UI may be designed to accommodate future detail, but MVP must not display inactive phoneme controls or fake precision.

---

## 15. Feedback and correction screens

### 15.1 Feedback hierarchy

Use the smallest useful feedback:
1. Recognition uncertainty.
2. One priority sentence correction.
3. Word-level pronunciation target, when evidence supports it.
4. Session summary for remaining issues.

### 15.2 Correction card

```text
┌──────────────────────────────────┐
│  A better way to say it          │
│                                  │
│  You said                        │
│  "Yesterday I go to college."    │
│                                  │
│  Try                             │
│  "Yesterday I went to college."  │
│  [ Listen ]                      │
│                                  │
│  Why?                            │
│  Use the past form for an action │
│  that happened yesterday.        │
│                                  │
│  [ Practise this sentence ]      │
└──────────────────────────────────┘
```

This is an illustrative grammar correction. Actual feedback must be supported by a sufficiently reliable transcript and context.

### 15.3 Session summary

```text
┌──────────────────────────────────┐
│  Session complete                │
│                                  │
│  You practised:                  │
│  • Answering questions           │
│  • Past-tense sentences          │
│                                  │
│  One thing to improve            │
│  Use the past form for yesterday │
│                                  │
│  Practise next                   │
│  [ Past-tense speaking ]         │
│                                  │
│  [ Done ] [ Try again ]          │
└──────────────────────────────────┘
```

Do not overwhelm beginners with a complete list of every detected error.

---

## 16. Progress analytics

### 16.1 Required progress information [SOURCE]

The parent pack explicitly calls for progress screens covering:
- Skills.
- Streak.
- Vocabulary coverage.

Weekly progress must come from real speaking. The parent pack's target is at least 30 speaking minutes per active learner per week; this is a target, not a verified result.

### 16.2 Progress screen

```text
┌──────────────────────────────────┐
│  Your progress                   │
│                                  │
│  This week                       │
│  Speaking: 32 min                │
│  Practice days: 4                │
│  Streak: 3 days                  │
│                                  │
│  Skills                          │
│  Listening       [██████░░]      │
│  Speaking        [█████░░░]      │
│  Vocabulary      [███████░]      │
│  Grammar         [████░░░░]      │
│                                  │
│  Vocabulary coverage             │
│  620 / 3,000                     │
│                                  │
│  [ View weekly summary ]         │
└──────────────────────────────────┘
```

All values are illustrative placeholders.

### 16.3 Analytics rules

- Separate practice activity from demonstrated mastery.
- Show trend periods and attempt counts.
- Do not compare learners publicly.
- Avoid unvalidated fluency or pronunciation percentages.
- Mark insufficient evidence rather than showing zero or a misleading score.
- Make the basis of each progress indicator understandable.
- Use consistent definitions across Today, Progress, and lesson summaries.

### 16.4 Weekly Review screen

The learner may open a weekly check-in from Today/Learn, the Learning Path or the Plan overview.

The screen should:
- Summarize only verified, approved local learning activity and the existing practice-streak definition.
- Distinguish no approved evidence from measured activity. Do not substitute sample lesson previews, app opens or reminders for learning evidence.
- Avoid inventing weekly speaking minutes, vocabulary totals, CEFR movement, skill scores or mastery values when the local evidence model does not provide them.
- Offer a short reflection prompt and a next-practice focus choice.
- Clearly label a focus choice as a preview until the approved plan service and persistence contract are connected.
- Provide navigation to Learning Path and Progress.
- Include loading, retryable error, no-evidence and measured-evidence states.

Current frontend route: `/weekly-review`. The first implementation reads the existing verified-progress and streak services. Reflection focus selection is temporary UI state; it does not save or adapt the learner's plan.

---

## 17. Learner profile and settings

### 17.1 Profile screen [PROPOSED]

```text
┌──────────────────────────────────┐
│  Me                              │
│                                  │
│  Learner profile                 │
│  Name / account details          │
│  Current level estimate          │
│  Learning goal                   │
│                                  │
│  Learning preferences            │
│  Help language                   │
│  Daily practice time             │
│                                  │
│  Downloads and offline           │
│  Audio and speech settings       │
│  Privacy and local data          │
│  Notifications                   │
│  About SpeakBuddy                │
└──────────────────────────────────┘
```

### 17.2 Settings groups

- Learning goal and available time.
- Help language (Hindi first in MVP).
- Speech playback speed.
- Tutor voice selection, only among shipped/licensed voices.
- Captions and text size.
- Microphone permission status.
- Model and content pack manager.
- Offline availability.
- Local data and recording controls, consistent with the approved privacy design.
- Local reminders and streak settings.

Do not add cloud sync, public profile, leaderboard, or social features to MVP; they are outside the parent pack's scope.

---

## 18. Admin dashboard [PROPOSED — NOT IN PARENT MVP SCOPE]

This section is a proposed future internal tool. It requires a separate product and security decision.

### 18.1 Admin information architecture

```text
Admin
├── Overview
├── Curriculum
│   ├── CEFR levels
│   ├── Modules / Units / Lessons
│   └── Lesson activities
├── Content Library
│   ├── Vocabulary
│   ├── Phrases
│   ├── Grammar
│   ├── Listening
│   └── Speaking scenarios
├── Review & QA
│   ├── Draft
│   ├── In review
│   ├── Approved
│   └── Rejected / needs changes
├── Model & Pack Releases
├── Evaluation Reports
├── User/Role Management
└── Audit Log
```

### 18.2 Admin overview wireframe

```text
┌──────────────────────────────────────────────────────────┐
│ SpeakBuddy Admin                         Admin profile    │
├──────────────┬───────────────────────────────────────────┤
│ Overview     │ Content status                            │
│ Curriculum   │ Draft       In review       Approved       │
│ Vocabulary   │   --           --             --           │
│ Grammar      │                                           │
│ Listening    │ Recent updates                            │
│ Speaking     │ • Lesson update                            │
│ Review & QA  │ • Vocabulary pack revision                 │
│ Packs        │                                           │
│ Evaluations  │ Pack releases                              │
│ Roles        │ • Current manifest version                 │
└──────────────┴───────────────────────────────────────────┘
```

### 18.3 Admin security and privacy constraints

- Role-based access must be designed before implementation.
- Maintain an audit trail for content changes and approvals.
- Do not expose private learner audio or transcripts.
- Do not create admin controls that can silently change a learner's assessed level.
- Model and content pack publishing must follow versioning, hash verification, and rollback rules from the parent architecture.
- Exact roles, approval workflow, and release permissions remain open.

---

## 19. Design system

The parent pack says a UX research plan and design system are documents to write later. It does not provide approved colours, typography, spacing, or component tokens. The values below are therefore **proposed starting tokens only**, not an approved brand system.

### 19.1 Visual direction [PROPOSED]

- Calm, encouraging, focused, and educational.
- Strong contrast and clear hierarchy.
- Avoid childish visual language or excessive gamification.
- Use one primary action per screen.
- Use colour to reinforce state, never as the only state indicator.
- Use consistent cards and spacing rather than decorative panels everywhere.

### 19.2 Proposed colour tokens [OPEN FOR BRAND APPROVAL]

| Token | Proposed value | Usage |
|---|---|---|
| Primary | `#2563EB` | Main action, selected navigation |
| Primary dark | `#1D4ED8` | Pressed/active primary |
| Accent | `#14B8A6` | Secondary emphasis |
| Background | `#F8FAFC` | Main app background |
| Surface | `#FFFFFF` | Cards and sheets |
| Text primary | `#0F172A` | Main text |
| Text secondary | `#475569` | Supporting text |
| Border | `#E2E8F0` | Dividers and outlines |
| Success | `#15803D` | Successful completion |
| Warning | `#B45309` | Caution / attention |
| Error | `#B91C1C` | Error state |

Before adoption:
- Compare with SpeakBuddy's approved logo/brand assets.
- Check contrast against WCAG 2.2 AA.
- Validate in light and dark environments if dark mode is supported.
- Do not introduce a brand palette that conflicts with existing product identity.

### 19.3 Typography [PROPOSED]

Use a highly legible sans-serif system font stack initially. Do not bundle a custom font until licensing, rendering, and size impact are reviewed.

Proposed semantic type scale:
- Display: 28–32sp.
- Screen title: 22–24sp.
- Section title: 18–20sp.
- Body: 16sp.
- Supporting text: 14sp.
- Caption: 12sp.

These are starting values, not final platform-specific design tokens. Respect system font scaling and avoid fixed-height text containers.

### 19.4 Spacing and shape [PROPOSED]

Use a consistent 4-point spacing base:
- 4, 8, 12, 16, 24, 32.
- Standard screen horizontal padding: 16–20.
- Card radius: 12–16.
- Primary button height: at least 48dp.
- Touch target: at least 48 × 48dp on Android where practical.

Final values must be validated on supported device sizes and accessibility settings.

### 19.5 Reusable component inventory

**Foundation**
- App shell.
- Screen container.
- Safe-area wrapper.
- Typography styles.
- Spacing tokens.
- Colour tokens.
- Icon wrapper.
- Divider.
- Modal/bottom sheet.
- Toast/banner.

**Navigation**
- Bottom navigation.
- Web sidebar (if web is approved).
- Top app bar.
- Back button.
- Breadcrumbs (web/admin only where useful).

**Learning**
- Lesson card.
- Roadmap week card.
- CEFR level selector.
- Module/unit list item.
- Activity progress indicator.
- Vocabulary card.
- Grammar explanation card.
- Listening player.
- Audio playback control.
- Microphone control.
- Transcript block.
- Correction card.
- Session summary card.
- Skill progress row.
- Streak indicator.
- Coverage meter.

**System states**
- Loading skeleton.
- Empty state.
- Error state.
- Offline banner.
- Download progress.
- Permission explanation.
- Retry action.
- Insufficient-evidence state.

Each reusable component should have documented variants, interaction states, accessibility labels, and tests.

---

## 20. Responsive behaviour and device adaptation

### 20.1 Mobile

- Prioritize one-column layouts.
- Keep primary actions within comfortable thumb reach.
- Use bottom navigation for the five core destinations.
- Avoid horizontal scrolling for essential lesson content.
- Ensure microphone controls remain visible and reachable.
- Support narrow Android screens and larger font settings.

### 20.2 Tablet

- Use a wider content column with constrained reading width.
- Consider a two-pane layout for curriculum navigation and lesson content.
- Keep touch targets large.
- Do not simply stretch mobile cards to fill the entire width.

### 20.3 Web [OPEN]

If approved:
- Use responsive breakpoints based on content needs, not device names alone.
- Use a sidebar on wide screens and compact navigation on narrow screens.
- Support keyboard navigation and visible focus.
- Validate browser microphone permissions and audio routing.
- Validate local model execution and offline capability before claiming mobile parity.

### 20.4 Desktop admin [PROPOSED]

- Use a persistent sidebar and content workspace.
- Prefer tables with filtering for content review.
- Provide clear draft/review/approved status.
- Make destructive actions explicit and reversible where possible.
- Use confirmation for publishing or deleting content.

---

## 21. Loading, empty, error, offline, and permission states

Every major screen and reusable component must define these states.

### 21.1 Loading

- Use skeletons matching the final layout.
- Keep navigation stable.
- Show progress for large pack downloads.
- Avoid indefinite spinners without explanatory text.
- Do not block local content while an unrelated static manifest refresh is in progress.

### 21.2 Empty

Examples:
- No lesson history: explain how to start the first lesson.
- No review due: say there are no words due right now and show the next useful action.
- No progress history: explain that progress appears after practice.
- No downloaded model pack: show the required pack and download size before starting AI Talk.

### 21.3 Error

- Explain what failed in plain language.
- Preserve the learner's current activity and completed turns.
- Provide retry only when retry is meaningful.
- Do not show raw stack traces or internal model names to learners.
- If speech recognition fails twice, follow the parent rule: offer typing or skip.

### 21.4 Offline

Offline is a normal operating mode, not automatically an error.

Show:
- Offline status.
- Which downloaded features are ready.
- Which features require a pack that is not installed.
- Download/resume actions when a connection returns.

All MVP features must work in airplane mode after required packs are downloaded.

### 21.5 Permission denied

For microphone permission:
- Explain why it is needed.
- Show the current permission state.
- Provide a route to system settings when appropriate.
- Offer a supported non-microphone alternative.
- Do not repeatedly prompt or trap the learner.

### 21.6 Low memory / overheating / storage

Follow the parent architecture:
- Low memory: unload LLM and use scripted mode.
- Overheating: fewer threads, shorter replies, suggest a break.
- Low storage: offer smaller tier pack.
- Interrupted download: resume.
- Corrupt pack: re-download once, then report.

The UI must communicate the effect on the learner's current task without exposing unnecessary technical detail.

---

## 22. Accessibility requirements

The parent pack explicitly calls for:
- Adjustable text size.
- Captions for all tutor speech.
- Slow-speech option.

The following are proposed additional requirements and should be validated against WCAG 2.2 AA and relevant Android accessibility guidance.

### 22.1 Visual accessibility

- Maintain readable contrast.
- Support system font scaling.
- Do not truncate essential instructions at large text sizes.
- Do not use colour alone to indicate correct/incorrect, recording, offline, or completion state.
- Provide text labels for meaningful icons.
- Respect reduced motion where the platform supports it.

### 22.2 Motor accessibility

- Use sufficiently large touch targets.
- Avoid requiring precise timed gestures.
- Provide tap-to-finish for speech turns.
- Ensure controls are reachable with assistive technologies.
- Avoid drag-only interactions.

### 22.3 Hearing accessibility

- Caption all tutor speech.
- Provide replay controls.
- Provide text equivalents for audio instructions where appropriate.
- Do not make success depend only on hearing a sound cue.

### 22.4 Speech accessibility

- Allow the learner to repeat an utterance.
- Do not penalize slower speech merely for taking longer.
- Provide a non-speaking alternative where the activity supports it.
- Distinguish recognition failure from learner failure.

### 22.5 Screen readers and focus

- Give controls meaningful accessible names.
- Announce state changes such as Listening, Transcribing, and Speaking without excessive repeated announcements.
- Maintain logical focus order.
- Provide visible keyboard focus on web.
- Ensure charts and progress indicators have text summaries.

---

## 23. UX analytics and usability validation

The parent pack lists success targets but does not define a complete analytics/experiment plan. This section proposes usability checks, not a new telemetry policy.

### 23.1 Usability tasks

Test whether new learners can:
1. Complete onboarding.
2. Start the spoken placement test.
3. Understand the placement result.
4. Find today's recommended lesson.
5. Explain why the lesson is recommended.
6. Complete a lesson activity.
7. Start AI Talk.
8. Understand the transcript and correction.
9. Find vocabulary review.
10. Find speaking progress.
11. Download the required model pack.
12. Recover from microphone denial or offline state.

### 23.2 Product targets from parent pack

These remain targets, not verified results:
- Median onboarding completion under 90 seconds; 85% of starters finish.
- 80% of installs reach the first spoken sentence.
- 70% complete the spoken test.
- Day-1 / Day-7 / Day-30 return: 50% / 30% / 15%.
- Speaking minutes per active learner per week: 30 or more.
- Placement within one CEFR band of two teachers for 80% of testers.

Do not collect audio or transcripts for product analytics. Telemetry is opt-in and limited to counts and timings as defined by the parent privacy architecture.

---

## 24. Implementation plan

Recommended implementation sequence:

### Phase A — Design foundations
1. Confirm mobile platform and UI framework choice from the parent architecture decision process.
2. Audit existing SpeakBuddy brand assets before approving visual tokens.
3. Define semantic typography, colour, spacing, icon, and component tokens.
4. Create navigation shell and reusable loading/error/offline states.
5. Validate text scaling and touch targets.

### Phase B — First-run experience
6. Build welcome and five-question onboarding.
7. Build microphone permission explanation.
8. Build three-minute diagnostic screens.
9. Build placement result and personalized plan entry.

### Phase C — Core learning
10. Build Today dashboard.
11. Build Path and CEFR navigation.
12. Build lesson player and six activity types.
13. Build vocabulary review.
14. Build grammar in-use screens.
15. Build listening player.

### Phase D — Speaking and progress
16. Build AI Talk interface with voice state machine.
17. Build transcript and feedback screens.
18. Build word-level pronunciation practice.
19. Build progress analytics from local evidence.
20. Build profile, settings, downloads, and offline states.

### Phase E — Optional extensions
21. Validate whether a web learner client is technically feasible without changing the on-device architecture.
22. Define admin product scope, permissions, and content workflow separately.
23. Add Phase 2 live captions and phoneme feedback only after their model and quality gates pass.

---

## 25. Decisions requiring approval

| ID | Decision | Current position | Owner |
|---|---|---|---|
| UI-01 | Mobile framework | React Native TypeScript if team is strongest in React; Flutter is equal alternative | Engineering |
| UI-02 | Primary mobile navigation | Today, Path, Practice, Progress, Me | Product |
| UI-03 | Web learner app | Requested here but absent from parent architecture; requires separate approval and feasibility test | Product / Engineering |
| UI-04 | Admin dashboard | Proposed extension; not in parent MVP scope | Product / Operations |
| UI-05 | Brand colours and typography | Tokens proposed in this document; audit brand assets and approve | Design / Brand |
| UI-06 | Onboarding question options | Five question categories are source-defined; exact answer options require approval | Product / Learning |
| UI-07 | CEFR levels visible in app | Do not expose unreleased curriculum levels | Learning / Content |
| UI-08 | Progress indicators | Skills, streak, vocabulary coverage are source-defined; detailed visual metrics proposed | Product / Learning |
| UI-09 | Recording controls | Must follow approved local audio-retention decision from Document 5 | Product / Privacy |
| UI-10 | Admin roles and workflow | Not specified; separate security and content governance decision | Product / Security |
| UI-11 | Accessibility conformance | Adjustable text, tutor captions, slow speech are source-defined; additional requirements proposed | Design / QA |
| UI-12 | Web offline/AI capability | Must be proven technically; no cloud fallback assumed | Engineering |

---

## 26. Acceptance criteria

The UI/UX specification is ready for implementation when:

- [ ] The mobile information architecture follows Today, Path, Practice, Progress, and Me.
- [ ] Onboarding captures the five source-defined inputs.
- [ ] The diagnostic flow supports the five-task, three-minute assessment.
- [ ] Placement UI presents evidence-supported A1–B2 estimates and uncertainty correctly.
- [ ] The personalized roadmap explains why each lesson is recommended.
- [ ] CEFR navigation does not expose unreleased curriculum content.
- [ ] The lesson player supports all six MVP activity types.
- [ ] Vocabulary UI supports the 3,000-word system, coverage meter, and spaced review.
- [ ] Grammar screens teach grammar in use and use approved Hindi explanations where appropriate.
- [ ] Listening screens support replay and slow speech.
- [ ] AI Talk supports guided dialogue, role-play, and free talk within the approved voice pipeline.
- [ ] MVP transcripts appear after utterance completion; live captions are not falsely presented.
- [ ] Pronunciation UI does not claim phoneme-level scoring in MVP.
- [ ] Feedback respects one correction per tutor turn and recognition-confidence rules.
- [ ] Progress uses actual learner activity and speaking evidence.
- [ ] Profile/settings expose approved learning, audio, downloads, offline, and privacy controls.
- [ ] Loading, empty, error, offline, permission-denied, low-memory, and overheating states are defined.
- [ ] Text scaling, captions, slow speech, focus, contrast, and touch targets pass accessibility QA.
- [ ] Web and admin work are not started as assumed MVP scope without separate approval.
- [ ] No UI claims a cloud capability that conflicts with the on-device AI architecture.

---

## 27. Instructions for the AI coding agent

1. Treat the parent SpeakBuddy Product & Engineering Documentation Pack as the source of truth.
2. Treat this document as a screen and interaction specification, not permission to change the architecture.
3. Do not select a new framework or AI provider here.
4. Do not assume web learner app or admin dashboard is approved MVP scope.
5. Build mobile navigation around Today, Path, Practice, Progress, and Me.
6. Preserve the five-question onboarding, three-minute diagnostic, personalized four-week plan, six lesson activities, 3,000-word vocabulary system, AI Talk, word-level pronunciation feedback, and local progress requirements.
7. Use actual approved content and model data; never ship placeholder values as real learner progress.
8. Keep MVP offline-first and on-device after packs are downloaded.
9. Do not add cloud AI calls or transmit audio/transcripts.
10. Do not implement live captions or phoneme-level pronunciation scoring as MVP.
11. Use design tokens and reusable components; do not scatter arbitrary colours, spacing, and typography values across screens.
12. Implement every required loading, empty, error, offline, and permission state.
13. Respect accessibility settings and test on low-end Android devices.
14. Keep proposed decisions clearly marked until approved.
15. Add component, navigation, integration, accessibility, offline, and device-level tests.

**End of Document 6 — Application UI/UX and Wireframe Specification**


---

## Implementation alignment appendix — 4 December 2026

This appendix records the current implementation on feat/android-frontend-foundation. It does not promote proposed requirements in this specification into completed production features.

### Current navigation and screen set

The current Android learner navigation is five tabs: Learn, Practice, Words, Progress and Me. The first-launch flow is Welcome → Privacy notice → five-question onboarding → diagnostic briefing/deferral → Learn. Secondary routes cover Path, Plan, sample Lesson detail/player/summary, scripted Practice previews, sample Word detail/review-unavailable state, Progress skill details, Profile, Settings and Pack Manager.

### Shared component implementation

- Shared typography, screen/safe-area/keyboard container, section header, card, button, choice, progress and state-panel primitives.
- Display and heading text expose heading accessibility semantics by default.
- Choice cards expose radio/selected/disabled semantics; progress controls expose their current value.
- State panels announce errors assertively and loading politely with a busy state.
- System text scale is respected up to the app's 200% component cap.
- Light-theme semantic text/accent colours were adjusted and a separate primary-button gold surface was introduced.
- Automated tests check semantic palette text contrast and primary-button label contrast.

### Implementation boundaries

- Today, Path, Plan, Lesson and Practice screens are deterministic previews, not production curriculum or live speech experiences.
- Words is a small sample catalogue; no 3,000-word coverage or review scheduling is claimed.
- Progress is intentionally not measured because validated attempts/assessment evidence are unavailable.
- Profile and Settings are read-only where edit semantics or platform functionality are not yet implemented.
- Pack Manager reports availability and blockers only; it has no fake installation controls.
- Diagnostic screens defer scoring rather than inventing a CEFR result.

### QA rule

The workflow's route-registry and theme-contrast tests are source-level checks. TalkBack, font scaling, composited colour surfaces, focus order, keyboard behaviour, offline state and process-restart behaviour must still be tested on Android hardware before release.


## FE-UX-01 shared design-system implementation — 4 December 2026

**Source state:** [IMPLEMENTED — NOT VERIFIED]  
**Active implementation:** `feat/android-frontend-foundation`, commit `362485ef7370810925d8c0d8e77fd8cd22b885c0`.

- AppText font weights now come from the same shared token module as the typography sizes and line heights; existing visual scale is unchanged.
- GlassCard now supports semantic `default`, `soft` and `raised` surfaces backed by existing dark/light palettes. Existing call sites preserve the default glass treatment.
- PrimaryButton now supports `large`, `medium` and `compact` sizes. The existing medium default remains 52dp; all sizes preserve a 48dp minimum height and existing accessibility states.
- The FE-UX-01 task checklist defines the required type, lint, regression, CI and manual visual/accessibility acceptance. Source implementation is not equivalent to verified visual quality.


## Frontend design-system implementation update — 4 December 2026

- [IMPLEMENTED] AppText font weights now resolve from shared design tokens; the current size and line-height scale remains intact.
- [IMPLEMENTED] GlassCard supports default, soft and raised theme-aware surfaces. Existing call sites preserve the default glass treatment.
- [IMPLEMENTED] PrimaryButton supports large, medium and compact sizes with a minimum 48dp height; the default medium size remains 52dp.
- [TESTED] Run 47338440760 passed the new design-system contract suite plus all existing regression tests, TypeScript, ESLint, Android/web exports, Expo Prebuild and native module autolinking.
- [OPEN] Physical Android visual/TalkBack/large-font acceptance has not been performed.

## Revision history

| Version | Date | Change |
|---|---|---|
| 0.1 | 4 December 2026 | Existing application UI/UX and wireframe specification. |
| 0.2 | 4 December 2026 | Recorded FE-UX-01 shared design-system implementation and automated verification boundary. |


## FE-UX-02 — Shared tab-root header and navigation refinement — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] The five existing tab-root screens use a shared ScreenHeader with a semantic h1 title and optional eyebrow, description and trailing accessory.
- [IMPLEMENTED — NOT VERIFIED] Learn retains its locally persisted daily-practice goal in the accessory slot. Other tab roots retain their existing title/description copy and all content/actions.
- [IMPLEMENTED — NOT VERIFIED] The bottom tab bar has slightly clearer selected-icon treatment and spacing. The accepted five tabs, route identifiers, labels, order, safe-area behaviour and keyboard hiding remain unchanged.
- [IN PROGRESS] Contract tests and CI are validating header adoption and navigation invariants in run 47339640464.
- [OPEN] Physical Android visual checks, TalkBack, 200% font scale, focus order and touch-target review remain pending.

### Revision history

| Version | Date | Change |
|---|---|---|
| 0.3 | 4 December 2026 | Added source implementation notes for FE-UX-02 shared tab-root headers and navigation-shell refinement. |


## FE-UX-03 implementation notes — Today, Path, Plan and Lesson — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] Today emphasizes one sample next action, the saved daily-practice preference, a fixed Path preview and practice shortcuts. The zero-percent sample-path progress indicator was removed because it could be mistaken for learner progress.
- [IMPLEMENTED — NOT VERIFIED] The Path screen presents the authored four-week outline with grouped weeks, connected lesson sequence markers, recommendation rationales and actual `preview-available` / `content-not-in-preview` states.
- [IMPLEMENTED — NOT VERIFIED] Plan overview presents a fixed sample outline and week summaries. It does not imply diagnostic personalization, adaptive generation or completion.
- [IMPLEMENTED — NOT VERIFIED] Lesson detail presents authored objective, skill, duration and the six supported activity patterns. Lesson Player presents the active activity as a focused prompt/response workspace; Repeat and Read Aloud remain text-only previews.
- [IMPLEMENTED — NOT VERIFIED] Lesson Summary identifies the sample activities explored and explicitly states no learner result was recorded. Text responses remain temporary and are not uploaded or persisted.
- [TESTED] Run 47341654669 passed TypeScript, ESLint, learner-experience contract, all root regression suites, route/accessibility/layout/contrast, application-boundary/design-system tests and Android/web JavaScript exports.
- [OPEN] Android native packaging and physical visual/accessibility checks remain pending; do not infer device acceptance from CI.

### Revision history

| Version | Date | Change |
|---|---|---|
| 0.4 | 4 December 2026 | Recorded FE-UX-03 screen-composition improvements and their demo-data boundaries. |


## FE-UX-05 UI implementation status — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] Vocabulary list/detail/review, Progress/skill detail, Me/Profile and Settings home/sections have been given a consistent presentation hierarchy using shared components.
- [TESTED] Combined CI run 47345313357 passed TypeScript, ESLint, dedicated FE-UX-05 contract, all existing regression groups, route/accessibility/layout/contrast and Android/web exports. Expo Prebuild and native audio-module autolinking passed.
- [OPEN] APK assembly/artifact upload and physical Android visual/accessibility review remain separate gates. This UI work does not implement Core-3000, spaced-repetition scheduling, progress scoring, profile editing, real settings mutations, microphone/audio or cloud services.

### Revision history

| Version | Date | Change |
|---|---|---|
| 0.5 | 4 December 2026 | Recorded FE-UX-05 vocabulary, evidence-progress, local profile and Settings presentation updates and their non-production boundaries. |


### 9.5 Player controls, interruption and preview boundaries [MVP UI ACCEPTANCE]

- Keep the activity count and progress indicator visible while an activity is active. Progress represents the current activity position, not a proficiency score.
- Provide an explicit Pause and Resume path. Pausing preserves the current activity position; text responses and selected answers remain temporary unless a separately approved persistence contract says otherwise.
- Exiting an active preview requires a clear confirmation with a safe return to learning and a save-position-and-exit action. Ending/abandoning an attempt is a separate destructive action and must remain clearly distinguished.
- Support Android hardware Back with the same pause/exit decision; do not silently discard the active attempt.
- Each of the six activity types must identify its own learner action and available input. If audio, microphone capture, transcription, AI dialogue or scoring is unavailable, explain that limitation in context and do not present a text substitute as equivalent evidence.
- Submission feedback must be specific to the sample activity. Retry feedback must not imply an assessment score; text-only choices must not be described as listening evidence.
- The lesson summary must distinguish activities explored, saved activity-position history and actual learner evidence. A preview completion is not an assessed lesson completion and must not produce proficiency, mastery or a percentage score.
