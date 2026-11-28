# SpeakBuddy — Specialized Learning and Practice Features Specification

**Document:** 8 — Specialized Learning and Practice Features  
**Parent source:** Speak Buddy — Product & Engineering Documentation Pack  
**Parent version:** Draft v0.1 · 24 November 2026 · Status: for review  
**Document status:** Scope proposal; proposed additions require approval  
**Scope:** MVP, Phase 2 and Phase 3 boundaries

---

## 1. Purpose

This document defines the learning purpose, learner level, workflow, AI behavior and evaluation method for SpeakBuddy's specialized practice features.

It covers:

1. AI conversation partner
2. Pronunciation trainer
3. Daily speaking challenges
4. Interview preparation
5. Group discussion practice
6. Debate practice
7. Public speaking practice
8. Business English
9. Academic English
10. Storytelling practice
11. Real-world situation simulations
12. Vocabulary revision and quizzes
13. Learning streaks and achievements

The purpose is to make feature scope clear enough for curriculum design, UX design, content authoring, AI implementation and testing.

## 2. Source-of-truth rules

The parent documentation is Draft v0.1 and remains the authority for product scope and architecture.

Use these labels throughout:

| Label | Meaning |
|---|---|
| **[SOURCE]** | Explicitly present in the parent Product & Engineering Documentation Pack |
| **[PROPOSED]** | Recommendation introduced by this document; requires review and approval |
| **[OPEN]** | Not decided; must not be silently implemented as an approved requirement |
| **[M]** | MVP |
| **[2]** | Phase 2 |
| **[3]** | Phase 3 |

### 2.1 Non-negotiable product constraints

**[SOURCE]**
- AI inference runs on the learner's phone.
- Audio never leaves the device.
- Every AI feature has a scripted fallback.
- The MVP must work fully offline after the required packs are downloaded.
- The primary audience is false beginners; regional-medium starters are a secondary audience, with Hindi-first help.
- Working intermediates are a Phase 2 audience.
- The MVP placement range is A1–B2.
- The learning goal is clear intelligibility, not accent reduction.
- Tutor replies for A1–A2 learners should be 1–2 short sentences.
- At most one correction should be given per conversation turn.
- Low-confidence speech recognition must trigger a repeat request rather than an unreliable correction.
- Adaptive decisions and scoring are deterministic; generation is used only where flexibility is needed.

### 2.2 CEFR level interpretation

The parent pack specifies an A1–B2 diagnostic placement range. It does not prescribe CEFR ranges for every specialized feature.

Therefore:
- The CEFR values explicitly stated by the parent are **[SOURCE]**.
- Other feature-level CEFR ranges in this document are **[PROPOSED]** starting points for curriculum and UX planning.
- A learner's diagnostic evidence and demonstrated skill should determine access and task difficulty, not an arbitrary account setting.
- A feature may contain multiple difficulty bands within its supported CEFR range.
- Do not claim a learner has achieved a CEFR level from one activity or one AI-generated score.

---

## 3. Feature scope and release priority

### 3.1 Recommended release matrix

| Feature | Proposed priority | CEFR scope | Source alignment |
|---|---|---|---|
| AI conversation partner | [M] | A1–B2 | AI Talk, free talk and role-play are [SOURCE] MVP |
| Pronunciation trainer | [M] | A1–B2 | Word-level feedback is [SOURCE] MVP |
| Daily speaking challenges | [M — proposed extension] | A1–B2 | Local reminders/streak are [SOURCE]; daily challenge content is [PROPOSED] |
| Interview preparation | [M — limited scenario pack] | A2–B2 | Job-seeker readiness is [SOURCE]; dedicated interview module is [PROPOSED] |
| Group discussion practice | [2] | About B1 and above | AI debate/group discussion unlock around B1 is [SOURCE] |
| Debate practice | [2] | About B1 and above | AI debate is [SOURCE] Phase 2 |
| Public speaking practice | [2 — proposed] | B1–B2 | Not specified as a named feature in parent pack |
| Business English | [2 — proposed] | B1–B2 | Working intermediates and professional speaking are [SOURCE] Phase 2 audience needs |
| Academic English | [2 — proposed] | A2–B2 | Not specified as a named feature in parent pack |
| Storytelling practice | [2 — proposed] | A2–B2 | Not specified as a named feature in parent pack |
| Real-world situation simulations | [M — core role-play scenarios] | A1–B2 | AI Talk role-play is [SOURCE]; broader scenario library is [PROPOSED] |
| Vocabulary revision and quizzes | [M] | A1–B2 | 3,000-word system and spaced review are [SOURCE] MVP |
| Learning streaks | [M] | All active levels | Local reminders and streak with repair are [SOURCE] MVP |
| Achievements | [2 — proposed] | All active levels | Not specified; leaderboards are an MVP non-goal |

### 3.2 Scope interpretation

The proposed priority matrix deliberately avoids creating thirteen independent AI engines.

**[PROPOSED]** Build a small number of reusable learning engines and expose them through different practice experiences:

- Conversation engine: AI conversation, interview role-play and real-world simulations.
- Speech/pronunciation engine: speaking capture, word-level feedback and later phoneme-level feedback.
- Structured speaking task engine: daily challenges, storytelling, public speaking, group discussion and debate.
- Vocabulary engine: vocabulary learning, spaced review and quizzes.
- Progress engine: evidence, streaks, reminders and approved achievements.

This is a proposed product architecture, not an additional runtime or server requirement.

---

## 4. Shared learning and AI behavior

### 4.1 Learner context

**[SOURCE]** The tutor prompt uses:
1. Fixed tutor persona and rules.
2. Learner snapshot of 150 tokens or fewer: level, native language, three weak areas and goal.
3. Lesson context: scenario, target words and chunks.
4. Last six turns.

**[PROPOSED]** Each specialized activity may also provide:
- Activity type
- Activity objective
- Target skill
- Target vocabulary/chunks
- Expected response format
- Time or length guidance
- Evaluation rubric
- Current task step
- Allowed hints and retry policy

Do not add sensitive personal information to the learner snapshot.

### 4.2 Common tutor behavior

**[SOURCE]**
- Keep A1–A2 tutor replies to 1–2 short sentences.
- Use vocabulary appropriate to the learner's band.
- If more than 5% of tutor reply words are above the learner's band, regenerate shorter or use a scripted reply.
- Give at most one correction per turn.
- Model the corrected sentence naturally first.
- Move other mistakes into the session summary.
- If STT confidence is low, ask the learner to repeat.
- Do not ask for personal data.
- Apply a blocklist and refusal template.
- Keep scripted fallback responses for every scenario.

**[PROPOSED]**
- Do not interrupt every learner sentence with grammar corrections.
- Prioritize the activity's target skill over unrelated error collection.
- Give specific, actionable feedback rather than vague praise.
- Distinguish language accuracy from idea quality, confidence, factual correctness and speaking delivery.
- Never penalize an Indian English pronunciation variant merely because it differs from a British or American target.
- Never infer personality, intelligence or employability from speech performance.
- If evidence is insufficient, say that the system could not assess the attempt reliably.

### 4.3 Common activity lifecycle

**[PROPOSED]**

```text
Select activity
     ↓
Load learner level and target skill
     ↓
Explain objective and success criteria
     ↓
Present prompt / scenario / vocabulary
     ↓
Learner speaks or responds
     ↓
On-device speech processing
     ↓
Task-specific analysis
     ↓
One priority correction or coaching point
     ↓
Retry / continue / finish
     ↓
Save attempt evidence locally
     ↓
Update skill progress and next recommendation
```

The exact screens and interaction details belong in the UI/UX specification. This document defines learning behavior.

### 4.4 Evaluation principles

- Use task-specific rubrics; do not reduce all speaking ability to one opaque score.
- Separate recognition confidence from learner performance.
- Separate pronunciation evidence from grammar evidence.
- Record attempts, time and error tags as specified by the parent lesson requirements.
- Compare progress over repeated attempts and comparable tasks.
- Use teacher-rated samples to validate AI judgments.
- Report provisional targets as targets, never as measured results.

---

## 5. Feature specifications

# 5.1 AI conversation partner

**Priority:** [M]  
**Source status:** [SOURCE]  
**Proposed CEFR coverage:** A1–B2, with strongest MVP emphasis on A1–A2

### Learning objective

Give learners frequent, low-pressure spoken English practice so they can:
- Produce spoken sentences.
- Respond to questions.
- Sustain a short exchange.
- Use target vocabulary and sentence patterns.
- Build confidence through repeated practice.
- Apply lesson language in free talk and role-play.

### Target learners and CEFR

| Level | Proposed conversation behavior |
|---|---|
| A1 | Greetings, introductions, familiar objects, short answers and predictable exchanges |
| A2 | Daily routines, preferences, familiar experiences and simple follow-up questions |
| B1 | Longer exchanges, explanations, opinions and reasons |
| B2 | More detailed discussion, clarification, comparison and extended opinions |

The parent pack explicitly requires short 1–2 sentence tutor replies at A1–A2. The detailed level-by-level behaviors above are proposed curriculum rules.

### Workflow

1. Learner selects Free Talk or Role-play.
2. App shows the topic, objective and optional target phrases.
3. Tutor starts with a level-appropriate opening question.
4. Learner speaks hands-free.
5. Local voice pipeline transcribes and processes the turn.
6. Tutor responds with an appropriate follow-up.
7. Tutor gives no more than one priority correction per turn.
8. Learner may continue, ask for help or end the session.
9. End-of-session analysis summarizes selected strengths, errors and target words used.
10. Save session evidence locally and update progress.

### AI behavior

**[SOURCE]**
- On-device tutor LLM.
- Free talk and role-play.
- Hands-free interaction.
- Prompt includes learner snapshot, lesson context and last six turns.
- Structured end-of-session analysis.
- Scripted fallback for each scenario.

**[PROPOSED]**
- Keep conversation topic and learner objective stable.
- Ask one clear question at a time at beginner levels.
- Use clarification prompts when the learner's response is incomplete.
- Avoid taking over the conversation with long explanations.
- Offer a hint or example sentence only when needed.
- Do not fabricate a learner's prior experiences or personal details.
- In free talk, follow the learner's topic within safety and level constraints.

### Evaluation method

Capture:
- Speaking duration and number of learner turns.
- Response relevance to the prompt.
- Ability to sustain the exchange.
- Target vocabulary/chunks used.
- Selected grammar/error tags.
- Recognition confidence.
- Learner completion and retry behavior.

Use the parent tutor quality rubric: brevity, correctness, level fit, helpfulness and safety, with teacher/rater review. The parent pack's provisional tutor-quality target is mean 4/5 or more with zero unsafe replies.

**Acceptance criteria to finalize:**
- [ ] Free Talk works offline after packs are installed.
- [ ] Role-play works with scripted fallback.
- [ ] A1–A2 tutor replies follow the 1–2 short sentence rule.
- [ ] Low-confidence recognition requests a repeat.
- [ ] No more than one correction is delivered per turn.
- [ ] End-of-session analysis returns the defined structured result.
- [ ] Session evidence is saved locally without uploading audio.

---

# 5.2 Pronunciation trainer

**Priority:** [M] word-level; [2] phoneme-level  
**Source status:** [SOURCE]  
**Proposed CEFR coverage:** A1–B2

### Learning objective

Help learners pronounce target words clearly enough to be understood. The goal is intelligibility, not accent elimination.

### Target learners and CEFR

| Level | Proposed focus |
|---|---|
| A1 | High-frequency words and short familiar phrases |
| A2 | Common daily vocabulary and short sentence practice |
| B1 | Longer words, connected phrases and clearer delivery |
| B2 | Contextual word clarity and self-monitoring in extended speech |

### MVP workflow: word-level

1. Learner opens a target word or speaking task.
2. App plays the reference pronunciation where available.
3. Learner listens and repeats or reads the target.
4. On-device STT produces recognized words, timestamps and confidence.
5. Analyzer compares the result with expected text and accepted variants.
6. UI highlights words with sufficient evidence of a mismatch.
7. Learner retries or continues.
8. Attempt evidence is saved locally.

### Phase 2 workflow: phoneme-level

1. Learner selects a word/sound task.
2. App provides reference audio and expected phoneme sequence.
3. Learner records the attempt locally.
4. CTC phoneme model and forced alignment analyze the attempt.
5. GOP scoring estimates pronunciation quality.
6. Feedback identifies the target sound or segment.
7. Scoring is calibrated against teacher ratings.

### AI behavior

**[SOURCE]**
- MVP uses STT word timestamps and confidence.
- Compare expected text and accepted variants.
- Phase 2 uses CTC, forced alignment, espeak-ng or another phonemizer, and GOP.
- Calibrate phoneme-level results against teacher ratings.
- Accept common Indian English variants.

**[PROPOSED]**
- Do not label a word incorrect when recognition confidence is low.
- Do not give a phoneme diagnosis in MVP.
- Do not equate STT mismatch with definite mispronunciation.
- Show a retry or “could not assess clearly” state when evidence is weak.
- Avoid accent ranking or accent scoring.

### Evaluation method

MVP:
- Word-level false-alarm rate.
- Target-word recognition recall.
- Agreement with teacher judgments on a labeled sample.
- Retry completion and user comprehension of feedback.

The parent pack includes a provisional false-alarm target under 10% for the PRD pronunciation requirement. The model evaluation section also includes a provisional false-correction rate under 3%; these metrics should be defined separately and reconciled in the test plan before release.

Phase 2:
- Correlation with teacher pronunciation ratings; parent target is 0.6 or more.
- Calibration by level and first-language group.
- False positive and false negative analysis.

**Acceptance criteria to finalize:**
- [ ] MVP feedback remains word-level.
- [ ] Low-confidence STT cannot produce a confident pronunciation error.
- [ ] Accepted variants are supported.
- [ ] No accent-reduction objective is introduced.
- [ ] Phase 2 phoneme scoring is not enabled before teacher calibration.

---

# 5.3 Daily speaking challenges

**Priority:** [M — proposed feature]  
**Source status:** Local reminders and streak are [SOURCE]; a daily challenge product is [PROPOSED]  
**Proposed CEFR coverage:** A1–B2

### Learning objective

Create a small, achievable daily opportunity to speak, helping learners build a regular practice habit.

### Target learners and CEFR

All active learners from A1 to B2. Challenge difficulty must be selected from placement and demonstrated performance.

### Workflow

1. App displays one daily speaking prompt.
2. Learner sees the objective, estimated effort and optional target phrases.
3. Learner records a spoken response through the normal on-device voice pipeline.
4. App provides one focused feedback item.
5. Learner may retry once or finish.
6. Completion is recorded locally.
7. Streak state updates according to the approved activity-completion rule.

### AI behavior

**[PROPOSED]**
- Use a curated prompt bank first; do not require cloud generation.
- Select prompts by CEFR level, learner goal and weak-area tags.
- Keep beginner prompts concrete and short.
- Avoid prompts that require private, sensitive or personally identifying information.
- Use deterministic challenge selection where possible.
- Provide a scripted prompt and feedback fallback.

### Evaluation method

- Challenge start and completion rates.
- Spoken response completion.
- Speaking time.
- Retry rate.
- Target-skill evidence.
- Repeat participation over time.

Do not treat a completed challenge as proof of skill mastery.

**Open decisions:**
- Daily reset timezone.
- Whether a learner may skip a day without losing all streak history.
- Whether challenges are curated only or include constrained on-device generation.
- Whether challenge completion requires speaking, rather than merely opening the prompt.

---

# 5.4 Interview preparation

**Priority:** [M — limited scenario pack proposed]  
**Source status:** Job seekers and interview readiness are [SOURCE] audience needs; a dedicated interview module is [PROPOSED]  
**Proposed CEFR coverage:** A2–B2

### Learning objective

Help learners communicate clearly in common interview situations:
- Introduce themselves.
- Explain education and experience.
- Describe skills and projects.
- Answer familiar questions.
- Ask relevant questions.
- Explain a problem or achievement in a structured way.

### Workflow

1. Learner selects a practice category, such as self-introduction or project explanation.
2. App explains the speaking objective and expected answer structure.
3. AI interviewer asks one question.
4. Learner answers aloud.
5. Tutor asks a relevant follow-up question.
6. Session ends with feedback on clarity, relevance, organization and language.
7. Learner retries the same question or practices a related question.

### AI behavior

**[PROPOSED]**
- Act as a supportive interviewer, not a hiring decision-maker.
- Ask questions appropriate to the selected level and scenario.
- Do not invent a learner's education, work history or achievements.
- Ask the learner to provide facts in their own words.
- Evaluate communication, not the truth of unverifiable claims.
- Provide a model answer structure, not a fabricated personal answer.
- At A2, use familiar questions and sentence frames.
- At B1–B2, use follow-up and explanation questions.

### Evaluation method

Use a task rubric:
- Relevance to the question.
- Organization and completeness.
- Clarity and intelligibility.
- Grammar and vocabulary appropriate to the learner's level.
- Ability to respond to a follow-up.

Do not produce an employability score or claim that a learner is job-ready from a single simulation.

**MVP boundary:** a small set of offline interview role-play scenarios within AI Talk. A full interview-preparation course, employer-specific interviews and job-matching are outside this feature's MVP scope unless separately approved.

---

# 5.5 Group discussion practice

**Priority:** [2]  
**Source status:** [SOURCE] Phase 2 AI debate and group discussion; unlock at about B1  
**Target CEFR:** About B1 and above

### Learning objective

Develop the ability to:
- Express an opinion.
- Give reasons and examples.
- Respond to another viewpoint.
- Agree or disagree respectfully.
- Take turns.
- Summarize a discussion.

### Workflow

**[PROPOSED]**
1. Learner selects a discussion topic.
2. App shows the discussion objective and vocabulary support.
3. Learner receives a position or discussion role.
4. AI participants or structured prompts introduce viewpoints.
5. Learner contributes spoken turns.
6. System tracks turn-taking and response relevance.
7. Session ends with a rubric-based review and suggested retry.

### AI behavior

**[PROPOSED]**
- Present balanced and level-appropriate viewpoints.
- Avoid pretending that simulated AI participants are real people.
- Avoid overwhelming the learner with multiple simultaneous voices.
- Invite quieter learners to contribute.
- Keep disagreement respectful.
- Distinguish the quality of reasoning from English-language performance.
- Do not reward agreement with the AI as a measure of proficiency.

### Evaluation method

- Relevant contributions.
- Clarity of opinion.
- Reasons/examples supplied.
- Response to another viewpoint.
- Turn-taking and interruption behavior.
- Language clarity and target expressions.

Use a teacher-reviewed rubric before presenting a numeric score.

### Scope boundary

This Phase 2 feature is simulated AI group discussion. Real-person rooms are Phase 3 and require matching, signaling, moderation, report and block flows.

---

# 5.6 Debate practice

**Priority:** [2]  
**Source status:** [SOURCE] AI debate is Phase 2 and unlocks at about B1  
**Target CEFR:** About B1 and above

### Learning objective

Develop structured argumentation in spoken English:
- State a position.
- Support it with reasons.
- Give examples.
- Respond to counterarguments.
- Conclude clearly.

### Workflow

**[PROPOSED]**
1. Learner selects a debate topic.
2. App explains the motion and debate format.
3. Learner is assigned or selects a side.
4. AI presents an opening argument.
5. Learner responds.
6. AI introduces a counterargument.
7. Learner replies and concludes.
8. App provides feedback on structure, relevance, language and delivery.

### AI behavior

**[PROPOSED]**
- Keep topics age-appropriate and safe.
- Avoid presenting contested claims as facts.
- Use a balanced opposing argument.
- Challenge the learner's reasoning without personal attacks.
- Do not evaluate political or ideological alignment.
- Separate language feedback from argument quality.
- Offer a simpler argument scaffold when the learner struggles.

### Evaluation method

- Position clarity.
- Reasoning structure.
- Supporting examples.
- Counterargument response.
- Conclusion quality.
- Spoken clarity and level-appropriate language.

Do not use a single debate score as a general CEFR placement result.

---

# 5.7 Public speaking practice

**Priority:** [2 — proposed]  
**Source status:** [PROPOSED]  
**Proposed CEFR coverage:** B1–B2

### Learning objective

Help learners plan and deliver a short spoken presentation with a clear structure and understandable delivery.

### Proposed task types

- One-minute talk.
- Short informative presentation.
- Opinion speech.
- Topic explanation.
- Opening and closing practice.

These task types require content and curriculum approval.

### Workflow

1. Learner selects a task and duration.
2. App displays the topic, audience and objective.
3. Learner prepares using an outline or prompt cards.
4. Learner delivers the speech.
5. On-device analysis reviews transcript and available timing evidence.
6. App provides feedback on structure, clarity, vocabulary and delivery evidence.
7. Learner retries a section or delivers the full speech again.

### AI behavior

**[PROPOSED]**
- Help organize ideas without writing a personal speech that the learner cannot explain.
- Provide a simple outline when requested.
- Evaluate opening, main points and conclusion.
- Avoid unsupported claims about eye contact, body language or visual presence when the app has no camera-based assessment.
- Do not claim to measure vocal confidence or emotion reliably without validation.

### Evaluation method

- Organization and completeness.
- Topic relevance.
- Clarity and intelligibility.
- Vocabulary and grammar.
- Timing against the task's requested duration.
- Learner ability to improve on a second attempt.

---

# 5.8 Business English

**Priority:** [2 — proposed]  
**Source status:** Working intermediates and professional speaking are [SOURCE] Phase 2 needs  
**Proposed CEFR coverage:** B1–B2

### Learning objective

Help working learners communicate in common professional situations.

### Proposed task categories

- Workplace introductions.
- Meeting contributions.
- Asking for clarification.
- Giving status updates.
- Explaining a problem.
- Professional requests.
- Polite disagreement.
- Short presentations.

The exact curriculum and content library are [OPEN].

### Workflow

1. Learner selects a workplace scenario.
2. App states the communication goal and context.
3. AI plays the relevant conversation partner.
4. Learner responds in spoken English.
5. AI continues the exchange with realistic but controlled follow-ups.
6. Session summary highlights clarity, tone, vocabulary and organization.
7. Learner retries using the suggested improvement.

### AI behavior

**[PROPOSED]**
- Use clear, professional English.
- Teach register and politeness appropriate to the context.
- Avoid forcing one national variety of English.
- Explain alternatives when wording is too direct, vague or informal.
- Do not invent workplace policies or legal requirements.
- Keep examples generic unless the learner supplies non-sensitive context.

### Evaluation method

- Task completion.
- Clarity and concision.
- Appropriate register.
- Relevant vocabulary.
- Ability to clarify and respond.
- Grammar and intelligibility.

---

# 5.9 Academic English

**Priority:** [2 — proposed]  
**Source status:** [PROPOSED]  
**Proposed CEFR coverage:** A2–B2, with more demanding tasks at B1–B2

### Learning objective

Help learners use spoken English in study-related situations.

### Proposed task categories

- Asking a teacher a question.
- Explaining a concept.
- Summarizing a short topic.
- Describing a process.
- Participating in a classroom discussion.
- Presenting a project.
- Asking for clarification.

These are proposed content categories, not parent-pack commitments.

### Workflow

1. Learner chooses a study-related task.
2. App displays a short context and speaking objective.
3. Learner prepares from a prompt or approved source text.
4. Learner explains or summarizes aloud.
5. AI evaluates task relevance, organization and language.
6. App provides a correction or improvement suggestion.
7. Learner repeats or completes a follow-up task.

### AI behavior

**[PROPOSED]**
- Distinguish language quality from subject-matter correctness.
- Do not invent facts or references.
- If the topic requires factual knowledge, use reviewed source content supplied with the task.
- Ask the learner to explain ideas in their own words.
- Avoid presenting generated answers as verified academic content.

### Evaluation method

- Relevance to the source/task.
- Main-idea coverage.
- Organization.
- Clarity.
- Appropriate academic vocabulary.
- Grammar and intelligibility.

---

# 5.10 Storytelling practice

**Priority:** [2 — proposed]  
**Source status:** [PROPOSED]  
**Proposed CEFR coverage:** A2–B2

### Learning objective

Help learners narrate events in a clear sequence and use language for describing people, actions, time and outcomes.

### Workflow

1. Learner selects a picture, prompt or topic from approved content.
2. App explains the storytelling objective.
3. Learner tells a short story aloud.
4. AI identifies sequence, clarity and selected language evidence.
5. AI asks one follow-up question.
6. Learner receives one or two priority improvement suggestions.
7. Learner retells the story.

### AI behavior

**[PROPOSED]**
- Provide a simple beginning–middle–end scaffold when needed.
- Encourage original learner language.
- Do not invent details and attribute them to the learner.
- Correct only a priority issue during the activity.
- Keep feedback focused on sequence, clarity and target grammar/vocabulary.

### Evaluation method

- Narrative sequence.
- Relevant detail.
- Clarity of references and events.
- Use of target vocabulary.
- Appropriate tense use.
- Ability to retell more clearly after feedback.

---

# 5.11 Real-world situation simulations

**Priority:** [M] for core role-play; broader library [PROPOSED]  
**Source status:** AI Talk role-play is [SOURCE]; a broader simulation catalog is [PROPOSED]  
**Proposed CEFR coverage:** A1–B2

### Learning objective

Let learners rehearse useful spoken exchanges before using English in everyday situations.

### Proposed scenario categories

- Greetings and introductions.
- Asking for directions.
- Shopping and ordering.
- Travel and transport.
- Making a request.
- Asking for help.
- Phone conversations.
- College or classroom interactions.
- Workplace conversations.

The exact scenario catalog must be reviewed and authored. Do not assume every scenario is approved.

### Workflow

1. Learner selects a scenario.
2. App describes the situation, role and objective.
3. AI takes the other role.
4. Learner completes the exchange by speaking.
5. AI adapts the next prompt to the learner's response and level.
6. AI provides a short session review.
7. Learner retries the scenario or practices a related one.

### AI behavior

**[SOURCE]** AI Talk includes role-play and scripted fallback replies.

**[PROPOSED]**
- Keep scenario facts stable.
- Use predictable, safe dialogue at A1–A2.
- Allow more flexible responses at higher levels.
- Do not request personal addresses, financial details or sensitive information.
- If the learner is stuck, offer a phrase or a simpler prompt.
- Do not claim the simulation predicts exactly how a real person will respond.

### Evaluation method

- Whether the learner achieved the scenario objective.
- Relevant phrases used.
- Response comprehension and relevance.
- Ability to ask for clarification.
- Target vocabulary and grammar evidence.
- Successful completion after a retry.

---

# 5.12 Vocabulary revision and quizzes

**Priority:** [M]  
**Source status:** [SOURCE]  
**CEFR coverage:** A1–B2, according to the approved vocabulary curriculum

### Learning objective

Build and retain a useful vocabulary base through learning, retrieval practice and spaced review.

The parent pack specifies a 3,000-word vocabulary system, a coverage meter and spaced review. The precise selection, allocation and scheduling rules belong to the Vocabulary and Personalization specification.

### Proposed workflow

1. Load vocabulary due for review.
2. Present a retrieval task.
3. Learner recalls or selects the answer.
4. Provide meaning, example or reviewed Hindi explanation where appropriate.
5. Ask the learner to use selected words in a spoken or written response.
6. Record correctness, response time and error evidence.
7. Schedule the next review according to the approved spaced-review algorithm.
8. Update vocabulary coverage.

### Proposed quiz formats

- Meaning recognition.
- Word-to-definition matching.
- Contextual sentence selection.
- Fill in the missing word.
- Phrase completion.
- Listen-and-pick.
- Speak a sentence using the target word.

Do not implement every format unless it is present in the approved content/learning specification.

### AI behavior

**[SOURCE]**
- Use the approved vocabulary library.
- Use the learner's level to constrain vocabulary.
- Human-written Hindi explanations are stored with each lesson.
- ML Kit on-device translation is considered for free-form help.
- The tutor should not rely on a small LLM for Indian-language explanations.

**[PROPOSED]**
- Prefer reviewed definitions and examples over free-form generation.
- Do not invent meanings or example usage.
- If a word has multiple meanings, use the meaning taught in the current lesson.
- Distinguish recognition from productive use.
- Do not mark a word mastered from one correct multiple-choice answer.

### Evaluation method

- Correct retrieval rate.
- Review completion.
- Recall after increasing intervals.
- Productive use in a sentence.
- Vocabulary coverage by approved curriculum definition.
- Error patterns and repeated misses.

**Acceptance criteria:**
- [ ] The 3,000-word system follows the approved vocabulary specification.
- [ ] Review scheduling follows the approved spaced-review algorithm.
- [ ] Coverage meter uses a documented denominator and mastery rule.
- [ ] Attempts are stored locally.
- [ ] The learner can use the feature offline after required content is installed.

---

# 5.13 Learning streaks and achievements

**Priority:** Streaks [M]; achievements [2 — proposed]  
**Source status:** Local reminders and streak with repair are [SOURCE] MVP; achievements are [PROPOSED]  
**CEFR coverage:** All active levels

### Learning objective

Support consistent practice and make progress visible without replacing actual learning outcomes with gamification.

### MVP streak workflow

**[SOURCE]**
- Local reminders.
- Streak with repair.
- Learner-selected reminder time.
- Works offline.

**[OPEN]** The parent pack does not define what counts as a completed learning day, how timezone changes work, or the exact repair rule.

**[PROPOSED]**
1. Learner completes an approved qualifying speaking/learning activity.
2. App records the local completion date.
3. Streak calculation updates using the approved day-boundary rule.
4. If a day is missed, apply the approved repair rule.
5. Show streak state and next reminder locally.

Opening the app or viewing a lesson should not automatically count as meaningful learning.

### Achievements

**[PROPOSED]** Consider personal, non-competitive milestones in Phase 2, such as:
- First spoken sentence.
- First completed conversation.
- First completed week of practice.
- Vocabulary review milestones.
- Completion of a speaking challenge series.
- Improvement across repeated comparable speaking tasks.

These are illustrative concepts, not approved achievement names or unlock thresholds.

### AI behavior

AI should not decide streak validity or achievement awards. These are deterministic application rules.

AI-generated praise may accompany a milestone, but the milestone itself must be based on recorded, defined learner activity.

### Evaluation method

- Qualifying practice days.
- Streak continuation and repair usage.
- Meaningful speaking activity, not app opens.
- Return behavior over time.
- Learner-reported motivation and pressure.
- Whether streak mechanics cause rushed or low-quality attempts.

### Guardrails

- No public leaderboard in MVP; the parent pack lists leaderboards as a non-goal.
- Avoid shame-based messaging.
- Do not encourage excessive practice or penalize breaks.
- Make reminders user-controlled.
- Do not represent streak length as language proficiency.

---

## 6. CEFR and difficulty policy across features

### 6.1 Proposed progression map

| CEFR band | Main learning emphasis | Suitable feature experiences |
|---|---|---|
| A1 | Basic words, familiar phrases, short predictable exchanges | AI conversation, simple role-play, word pronunciation, basic vocabulary, very short daily challenge |
| A2 | Daily-life exchanges, simple descriptions, familiar topics | Role-play, interview introduction, storytelling basics, vocabulary quizzes, daily challenges |
| B1 | Extended exchanges, opinions, reasons, connected speech | Longer AI conversation, interview follow-ups, group discussion, debate, academic explanation |
| B2 | Detailed explanation, nuanced opinions, professional communication | Advanced interview simulation, debate, business English, public speaking, academic discussion |

Except for the parent-specified A1–B2 placement range, A1–A2 tutor behavior and approximately B1 unlock for AI debate/group discussion, this table is a proposed curriculum mapping.

### 6.2 Level selection

**[SOURCE]** Placement uses five onboarding answers and a three-minute spoken test, producing an A1–B2 estimate plus weak-area tags when evidence supports them.

**[PROPOSED]**
- Use diagnostic placement as the starting point.
- Adjust task difficulty from demonstrated evidence.
- Keep activity-level difficulty separate from overall CEFR placement.
- Allow learners to repeat easier tasks without treating that as regression.
- Unlock advanced tasks based on evidence and product policy, not merely elapsed time.
- Do not promote a learner to a new CEFR level from one feature score.

---

## 7. Shared evaluation framework

### 7.1 Evidence captured per attempt

**[SOURCE]** Lesson attempts log score, time and error tags. Speaking and AI evaluation also use transcripts/analysis locally where required by the feature.

**[PROPOSED]** A feature attempt may contain:
- Feature and activity identifier
- Content/scenario version
- Target CEFR band
- Target skill
- Start/end timestamps
- Duration
- Completion state
- Recognition confidence metadata
- Task-specific rubric evidence
- Target vocabulary used
- Error tags
- Feedback shown
- Retry count
- Whether fallback behavior was used

Do not store raw audio by default. Follow the privacy and data specifications.

### 7.2 Evaluation levels

| Evaluation level | Method | Purpose |
|---|---|---|
| Automated functional test | Deterministic tests for workflow and scoring rules | Verify correct application behavior |
| Model regression | Fixed 200 prompts and 100 audio clips | Detect regressions after model/prompt changes |
| Teacher review | Human rating of learner samples and AI feedback | Validate educational correctness |
| Learner usability test | Observe task comprehension and completion | Validate workflow and usefulness |
| Device performance test | Tier L/M/H physical-device tests | Validate offline performance and stability |
| Longitudinal review | Compare repeated, comparable attempts | Check whether practice produces evidence of improvement |

### 7.3 Parent-pack model quality gates

The parent pack provides provisional model evaluation targets:
- WER ≤20% on A2+ speech.
- Target-word recall ≥90%.
- A confidence threshold with 80% precision.
- Tutor quality mean ≥4/5.
- Zero unsafe replies.
- False-correction rate <3%.
- TTS clarity ≥4/5.
- Phase 2 pronunciation scoring correlation ≥0.6.

These are not feature-level guarantees. Each feature must define its own evaluation protocol and demonstrate that the underlying speech/model capabilities are suitable for its task.

### 7.4 Do not use invalid evaluation shortcuts

Do not:
- Use STT confidence as a pronunciation score.
- Use one AI score as a CEFR certification.
- Treat speaking duration as proof of speaking quality.
- Treat vocabulary recognition as productive vocabulary mastery.
- Treat streaks as proficiency.
- Score accent similarity to a British or American speaker.
- Claim to assess body language without an approved and validated sensor workflow.
- Score argument ideology or personal beliefs in debate practice.

---

## 8. Content and scenario governance

### 8.1 Required content metadata

**[PROPOSED]** Every specialized practice item should be versioned and include:

| Field | Purpose |
|---|---|
| `contentId` | Stable content identifier |
| `contentVersion` | Version of the reviewed content |
| `featureType` | Conversation, interview, debate, etc. |
| `title` | Learner-facing title |
| `objective` | Skill the task develops |
| `cefrMin` / `cefrMax` | Intended CEFR range |
| `targetSkills` | Controlled skill tags |
| `targetVocabularyIds` | References to approved vocabulary |
| `scenario` | Context and role description |
| `promptSequence` | Ordered task prompts |
| `fallbackScriptId` | Scripted fallback reference |
| `evaluationRubricId` | Rubric used for the task |
| `helpLanguage` | Approved explanation language availability |
| `source/license` | Content provenance and usage rights |
| `reviewStatus` | Draft, reviewed, approved, retired |

This is a proposed content contract. Align it with the Educational Content Library specification before implementing a second competing schema.

### 8.2 Editorial review

**[PROPOSED]**
- Curriculum/teacher review for learning objective and CEFR fit.
- Language review for naturalness and level appropriateness.
- Safety review for prompts and role-play scenarios.
- License/provenance review for externally sourced content.
- Regression testing after changes to prompt sequences or expected answers.

### 8.3 AI-generated content boundary

AI generation may support flexible conversation, but it must not replace reviewed core curriculum content.

- Vocabulary definitions and examples should come from approved content.
- Scenario facts should be stable and testable.
- Evaluation rubrics should be explicit.
- Generated content must stay within the approved CEFR band and safety rules.
- If generation fails, use a scripted fallback.

---

## 9. MVP exclusions and phase boundaries

### 9.1 Explicit MVP non-goals from the parent pack

- Real-person rooms.
- Accent reduction.
- More than one help language.
- iOS parity.
- Leaderboards.
- Cloud sync.

### 9.2 Phase 2 capabilities from the parent pack

- AI debate and group discussion, unlocking at about B1.
- Phoneme-level pronunciation.
- Working intermediates as a target segment.
- Streaming STT option for live captions.

### 9.3 Phase 3 capability from the parent pack

- Real-person rooms, with matching, signaling, relay or managed voice SDK, moderation, report and block flows.

### 9.4 Proposed additions requiring explicit approval

- Daily speaking challenge content system.
- Dedicated interview preparation module beyond role-play scenarios.
- Public speaking practice.
- Business English curriculum.
- Academic English curriculum.
- Storytelling curriculum.
- Expanded real-world simulation catalog.
- Personal achievement/badge system.
- Any numeric scoring rubric not already defined in the approved assessment specifications.

---

## 10. Product decisions required

| ID | Decision | Current status | Recommended action |
|---|---|---|---|
| LF-01 | AI conversation partner | [SOURCE] MVP | Confirm Free Talk and Role-play as the initial modes |
| LF-02 | Pronunciation trainer | [SOURCE] MVP word-level | Keep phoneme analysis in Phase 2 |
| LF-03 | Daily speaking challenges | [PROPOSED] | Approve as a lightweight prompt-based MVP extension or defer |
| LF-04 | Interview preparation | [PROPOSED dedicated feature] | Include a small offline role-play pack in MVP; defer full course |
| LF-05 | Group discussion | [SOURCE] Phase 2 | Keep around B1+ |
| LF-06 | Debate | [SOURCE] Phase 2 | Keep around B1+ |
| LF-07 | Public speaking | [PROPOSED] | Decide Phase 2 scope |
| LF-08 | Business English | [PROPOSED; related to Phase 2 audience] | Decide whether to create a dedicated curriculum |
| LF-09 | Academic English | [PROPOSED] | Confirm audience demand and curriculum |
| LF-10 | Storytelling | [PROPOSED] | Decide whether it is a separate feature or activity type |
| LF-11 | Real-world simulations | [SOURCE role-play; expanded library proposed] | Approve initial scenario list |
| LF-12 | Vocabulary quizzes | [SOURCE vocabulary system; quiz formats proposed] | Align formats and scoring with Vocabulary spec |
| LF-13 | Streak rules | [SOURCE streak with repair; exact rules open] | Define qualifying activity, day boundary and repair |
| LF-14 | Achievements | [PROPOSED] | Defer or approve non-competitive milestones |
| LF-15 | Feature scoring | [OPEN] | Approve rubrics; avoid unsupported overall speaking scores |

---

## 11. Recommended implementation sequence

1. Finalize AI Talk Free Talk and Role-play workflows.
2. Implement and validate word-level pronunciation feedback.
3. Complete vocabulary learning, spaced review and quizzes according to the approved vocabulary specification.
4. Define local streak qualification, reminder and repair behavior.
5. Approve a small offline role-play scenario pack, including limited interview scenarios.
6. Add daily speaking challenges only if approved and if they reuse existing activity infrastructure.
7. Validate the MVP with A1–A2 and B1–B2 learners across supported device tiers.
8. Add Phase 2 group discussion and debate around B1 after the MVP conversation and speech systems pass evaluation.
9. Add Phase 2 phoneme-level pronunciation only after teacher calibration.
10. Add public speaking, business English, academic English and storytelling only after curriculum and demand review.
11. Design Phase 3 real-person rooms separately with identity, moderation and trust-and-safety requirements.

---

## 12. Definition of done

This document is ready for implementation planning when:

- [ ] Every feature has an approved release phase.
- [ ] Every feature has a defined learning objective.
- [ ] CEFR ranges are approved or explicitly marked provisional.
- [ ] Each workflow has defined start, attempt, feedback, retry and completion behavior.
- [ ] AI behavior follows the shared tutor rules.
- [ ] Every AI feature has a scripted fallback.
- [ ] Every feature has a task-specific evaluation method.
- [ ] Pronunciation MVP remains word-level.
- [ ] Debate and group discussion remain Phase 2 around B1.
- [ ] Real-person rooms remain Phase 3.
- [ ] Vocabulary revision follows the approved 3,000-word and spaced-review specification.
- [ ] Streak qualification and repair rules are defined.
- [ ] Leaderboards remain excluded from MVP.
- [ ] Audio remains on-device.
- [ ] Content and scenario records have provenance, review status and licensing information.
- [ ] No unvalidated AI score is presented as CEFR certification or general speaking proficiency.

---

## 13. Instructions for the coding agent

1. Treat the parent Speak Buddy Product & Engineering Documentation Pack as the source of truth.
2. Preserve the offline-first, Android-first MVP and on-device inference.
3. Implement AI Talk Free Talk and Role-play as the core MVP conversation experiences.
4. Keep pronunciation feedback word-level in MVP; do not implement phoneme-level scoring until Phase 2.
5. Keep AI debate and group discussion in Phase 2, unlocking at approximately B1.
6. Keep real-person rooms in Phase 3.
7. Do not create cloud AI dependencies or upload audio/transcripts.
8. Reuse the shared conversation, speech, vocabulary, content and progress engines rather than building unrelated engines per feature.
9. Treat every CEFR range and feature priority marked [PROPOSED] as requiring product approval.
10. Do not invent numeric evaluation thresholds or proficiency scores.
11. Use reviewed content and explicit rubrics for deterministic evaluation wherever possible.
12. Ensure scripted fallbacks exist for all AI-powered activities.
13. Do not introduce leaderboards into the MVP.
14. Update the decision log and this document whenever a feature's scope or phase changes.

---

## 14. Source alignment summary

The parent pack explicitly supports:
- AI Talk free talk and role-play [M].
- 1–2 short tutor sentences for A1–A2 [M].
- Word-level pronunciation feedback [M].
- 3,000-word vocabulary system with coverage meter and spaced review [M].
- Adaptive re-planning [M].
- Local reminders and streak with repair [M].
- Progress screens for skills, streak and coverage [M].
- AI debate and group discussion at about B1 [2].
- Phoneme-level pronunciation [2].
- Real-person rooms with backend and moderation [3].
- Interview and group-discussion readiness as a need for the primary false-beginner audience.
- Professional speaking for working intermediates in Phase 2.

The parent pack does not explicitly define daily speaking challenges, a dedicated interview-preparation module, public speaking, business English, academic English, storytelling, a full real-world simulation catalog, quiz formats, or achievements. These are clearly marked as proposed scope requiring approval.

**End of Document 8.**
