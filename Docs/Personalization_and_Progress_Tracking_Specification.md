# SpeakBuddy — Personalization and Progress Tracking Specification

**Document:** 9 — Personalization and Progress Tracking  
**Status:** Draft for review  
**Source baseline:** *Speak Buddy — Product & Engineering Documentation Pack*, Draft v0.1, 24 November 2026  
**Scope:** MVP design, with Phase 2/3 boundaries  
**Implementation principle:** deterministic, explainable, offline-first personalization

> **Decision labels**
> - **[SOURCE]** Explicitly stated in the parent product and engineering pack.
> - **[PROPOSED]** A concrete design recommendation for review; not an approved product decision or measured result.
> - **[OPEN]** Requires a product, learning-science, privacy, or engineering decision.
> - **[M] / [2] / [3]** MVP / Phase 2 / Phase 3.
>
> The parent pack is Draft v0.1 and is marked “for review”. This specification does not convert its provisional targets into verified performance claims.

---

## 1. Purpose

Define how SpeakBuddy represents a learner, turns learner evidence into daily and weekly plans, tracks learning outcomes, schedules revision, recommends next actions, determines competency mastery and detects stagnation.

The system must help a learner answer:

1. Where am I now?
2. What should I practise today?
3. Why is this activity recommended?
4. What have I improved?
5. What still needs work?
6. What should I revise next?
7. Am I ready to move to the next level?

The system must not confuse app engagement with language ability. Opening the app, maintaining a streak or completing easy exercises is not proof of speaking progress.

## 2. Product constraints and source alignment

| Constraint | Requirement | Status |
|---|---|---|
| Personalized plan | Create a personalized four-week plan from five onboarding answers and a three-minute spoken test | [SOURCE] [M] |
| Onboarding inputs | Goal, deadline, daily minutes, native language and speaking comfort | [SOURCE] [M] |
| Placement | Estimate A1–B2 and attach weak-area tags only when supported by evidence | [SOURCE] [M] |
| Replanning | Re-plan weekly and after three consecutive failures on a skill | [SOURCE] [M] |
| Progress | Show visible weekly progress based on real speaking | [SOURCE] [M] |
| Progress screens | Show skills, streak and vocabulary coverage | [SOURCE] [M] |
| Vocabulary | Maintain a 3,000-word system, coverage meter and spaced review | [SOURCE] [M] |
| Streak and reminders | Local reminders and a streak with repair; work offline at a learner-selected time | [SOURCE] [M] |
| Offline operation | All MVP features work in airplane mode after required packs are downloaded | [SOURCE] [M] |
| Data storage | Learner data and content are stored locally in SQLite; audio/model packs use local pack storage | [SOURCE] [M] |
| AI inference | On-device; no server AI in MVP | [SOURCE] [M] |
| Audio privacy | Audio never leaves the device | [SOURCE] [M] |
| Cloud sync | Excluded from MVP | [SOURCE] [M] |
| Adaptive decisions | Deterministic and unit-tested; generation only where flexibility is needed | [SOURCE] [M] |

### 2.1 Non-goals

- Do not build cloud learner-profile sync in MVP.
- Do not send audio or transcripts to a server for progress calculation.
- Do not use a generative model as the authority for mastery, promotion, streaks or scheduling.
- Do not award competency mastery from activity completion alone.
- Do not use leaderboards in MVP.
- Do not penalize learners for taking a break or changing their daily availability.
- Do not show a single opaque “English ability” score as if it were a validated CEFR result.
- Do not claim that a learner has improved merely because their app usage increased.

## 3. Personalization model overview

Personalization is a deterministic loop:

1. **Capture:** collect onboarding preferences and initial placement evidence.
2. **Represent:** store the learner profile, current level estimate, competency evidence and goals.
3. **Plan:** create a four-week learning path and a practical daily plan.
4. **Observe:** record lesson attempts, speaking sessions, vocabulary reviews and mistakes.
5. **Evaluate:** update skill evidence using defined scoring rules and confidence.
6. **Adapt:** adjust revision dates, activity difficulty and recommendations.
7. **Review:** regenerate the upcoming week and explain what changed.

```mermaid
flowchart TD
    A[Onboarding: five answers] --> C[Learner profile]
    B[Three-minute spoken placement] --> C
    C --> D[Initial four-week plan]
    D --> E[Daily learning plan]
    E --> F[Lessons, speaking and revision]
    F --> G[Local learning event log]
    G --> H[Deterministic progress evaluator]
    H --> I[Competency and vocabulary state]
    I --> J[Adaptive planner]
    J --> E
    H --> K[Progress reports and recommendations]
    H --> L[Stagnation detector]
    L --> J
```

**Implementation rule:** the planner and evaluator must be reproducible from the same local event history and configuration. AI may help produce conversational content, but it must not silently change the learner’s stored level or mastery state.

---

## 4. Learner profile data model

### 4.1 Profile design principles

- Keep the profile small enough to fit the tutor’s learner snapshot. The parent architecture limits that prompt snapshot to 150 tokens: level, native language, three weak areas and goal. [SOURCE]
- Keep stable preferences separate from changing learning evidence.
- Store timestamps and provenance for assessments.
- Store confidence alongside estimates.
- Preserve the original placement result; later evidence creates updated estimates rather than overwriting history.
- Do not store raw audio in the learner profile.
- Store locally in SQLite. [SOURCE]
- Profile fields must work without a network connection.

### 4.2 Profile sections

| Section | Fields | Purpose |
|---|---|---|
| Identity | Local learner ID, display name (optional), created date | Identify the local profile without requiring an account |
| Learning context | Native language, current goal, target deadline | Personalize explanations and priorities |
| Placement | Estimated CEFR band, confidence, assessment date, evidence reference | Establish a starting point |
| Availability | Preferred daily minutes, preferred reminder time, active days | Build realistic plans |
| Preferences | Help language, speech speed, text size, practice preferences | Let learners configure the experience |
| Learning state | Competency estimates, weak-area tags, vocabulary state | Track current learning |
| Plan state | Current four-week plan ID, current week, daily plan state | Resume the learner’s plan |
| Privacy and device | Consent choices, local data settings, device capability tier | Respect privacy and adapt model workload |

### 4.3 Proposed logical schema

The following is a logical model, not a requirement to create one giant database table. Normalize into related SQLite tables.

#### `learner_profile`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `learner_id` | TEXT / UUID | Yes | Local primary key |
| `display_name` | TEXT | No | Optional; do not require real name |
| `native_language_code` | TEXT | Yes | Onboarding answer |
| `learning_goal` | TEXT enum | Yes | Controlled goal identifier |
| `target_deadline` | TEXT date / nullable | No | Optional target date |
| `daily_minutes_target` | INTEGER | Yes | Onboarding answer |
| `speaking_comfort` | INTEGER enum | Yes | Onboarding response; preserve the selected scale |
| `estimated_cefr_level` | TEXT enum | Yes after placement | A1, A2, B1 or B2 for MVP |
| `placement_confidence` | TEXT enum | Yes after placement | Low, medium or high; exact calibration rules are defined in assessment spec |
| `placement_assessed_at` | TEXT ISO-8601 | Yes after placement | Local timestamp with timezone |
| `profile_created_at` | TEXT ISO-8601 | Yes | Local timestamp |
| `profile_updated_at` | TEXT ISO-8601 | Yes | Local timestamp |
| `profile_schema_version` | INTEGER | Yes | Supports migrations |

#### `learner_preferences`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `learner_id` | TEXT | Yes | FK |
| `help_language_code` | TEXT | Yes | MVP supports one help language; Hindi first [SOURCE] |
| `preferred_daily_minutes` | INTEGER | Yes | Editable availability target |
| `reminder_enabled` | INTEGER boolean | Yes | Local reminder toggle |
| `reminder_time_local` | TEXT `HH:mm` | No | Learner-selected time |
| `active_days_mask` | INTEGER | Yes | Days selected by learner; default is proposed |
| `speech_rate` | REAL | Yes | User-adjustable playback rate; bounds must be tested |
| `text_size` | TEXT enum | Yes | System/default, large, extra-large or accessible scale |
| `captions_enabled` | INTEGER boolean | Yes | Tutor speech captions are an accessibility requirement [SOURCE] |
| `preferred_practice_modes` | TEXT JSON | Yes | E.g. guided lesson, AI Talk, vocabulary |
| `updated_at` | TEXT ISO-8601 | Yes | Preference update time |

#### `learner_goal`

| Field | Type | Required | Notes |
|---|---|---:|---|
| `goal_id` | TEXT | Yes | Primary key |
| `learner_id` | TEXT | Yes | FK |
| `goal_type` | TEXT enum | Yes | E.g. confidence, everyday communication, interview preparation |
| `priority` | INTEGER | Yes | Ordered priority |
| `target_date` | TEXT date | No | Optional |
| `status` | TEXT enum | Yes | Active, paused, completed |
| `created_at` | TEXT ISO-8601 | Yes | Audit |
| `updated_at` | TEXT ISO-8601 | Yes | Audit |

**[OPEN]** The exact controlled list of goals must match onboarding, curriculum and feature specifications. Do not invent free-form goal values in code.

### 4.4 Profile lifecycle

- Create a local profile during onboarding.
- Save each onboarding answer immediately so the learner can resume after app termination.
- Save placement as a separate assessment record with evidence and confidence.
- Generate the first four-week plan only after the required onboarding and placement inputs exist. If the spoken test is skipped or incomplete, use a clearly labelled provisional plan rather than pretending placement is complete. **[PROPOSED]**
- Allow preferences to be edited without deleting learning history.
- When the learner changes daily availability or goals, update future plans; do not rewrite completed history.
- Support local profile export and deletion according to the privacy specification. **[SOURCE: local debug-bundle export is available as a concept; learner-facing export/delete UX requires confirmation.]**

---

## 5. Configurable learning preferences

### 5.1 User-configurable preferences

| Preference | User control | Effect on learning | Release |
|---|---|---|---|
| Native language | Selected during onboarding; editable in profile | Help-language explanations and translation context | [M] |
| Help language | Language selector constrained to supported language(s) | Explanations for lesson content | [M]; Hindi first [SOURCE] |
| Daily study time | Minutes per day | Determines daily plan size | [M] |
| Reminder time | Local time picker and enable/disable | Schedules local reminder | [M] |
| Active days | Day-of-week selection | Avoids scheduling required sessions on rest days | [PROPOSED] |
| Speaking comfort | Onboarding scale; optionally update through profile | Sets initial scaffolding and encouragement | [M] |
| Tutor speech speed | Slower/normal, with accessible adjustment | Changes TTS playback speed | [SOURCE: slow-speech option] |
| Captions | On/off, default on | Displays tutor speech as text | [SOURCE: captions for all tutor speech] |
| Text size | System/default and larger sizes | Accessibility | [SOURCE: adjustable text size] |
| Practice emphasis | Select preferred practice types | Reorders optional practice, without removing required skill coverage | [PROPOSED] |
| Daily plan intensity | Follow available time or choose a lighter plan | Adjusts optional workload | [PROPOSED] |

### 5.2 Preferences that should not be exposed as simple toggles

These should be controlled by the learning engine or device capability logic:

- CEFR placement and promotion.
- Competency mastery.
- Vocabulary retention state.
- Mistake severity and evidence confidence.
- Model tier and safe memory/thermal behavior, except the parent pack allows the learner to override the initial device tier. [SOURCE]
- Safety guardrails and correction limits.

### 5.3 Preference-change behavior

- Changing preferred minutes affects future plans from the next planning boundary; it must not erase completed work.
- Changing reminder time reschedules the local notification.
- Disabling reminders must not affect streaks or plan generation.
- Changing help language affects future explanations; existing lesson content must use an available reviewed translation.
- Changing speech speed must not alter pronunciation scoring.
- Changing practice emphasis may change the order of optional tasks but cannot bypass required competency evidence.
- If a selected preference is unsupported offline, explain the limitation and provide the supported alternative.

**[OPEN]** Decide whether learners can select more than one goal and whether they can set a target CEFR level independently of their deadline.

---

## 6. Daily learning plan

### 6.1 Objective

A daily plan converts the four-week roadmap into a small, achievable set of learning actions that fits the learner’s available time.

It should prioritize:
1. Due vocabulary revision.
2. The most important weak competency.
3. A real speaking activity.
4. A new lesson or progression activity when prerequisites are met.

The exact priority weights are **[PROPOSED]** and must be calibrated with teacher and learner testing.

### 6.2 Inputs

- Current four-week plan and current week.
- Preferred daily minutes and active days.
- Current CEFR estimate and confidence.
- Competency mastery and weak-area tags.
- Vocabulary items due for review.
- Recent mistakes and consecutive failures.
- Last completed activity and unfinished session.
- Content availability and downloaded-pack status.
- Device capability and current resource state.

### 6.3 Proposed daily plan structure

| Block | Purpose | Typical allocation | Status |
|---|---|---:|---|
| Quick revision | Review due words/phrases | 3–5 min | [PROPOSED] |
| Core lesson | Advance one curriculum objective | 5–10 min | [SOURCE: lesson activities exist; allocation proposed] |
| Speaking practice | Produce real spoken language | 3–8 min | [SOURCE: real speaking is central; allocation proposed] |
| Recall check | Short retrieval task or exit check | 1–3 min | [PROPOSED] |

These are illustrative ranges, not fixed session requirements. The planner must fit the learner’s selected daily minutes and avoid creating an impossible schedule.

### 6.4 Daily plan generation algorithm

**Deterministic procedure:**

1. Load learner availability and current plan.
2. If today is not an active learning day, show optional practice or rest; do not label the learner as failing.
3. Load vocabulary reviews due today.
4. Identify the highest-priority competency using the adaptive planner.
5. Check whether the learner has failed that skill three consecutive times. If yes, trigger skill-level re-planning before assigning another equivalent task. [SOURCE]
6. Select a lesson activity that matches the competency, CEFR level and available content.
7. Include a speaking task whenever it can be completed safely on the device.
8. Estimate duration from content metadata and observed learner completion times.
9. Fit the plan to available minutes. If it does not fit, preserve the highest-priority work and move optional work to another day.
10. Persist the plan locally before displaying it.
11. Provide a short “Why this today?” explanation for every recommended item.

### 6.5 Plan item contract

```json
{
  "plan_id": "local-plan-id",
  "learner_id": "local-learner-id",
  "local_date": "YYYY-MM-DD",
  "generated_at": "ISO-8601",
  "status": "planned",
  "target_minutes": 15,
  "estimated_minutes": 14,
  "items": [
    {
      "item_id": "local-item-id",
      "type": "vocabulary_review",
      "content_ref": "content-id",
      "target_competency": "lexical_recall",
      "estimated_minutes": 4,
      "priority": 1,
      "reason_code": "review_due",
      "reason_text": "These words are due for revision."
    }
  ],
  "planner_version": 1
}
```

This is a proposed contract. Exact enum values and IDs must be shared with the content and data-model specifications.

### 6.6 Daily plan states

- `planned`
- `in_progress`
- `completed`
- `partially_completed`
- `skipped_by_learner`
- `rescheduled`
- `expired`

A missed plan is not automatically a failed learning outcome. Record what happened without moralizing or reducing the learner’s competency estimate.

### 6.7 Daily plan completion

A daily plan can be marked complete when all required items are completed or explicitly rescheduled. **[PROPOSED]** Completion must remain separate from mastery: completing a plan does not imply that the learner has mastered the skill.

---

## 7. Weekly learning plan and four-week roadmap

### 7.1 Four-week plan

**[SOURCE]** The initial personalized plan spans four weeks and is built from the five onboarding answers and three-minute spoken test. It regenerates weekly. Every lesson card must explain why that lesson is recommended.

The four-week plan is a rolling roadmap, not a promise that a learner will complete a CEFR level in four weeks.

### 7.2 Weekly plan contents

Each week should define:

- Main learning objective.
- One or more target competencies.
- Curriculum lessons and activities.
- Speaking practice opportunities.
- Vocabulary coverage and revision targets.
- Known weak areas to revisit.
- Evidence expected by the end of the week.
- A review checkpoint.

**[PROPOSED]** Keep one primary weekly objective and up to two supporting objectives. Avoid assigning too many simultaneous priorities.

### 7.3 Weekly planning workflow

1. Review the prior week’s completed and attempted activities.
2. Summarize speaking evidence, not just total app time.
3. Recalculate competency estimates and confidence.
4. Review vocabulary retention and overdue items.
5. Check recurring mistakes and three-consecutive-failure triggers.
6. Preserve unfinished prerequisites where still relevant.
7. Select the next curriculum items from the learner’s current level.
8. Set realistic activity volume using the current daily-minutes preference.
9. Generate a reason for each lesson and recommendation.
10. Save the new week locally and retain the prior plan for history.

### 7.4 Weekly review screen

The weekly review should show:

- Speaking minutes and number of speaking sessions.
- Lessons and activities completed.
- Skill-wise progress with evidence/confidence.
- Vocabulary items reviewed and retained.
- Repeated mistakes that improved or remain unresolved.
- One or two next-week priorities.
- A plain-language explanation of what changed in the next plan.

Avoid ranking learners against other users.

### 7.5 Plan regeneration triggers

| Trigger | Action | Status |
|---|---|---|
| Weekly boundary | Rebuild upcoming week | [SOURCE] [M] |
| Three consecutive failures on a skill | Re-plan that skill and adjust the next activity | [SOURCE] [M] |
| Daily-minutes preference changes | Recalculate future workload | [PROPOSED] |
| Goal or deadline changes | Recalculate priorities and explain impact | [PROPOSED] |
| Long inactivity | Resume with a short diagnostic/revision rather than assuming regression | [PROPOSED] |
| New placement/level assessment | Rebuild plan after preserving prior history | [PROPOSED] |

---

## 8. Progress metrics

### 8.1 Measurement principles

- Track learning outcomes and practice behavior separately.
- Prefer direct speaking evidence over passive engagement.
- Display confidence and sample size where a metric is uncertain.
- Use the same scoring definition over time so comparisons are meaningful.
- Do not compare scores produced by incompatible model versions without recalibration.
- Keep all MVP calculations local and deterministic.
- Use “not enough evidence” instead of showing misleading zero or 100% values.

### 8.2 Core progress metrics

| Metric | Definition | Evidence source | Release |
|---|---|---|---|
| Speaking minutes | Sum of valid learner speaking time; exclude tutor playback and silence | Speaking session events | [M] |
| Speaking sessions | Number of completed sessions containing learner speech | Session records | [M] |
| Lesson activity completion | Completed activities / assigned required activities | Activity attempts | [M] |
| Competency progress | Change in evidence-backed competency estimate over time | Assessment and task results | [M] |
| Vocabulary coverage | Number of target words with the defined learned status / 3,000-word library | Vocabulary state | [SOURCE] [M] |
| Vocabulary retention | Correct retrieval on spaced reviews, segmented by review interval | Review events | [M] |
| Mistake recurrence | Frequency of the same error tag across recent valid attempts | Error records | [PROPOSED] |
| Streak | Consecutive qualifying local days under the approved streak rule | Daily activity summary | [SOURCE] [M] |
| Plan adherence | Required plan items completed or rescheduled / required plan items | Plan item states | [PROPOSED] |
| Weekly active days | Days with qualifying learning activity in the week | Daily activity summary | [PROPOSED] |

### 8.3 Engagement metrics versus learning metrics

**Engagement:** app opens, active days, reminder response, plan completion, streak.

**Learning:** speaking production, competency evidence, vocabulary recall, error reduction, transfer to new prompts and retention over time.

Never use engagement alone to:
- Promote a learner to a new CEFR band.
- Mark a competency mastered.
- Declare vocabulary retained.
- Claim fluency improvement.

### 8.4 Speaking metrics

MVP speaking progress should include:

- Total learner speaking minutes per week.
- Number of speaking sessions.
- Number of completed speaking tasks.
- Task completion and retry count.
- Evidence-backed target-word use where the task has expected vocabulary.
- Recognized words and confidence only where the speech-recognition quality gate supports the result.
- Correction and recurring-error summaries.

Do not expose an unvalidated composite fluency score. The parent pack defines word-level pronunciation feedback for MVP and places phoneme-level scoring in Phase 2. [SOURCE]

### 8.5 Provisional dashboard targets

The parent pack lists these as targets to aim for, not verified benchmarks:

| Metric | Parent-pack target |
|---|---:|
| First spoken sentence activation | 80% of installs |
| Spoken test completion | 70% |
| Day-1 / Day-7 / Day-30 return | 50% / 30% / 15% |
| Speaking minutes per active learner per week | 30 or more |
| Placement agreement with teachers | 80% within one CEFR band |

These are product-level success targets, not individual learner goals or mastery thresholds.

---

## 9. Skill-wise progress reports

### 9.1 Competency dimensions

Use the learning-system competency taxonomy as the source of truth. The report should show the established skill dimensions rather than creating a second competing taxonomy.

At minimum, reports must distinguish evidence for:

- Speaking production and interaction.
- Listening comprehension.
- Vocabulary knowledge and retrieval.
- Grammar accuracy in meaningful use.
- Pronunciation intelligibility at word level for MVP.
- Fluency-related behavior only where the selected measure is validated.

**[OPEN]** The canonical competency IDs and aggregation rules must be imported from the approved Learning System Specification. Do not hard-code labels independently in UI, analytics and adaptive logic.

### 9.2 Skill report fields

For each competency:

| Field | Meaning |
|---|---|
| `competency_id` | Stable curriculum competency key |
| `display_name` | Learner-facing skill name |
| `current_estimate` | Evidence-backed estimate using the approved scale |
| `confidence` | Confidence based on quality and quantity of evidence |
| `evidence_count` | Number of valid observations |
| `last_practised_at` | Most recent relevant activity |
| `previous_estimate` | Prior comparable estimate |
| `trend` | Improving, stable, declining or insufficient evidence |
| `weak_area_tags` | Specific observed weaknesses |
| `recommended_action` | Next activity generated by the planner |

### 9.3 Report presentation

- Show a clear current status and trend.
- Show the time window (this week, last four weeks, all time).
- Include at least one concrete evidence example where privacy-safe and available.
- Explain the next action.
- Use “insufficient evidence” when the learner has not attempted enough valid tasks.
- Avoid decimal precision that implies scientific certainty.
- Do not infer a CEFR band from one isolated task.

### 9.4 Evidence quality

A result may be excluded or down-weighted if:
- Speech recognition confidence is below the validated threshold.
- The learner’s utterance is too short to assess the target.
- The exercise was skipped or answered by typing when speaking evidence was required.
- The prompt was repeated in a way that invalidates independent recall.
- The device entered a degraded mode that changes scoring reliability.

The reason for excluding evidence should be available to diagnostics, not necessarily shown in technical language to the learner.

---

## 10. Vocabulary retention tracking

### 10.1 Vocabulary states

Each vocabulary item has a learner-specific state. **[PROPOSED]**

| State | Meaning |
|---|---|
| `new` | Not yet introduced |
| `learning` | Introduced, but recall is not reliable |
| `review_due` | A review is due |
| `known_provisional` | Recent correct retrieval, awaiting spaced confirmation |
| `retained` | Passed the approved spaced-retrieval criteria |
| `needs_relearning` | Repeated retrieval failures indicate the item should return to learning |

Do not label a word “mastered” after one correct multiple-choice answer.

### 10.2 Per-word data

| Field | Purpose |
|---|---|
| `learner_id` | Owner |
| `vocabulary_item_id` | Canonical word/phrase ID |
| `state` | Current learning state |
| `introduced_at` | First exposure |
| `last_reviewed_at` | Last valid retrieval |
| `next_review_at` | Scheduled next review |
| `review_interval_days` | Current interval |
| `consecutive_correct` | Successful retrieval count |
| `consecutive_incorrect` | Failed retrieval count |
| `last_response_type` | Spoken recall, typed recall, recognition, etc. |
| `last_result` | Correct, partially correct, incorrect, not assessable |
| `confidence` | Confidence in the state |
| `updated_at` | Last update |

### 10.3 Review activity types

- Meaning recall from the word.
- Word recall from the meaning.
- Sentence completion.
- Listening recognition.
- Spoken use in a sentence.
- Contextual use in a short dialogue.

The exact activity mix should match the content library and learner level.

### 10.4 Spaced revision algorithm

**[SOURCE]** The vocabulary system includes spaced review. The exact interval schedule is not specified in the parent pack.

**[PROPOSED]** Start with a simple, deterministic schedule that can be tuned through evaluation:

| Review outcome | Proposed next action |
|---|---|
| Correct, confident retrieval | Increase interval |
| Correct but hesitant/assisted | Keep interval short or increase slightly |
| Partially correct | Short review interval and a contextual example |
| Incorrect | Return to learning state and schedule an earlier retry |
| Not assessable / low speech confidence | Do not penalize; repeat with a different valid task |

Initial interval values are **[OPEN]** until tested. Do not ship a hard-coded schedule as a research-backed fact without validation.

### 10.5 Retention reporting

Show:
- Words introduced.
- Words currently learning.
- Words due for review.
- Words retained under the approved rule.
- Review accuracy over time.
- Retention by review interval.
- Frequently forgotten words.

Vocabulary coverage must clearly define its numerator. **[PROPOSED]** Count only items that satisfy the retained state, not every item merely seen.

### 10.6 Vocabulary recommendations

Prioritize:
1. Overdue words.
2. Frequently forgotten words.
3. Words tied to the current lesson.
4. High-utility words in the learner’s target context.
5. Words needed to complete a current speaking task.

Do not overload a short daily plan with a large vocabulary queue. Defer lower-priority reviews transparently.

---

## 11. Mistake history and error analysis

### 11.1 Purpose

Mistake history turns repeated errors into targeted learning actions. It must be supportive, specific and evidence-based.

The system should distinguish:
- A one-time slip.
- A repeated pattern.
- An error that is no longer recurring.
- An uncertain result caused by recognition or assessment limitations.

### 11.2 Error record

Proposed `learner_error_event` fields:

| Field | Type / meaning |
|---|---|
| `error_event_id` | Local unique ID |
| `learner_id` | Local learner |
| `session_id` | Source session |
| `activity_attempt_id` | Source activity |
| `competency_id` | Related competency |
| `error_tag` | Controlled error category |
| `observed_form` | Short text fragment only if needed and permitted |
| `expected_form` | Correct form from reviewed content or validated analysis |
| `severity` | Low / medium / high, if the rubric defines it |
| `evidence_confidence` | Confidence in the detection |
| `source_type` | Rule checker, expected-answer comparison, end-session analysis |
| `occurred_at` | Local timestamp |
| `review_status` | New, practising, improving, resolved, uncertain |

Do not retain raw audio in this record. Transcript retention and learner-facing history require alignment with the privacy specification.

### 11.3 Error taxonomy

Use controlled tags linked to the curriculum. Candidate categories include:
- Verb tense and verb form.
- Subject–verb agreement.
- Articles and determiners.
- Prepositions.
- Word order.
- Missing or extra words.
- Vocabulary choice.
- Word-level pronunciation / recognition mismatch.
- Incomplete response.
- Hesitation or pause pattern only when a validated definition exists.

**[OPEN]** Final tags must come from the grammar, speaking and pronunciation specifications. Do not let the LLM create arbitrary new taxonomy values at runtime.

### 11.4 Mistake aggregation

Aggregate repeated error events by:
- Error tag.
- Competency.
- Recency.
- Number of valid observations.
- Confidence.
- Whether the error appears in independent tasks.

An error should be considered a recurring pattern only after a proposed minimum of multiple independent observations. The exact threshold is **[OPEN]** and must be calibrated.

### 11.5 Learner-facing mistake history

Show:
- “You are practising…” rather than “You are bad at…”.
- A short example and corrected form where safe and reliable.
- The number of recent occurrences only when the sample is meaningful.
- Whether the pattern is improving.
- A focused practice recommendation.

The tutor correction policy remains at most one correction per turn and should naturally model the correct sentence first. [SOURCE] The progress system must not contradict that interaction rule by presenting a wall of corrections after every turn.

### 11.6 Resolving an error pattern

An error can move to `improving` or `resolved` only after successful evidence in more than one context. **[PROPOSED]** A single correct answer should not erase the history. Keep the historical events and update only the current pattern status.

---

## 12. Personalized revision schedules

### 12.1 Revision queues

Maintain separate queues for:
- Vocabulary items due for spaced retrieval.
- Grammar patterns needing reinforcement.
- Speaking competencies requiring another attempt.
- Pronunciation words requiring repeat practice.
- Lessons that were attempted but not completed.

### 12.2 Scheduling priorities

**[PROPOSED]** Use a deterministic priority order:

1. Overdue vocabulary with repeated failures.
2. Prerequisite competency blocking current curriculum progression.
3. Skill with three consecutive failures (trigger a changed teaching strategy).
4. Repeated error pattern with sufficient evidence.
5. Recently learned content due for spaced review.
6. Optional enrichment or learner-preferred practice.

Avoid assigning the same failed activity repeatedly. After three consecutive failures, change the support, task difficulty or explanation and re-plan the skill. [SOURCE]

### 12.3 Revision task selection

When revising a target:
- Change the prompt or context to test transfer.
- Keep the same learning objective.
- Reduce scaffolding only when evidence supports it.
- Use the appropriate activity type.
- Avoid making the answer visible before retrieval.
- Record whether the task was independent, prompted or assisted.

### 12.4 Revision schedule constraints

- The learner’s daily time budget is a hard planning constraint unless the learner chooses an optional extra activity.
- Do not create an ever-growing overdue queue that overwhelms the learner.
- Use a bounded daily revision workload. **[PROPOSED]**
- Defer low-priority items and preserve their due status.
- Do not punish missed revision with streak loss or negative competency changes.
- Work fully offline.

---

## 13. Personalized learning recommendations

### 13.1 Recommendation types

- Continue the next curriculum lesson.
- Revise a due vocabulary set.
- Practise a weak competency.
- Retry a skill with a different activity after repeated failure.
- Complete a short speaking task.
- Revisit a prerequisite lesson.
- Take a progress check when enough evidence has accumulated.
- Reduce today’s workload when the learner has less available time.

### 13.2 Recommendation contract

```json
{
  "recommendation_id": "local-recommendation-id",
  "type": "practice_competency",
  "target_ref": "competency-id",
  "priority": 1,
  "reason_code": "weak_area_with_recent_evidence",
  "reason_text": "Practise forming complete past-tense sentences.",
  "evidence_refs": ["attempt-id-1", "attempt-id-2"],
  "estimated_minutes": 5,
  "expires_at": "ISO-8601",
  "planner_version": 1
}
```

This is a proposed local contract. Do not include raw transcript/audio in recommendation payloads.

### 13.3 Recommendation ranking

Rank using deterministic factors:
- Learning priority and prerequisite importance.
- Evidence confidence and recency.
- Due revision status.
- Learner’s stated goal.
- Available time.
- Content availability.
- Recent repetition (avoid fatigue).
- Current device constraints.

**[OPEN]** Numeric weights and tie-breaking rules must be defined and tested in the Adaptive Engine Specification. Do not add an independent recommendation model that conflicts with that engine.

### 13.4 Explainability

Every recommendation must answer “Why am I seeing this?” with a short, truthful explanation tied to recorded evidence.

Examples:
- “This word is due for revision.”
- “You have found past-tense sentences difficult in your last two practice activities.”
- “This lesson builds on the sentence patterns you completed yesterday.”

Do not claim “AI noticed” if no actual evidence supports the statement.

---

## 14. Competency mastery requirements

### 14.1 Mastery is evidence, not completion

A learner can complete a lesson without mastering its target. Conversely, a learner may demonstrate a skill in a new task without repeating every exercise.

Mastery must be based on:
- Correctness on valid attempts.
- Repeated evidence.
- Independent retrieval or production.
- More than one context or prompt where applicable.
- Sufficient confidence in the assessment method.
- Recency, so old evidence does not permanently imply current mastery.

### 14.2 Proposed competency state machine

| State | Meaning |
|---|---|
| `not_started` | No valid evidence |
| `introduced` | Content taught; not yet demonstrated |
| `developing` | Some successful evidence, but inconsistent |
| `practising` | Target is being actively reinforced |
| `provisionally_mastered` | Meets initial evidence rule; awaiting confirmation/transfer |
| `mastered` | Meets approved mastery rule across required evidence |
| `needs_refresh` | Previously mastered skill has become weak on recent evidence |

These states are **[PROPOSED]**. They require approval and calibration.

### 14.3 Proposed mastery dimensions

Each competency’s mastery rule should specify:

1. **Task validity:** which task types can provide evidence.
2. **Minimum evidence:** number of valid attempts.
3. **Accuracy threshold:** required score or rubric band.
4. **Independence:** whether hints, examples or retries invalidate the attempt.
5. **Transfer:** whether a new prompt/context is required.
6. **Recency:** how recent evidence must be.
7. **Confidence:** minimum assessment confidence.
8. **Disconfirming evidence:** how a later failure changes the state.

### 14.4 Mastery policy by evidence type

| Skill/evidence | MVP policy |
|---|---|
| Vocabulary | Require spaced retrieval, not one recognition answer |
| Grammar in exercises | Require correct use across multiple examples |
| Speaking | Require valid spoken production in more than one task/context |
| Listening | Require independent comprehension evidence across items |
| Word-level pronunciation | Use only validated word-level STT evidence and accepted variants |
| Phoneme-level pronunciation | Not MVP; Phase 2 [SOURCE] |
| Fluency | Do not award mastery from an unvalidated composite score |

Exact thresholds are **[OPEN]**. The parent pack does not define numerical competency mastery thresholds. They must be established with teacher-reviewed examples and the assessment evaluation plan.

### 14.5 Evidence decay

**[PROPOSED]** Mastery should not disappear solely because time passed. Instead:
- Keep historical mastery.
- Mark a skill `needs_refresh` only when recent valid evidence indicates a meaningful decline or repeated retrieval failure.
- Schedule a brief re-check after a long gap.
- Distinguish “not recently practised” from “forgotten”.

---

## 15. CEFR level-promotion rules

### 15.1 Placement and promotion are different

The initial diagnostic estimates A1–B2 and weak-area tags. [SOURCE] Promotion should require broader evidence than the three-minute placement test.

Do not promote a learner because:
- They completed all lessons in a level.
- They maintained a streak.
- They accumulated a certain number of app minutes.
- One AI conversation went well.
- A single quiz score was high.

### 15.2 Proposed promotion workflow

1. Learner completes the required curriculum coverage for the current level.
2. Required competencies reach their approved mastery state.
3. Learner completes a level review with multiple task types.
4. Speaking evidence includes independent spoken production.
5. Listening and language-use evidence meet their relevant criteria.
6. Assessment confidence is sufficient.
7. If evidence is mixed, retain the current level and assign targeted revision.
8. Save the promotion assessment as a permanent local history record.
9. Update the estimated level only after the deterministic promotion rule passes.

### 15.3 Level assessment design

**[PROPOSED]** Use a structured review containing:
- Speaking task(s) appropriate to the level.
- Listening comprehension.
- Vocabulary retrieval in context.
- Grammar/language-use task.
- A new prompt or transfer task not used in recent practice.

The exact duration, task count, scoring rubric and teacher-validation method must be aligned with the Diagnostic Assessment specification.

### 15.4 Promotion outcomes

- `promoted`: all required criteria pass.
- `not_yet_ready`: one or more required competencies are below threshold.
- `inconclusive`: insufficient valid evidence or low assessment confidence.
- `review_required`: scoring or device issue prevents a reliable result.

### 15.5 No automatic demotion

A single poor session must not demote a learner. **[PROPOSED]** If multiple recent assessments show a meaningful decline, retain the historical highest achieved level while updating the current working estimate or recommending review. The product language must distinguish “current practice level” from “highest demonstrated level”.

### 15.6 Promotion decision record

Store:
- Assessment ID and date.
- Previous and resulting level.
- Criteria passed/failed.
- Competency evidence references.
- Confidence and validity flags.
- Planner/scoring version.
- Outcome and explanation.

**[OPEN]** Confirm whether the learner-facing level system uses only A1–B2 in MVP and how progress beyond B2 is handled later.

---

## 16. Learning stagnation detection

### 16.1 Definition

Stagnation is a sustained lack of measurable improvement despite sufficient, valid learning activity. It is not the same as inactivity, a missed streak or a short period of difficult learning.

The system must distinguish:

| Condition | Meaning | Response |
|---|---|---|
| Inactivity | Little or no recent learning activity | Gentle resume plan; do not label as stagnation |
| Insufficient evidence | Too few valid attempts to estimate change | Collect more evidence |
| Temporary difficulty | One or a few unsuccessful attempts | Provide scaffolding |
| Repeated skill failure | Three consecutive failures on a skill | Re-plan that skill [SOURCE] |
| Possible stagnation | Sufficient activity but no meaningful progress over a defined window | Change practice strategy and review plan |
| Assessment noise | Results fluctuate due to low confidence or device/model limitations | Avoid strong conclusions; seek better evidence |

### 16.2 Candidate signals

- No improvement in a competency estimate across multiple comparable attempts.
- Repeated failure on the same objective.
- The same error pattern recurring across independent tasks.
- Vocabulary items repeatedly returning to `needs_relearning`.
- Speaking practice occurring but target behavior not improving.
- Learner repeatedly abandoning the same task type.
- The learner’s plan is consistently too large for their selected daily minutes.

Do not use app opens or streak alone as evidence of stagnation.

### 16.3 Proposed detection workflow

1. Check that the learner has enough valid evidence in the observation window.
2. Compare only comparable task types and scoring versions.
3. Exclude low-confidence speech-recognition results.
4. Check whether the learner has had meaningful practice opportunities.
5. Identify the specific competency or learning condition that is stalled.
6. Check for the three-consecutive-failure trigger.
7. Change one or more instructional variables: easier prompt, more scaffolding, different activity type, clearer explanation or shorter plan.
8. Observe the next set of attempts.
9. If there is still no improvement, recommend a review checkpoint rather than repeatedly increasing workload.

### 16.4 Stagnation response ladder

| Step | System response |
|---|---|
| 1 | Re-explain the target using simpler reviewed content |
| 2 | Reduce task difficulty or add a worked example |
| 3 | Change activity type while preserving the learning objective |
| 4 | Use a short guided speaking task with a scripted fallback if AI is unavailable |
| 5 | Schedule spaced revision and a later independent check |
| 6 | If still stalled, flag the content/assessment path for product QA; do not blame the learner |

The ladder is **[PROPOSED]** and should be evaluated with teachers.

### 16.5 Stagnation thresholds

**[OPEN]** The parent pack does not define a stagnation time window, minimum evidence count or numeric no-progress threshold. Do not invent fixed production thresholds. Start with a configurable rule and calibrate using pilot learner data.

### 16.6 Learner-facing language

Use:
- “Let’s try a different way to practise this.”
- “This skill may need a little more practice.”
- “We don’t have enough recent evidence yet.”

Avoid:
- “You are stuck.”
- “You are not improving.”
- “You failed this level.”

---

## 17. Streaks, missed days and motivation

### 17.1 Source requirements

- Local reminders and streak with repair are MVP requirements. [SOURCE]
- Reminder time is selected by the learner.
- Streak/reminder behavior must work offline.
- Leaderboards are an MVP non-goal. [SOURCE]

### 17.2 Streak definition — decided in ADR-003

A local calendar date qualifies as a practice day when at least one **required lesson activity** is completed through the accepted lesson-attempt lifecycle and the attempt uses an approved, versioned lesson release.

- The completion event must be accepted by the local lesson-attempt state machine. In-progress, skipped, optional-only, abandoned and invalid events do not qualify.
- One or more qualifying activities on a date count as one practice day.
- The device IANA time zone is captured when the activity is completed and used to assign the local calendar date. Historical dates are not rewritten when the learner later travels or changes the device time zone.
- Opening the app, viewing a lesson, completing a sample preview (including `preview-v1`), receiving/opening a reminder, and viewing Progress never qualify.
- Vocabulary retrieval and speaking sessions are not counted until they have their own accepted, persisted completion event and regression coverage. They are not inferred from screen navigation or temporary demo interactions.
- A streak measures consistency only. It is not a CEFR estimate, competency score, assessment result or proof of mastery.

The source implementation recognises the `approved:<version-id>` lesson-version convention. That marker may only be assigned by the content-release path after schema, source-rights and content approval checks; it is not a shortcut around those gates.

### 17.3 Streak repair — decided in ADR-003

The MVP uses one free, learner-initiated recovery day per ISO week (Monday–Sunday):

- Recovery is offered only for the immediately preceding missed local calendar day.
- The day before the missed day must contain actual qualifying practice. A prior recovery day cannot be used to chain another recovery.
- A missed date with a recorded practice event cannot also be claimed as a recovery day.
- The recovery must not already have been used in the ISO week containing the missed date. SQLite enforces one recovery record per ISO week.
- Recovery is never automatic, monetized, purchased, ad-earned or supplied by a server.
- A recovery day is stored separately from practice activity. It may preserve continuity in the displayed streak, but it never increments practice-day totals, creates a lesson event, changes competency/mastery or fabricates learning.
- The learner explicitly presses the recovery action. If the date, existing activity or weekly allowance changed before the write, the action fails safely and the UI refreshes.
- Historical event dates remain fixed to the time zone captured at completion. A time-zone change does not rewrite earlier activity or recovery records.

This v1 policy does not yet provide a configurable weekly training schedule or recurring learner-defined rest-day calendar. Those preferences remain a separate P-04 decision. Keep achievements and leaderboards outside this MVP decision.

### 17.4 Achievements

Achievements are not required by the parent MVP specification. **[PROPOSED]** Keep achievements out of the critical MVP learning loop unless separately approved. If introduced later, award them for meaningful learning milestones, not vanity metrics or competitive ranking.

---

## 18. Local data model and event tracking

### 18.1 Event-first progress

Progress should be reproducible from local learning events and derived state. Keep the event history append-oriented; derived summaries can be recalculated.

### 18.2 Core local entities

The following are proposed logical entities; reconcile names and keys with the approved Technical Architecture and Database Specification before implementation.

| Entity | Responsibility |
|---|---|
| `learner_profile` | Stable learner context |
| `learner_preferences` | Configurable preferences |
| `learner_goal` | Current goals and deadlines |
| `placement_assessment` | Initial and later assessment records |
| `learning_plan` | Four-week and weekly plan metadata |
| `daily_plan` | Daily schedule |
| `plan_item` | Recommended activity and state |
| `learning_event` | Append-oriented record of completed/attempted learning |
| `activity_attempt` | Per-task result, score, duration and error tags |
| `speaking_session` | Speaking duration and session summary metadata |
| `competency_state` | Current derived competency estimate/state |
| `competency_evidence` | Evidence references used for competency calculation |
| `vocabulary_learner_state` | Per-word retention and next-review state |
| `learner_error_event` | Individual mistake evidence |
| `error_pattern_state` | Aggregated current recurring-error state |
| `recommendation` | Generated recommendation and evidence refs |
| `streak_day` | Qualifying day summary |
| `promotion_assessment` | Level review and outcome |
| `planner_run` | Planner version, input snapshot hash and output reference |

### 18.3 Learning event minimum fields

- Event ID.
- Learner ID.
- Event type.
- Related content/activity ID.
- Started and completed timestamps.
- Duration.
- Result/status.
- Score or rubric result when applicable.
- Error tags.
- Assessment confidence/validity.
- App/content/scoring version.

Do not place audio blobs or full transcripts in a generic event table.

### 18.4 Derived state

Derived state includes:
- Current competency status.
- Vocabulary state and next review date.
- Current weekly plan.
- Daily recommendations.
- Streak summary.
- Stagnation flags.

Each derived record should identify the rule/configuration version that produced it. This enables safe recalculation after planner changes.

### 18.5 Offline and recovery requirements

- Persist completed attempts locally.
- Checkpoint session state after every turn, as specified by the parent architecture. [SOURCE]
- Recalculate derived summaries after app restart if a crash interrupted a planner run.
- Use SQLite transactions for related state changes.
- Never require a network connection to view progress or generate the next local plan.
- If a content pack is unavailable, select an installed fallback activity rather than producing a broken recommendation.

---

## 19. Privacy and learner control

- Keep learner profile, progress, mistakes and vocabulary state on-device in MVP.
- Do not transmit audio. [SOURCE]
- Telemetry, if opted into, is limited to counts and timings; no audio or transcripts. [SOURCE]
- Crash reporting is opt-in. [SOURCE]
- Learner can inspect the data used to explain a recommendation.
- Avoid storing sensitive personal details in goals or free-text fields.
- Do not ask the learner for personal information in AI conversation. [SOURCE]
- Any future cloud sync requires a separate privacy, security and consent decision; it is not implied by this specification.

---

## 20. Edge cases and failure handling

| Scenario | Expected behavior |
|---|---|
| Learner skips diagnostic | Label plan provisional; invite learner to complete placement later |
| Learner changes daily minutes | Recalculate future plan workload |
| Learner changes native/help language | Use supported reviewed help content; retain learning history |
| Learner misses several days | Offer a short resume/revision plan; do not infer skill loss |
| Three consecutive failures | Trigger skill-level replanning |
| Speech confidence is low | Do not count as a pronunciation/speaking failure; ask for repeat or use an alternative |
| Model unloads due to memory | Use scripted or non-AI activity and preserve progress |
| Device overheats | Reduce model workload or pause; do not penalize the learner |
| Vocabulary queue is too large | Prioritize and defer lower-priority items |
| No valid recent evidence | Show “not enough evidence” and schedule a suitable check |
| App closes during activity | Restore from local checkpoint and avoid duplicate completion |
| Planner produces no available activity | Use a reviewed fallback or explain that content is unavailable |
| Local date/time changes | Reconcile daily plan/streak boundaries carefully; do not create duplicate qualifying days |

---

## 21. Acceptance criteria

### 21.1 Learner profile and preferences

- [ ] Five onboarding answers are stored locally and can be resumed after app termination.
- [ ] Placement estimate and confidence are stored with assessment provenance.
- [ ] Stable profile data is separate from changing learning evidence.
- [ ] Learner can edit approved preferences without losing history.
- [ ] Reminder scheduling is local and works offline.
- [ ] Captions, adjustable text size and slow-speech options are respected.

### 21.2 Plans

- [ ] Initial four-week plan uses onboarding and spoken placement inputs.
- [ ] Every lesson card has a truthful “why this lesson” reason.
- [ ] Weekly plan regenerates at the weekly boundary.
- [ ] Three consecutive failures on a skill trigger skill-level replanning.
- [ ] Daily plan respects preferred minutes and active days.
- [ ] A missed plan does not automatically lower competency or break a streak.
- [ ] Plan completion and competency mastery are separate states.

### 21.3 Progress

- [ ] Progress screens show skills, streak and vocabulary coverage.
- [ ] Speaking minutes exclude tutor playback and silence.
- [ ] Skill reports show evidence count and confidence.
- [ ] Low-confidence speech results are not treated as valid negative evidence.
- [ ] Vocabulary retention is based on spaced retrieval, not exposure alone.
- [ ] Mistake history preserves historical events and aggregates patterns.
- [ ] No unvalidated composite fluency score is shown.

### 21.4 Mastery and promotion

- [ ] Competency mastery uses approved, deterministic rules.
- [ ] Lesson completion alone cannot award mastery.
- [ ] Level promotion requires a structured review and multiple evidence types.
- [ ] Low-confidence or insufficient evidence produces an inconclusive outcome.
- [ ] One poor session cannot automatically demote a learner.
- [ ] Promotion decisions are auditable from local evidence references.

### 21.5 Stagnation

- [ ] Inactivity is distinguished from stagnation.
- [ ] Stagnation is evaluated only with sufficient valid evidence.
- [ ] Comparable scoring versions are used for trend comparisons.
- [ ] The system changes instructional strategy rather than simply assigning more work.
- [ ] The learner receives supportive, non-judgmental language.

### 21.6 Offline and privacy

- [ ] Profile, plans, progress, vocabulary review and recommendations work in airplane mode.
- [ ] No audio or transcript is transmitted for progress calculation.
- [ ] Opt-in telemetry contains only permitted counts/timings.
- [ ] Local state survives app restart and interrupted sessions.

---

## 22. Testing strategy

### Unit tests

- Profile validation and schema migrations.
- Preference update behavior.
- Daily plan duration fitting.
- Weekly plan regeneration.
- Three-consecutive-failure detection.
- Vocabulary state transitions and review scheduling.
- Error aggregation and resolution.
- Competency state transitions.
- Promotion rule evaluation.
- Stagnation classification.
- Streak boundary and repair rules.
- Deterministic recommendation ranking.

### Integration tests

- Onboarding → placement → initial four-week plan.
- Activity attempt → learning event → competency update.
- Vocabulary attempt → next review scheduling.
- Three failures → changed plan item.
- Weekly review → next-week plan.
- Preference change → future plan recalculation.
- App restart → restored plan and progress.
- Airplane mode → complete progress workflow.

### Property and regression tests

- Same event history and planner version produce the same plan.
- Replaying an event does not double-count it.
- Invalid/low-confidence evidence cannot promote a competency.
- No plan exceeds the learner’s time budget unless clearly marked optional.
- A completed activity cannot be counted twice.
- A missed day cannot create a fabricated learning event.
- Scoring changes are regression-tested against fixed examples.

### Teacher/learner validation

- Teachers review competency definitions and mastery examples.
- Learners understand skill reports and recommendation reasons.
- Test vocabulary retention over multiple review intervals.
- Validate that stagnation interventions are supportive and useful.
- Validate that progress indicators do not overstate CEFR ability.

---

## 23. Implementation sequence

1. Finalize the canonical competency taxonomy and stable IDs.
2. Align learner profile and event entities with the approved SQLite data model.
3. Implement profile creation and preference persistence.
4. Connect onboarding and placement outputs to the learner profile.
5. Implement four-week plan persistence and “why this lesson” reasons.
6. Implement daily plan generation and duration fitting.
7. Implement local learning event capture.
8. Implement vocabulary learner state and review queue.
9. Implement skill-wise progress aggregation.
10. Implement mistake history and recurring-pattern aggregation.
11. Implement weekly replanning and the three-consecutive-failure trigger.
12. Implement competency mastery rules after teacher approval.
13. Implement level-promotion assessment after diagnostic-spec alignment.
14. Implement stagnation detection only after sufficient pilot evidence exists.
15. Add regression, offline, recovery and privacy tests.

Do not implement promotion or stagnation thresholds by guessing. Build the interfaces and configurable rule framework first; ship the rules only after review and validation.

---

## 24. Open decisions requiring approval

| ID | Decision | Why it matters | Recommended next step |
|---|---|---|---|
| P-01 | Canonical competency taxonomy and IDs | All reports and adaptive logic must use one vocabulary | Reuse the approved Learning System Specification |
| P-02 | Exact configurable goal options | Onboarding, planning and reports need shared enum values | Finalize controlled goal list |
| P-03 | Multiple goals or one primary goal | Affects priority and plan ranking | Start with one primary goal; validate need for multiple |
| P-04 | Active days and rest-day behavior | Affects daily plans and streaks | PARTIALLY DECIDED — ADR-003 defines a weekly missed-day recovery for v1; configurable active-day schedules and recurring planned rest days remain OPEN |
| P-05 | Vocabulary interval schedule | Determines retention and workload | Pilot deterministic schedule and calibrate |
| P-06 | Definition of vocabulary “retained” | Affects 3,000-word coverage metric | Teacher-review retrieval criteria |
| P-07 | Error recurrence threshold | Avoids overreacting to one mistake | Define minimum independent observations |
| P-08 | Competency mastery thresholds | Determines when a skill is marked mastered | Create teacher-reviewed rubric by competency |
| P-09 | Level promotion criteria | Prevents false CEFR progression | Align with diagnostic and curriculum specs |
| P-10 | Stagnation window and minimum evidence | Avoids false stagnation alerts | Calibrate with pilot learner data |
| P-11 | Streak qualifying activity and repair | Parent pack says streak with repair but does not define rules | DECIDED — see ADR-003; only completed required activities in approved lessons qualify, with one free non-chained recovery per ISO week |
| P-12 | Learner-facing history of transcripts/corrections | Privacy and usefulness trade-off | Align with privacy and speaking-experience specs |
| P-13 | Progress export and profile deletion UX | User control and privacy | DECIDED FOR CURRENT LOCAL MVP — versioned JSON export via native share sheet and transactional deletion of learner-owned SQLite records; see ADR-004. Pack deletion remains separate and not implemented |
| P-14 | Beyond-B2 progression | MVP placement is A1–B2 | Decide in later roadmap |

---

## 25. Coding-agent implementation rules

1. Treat the parent pack and approved companion specifications as the source of truth.
2. Preserve the offline-first architecture: no server AI, no cloud progress sync and no audio upload in MVP.
3. Use deterministic, unit-tested logic for planning, progress, revision, mastery and promotion.
4. Do not use an LLM to directly assign CEFR promotion or competency mastery.
5. Reuse the canonical curriculum, competency, content and event IDs; do not create parallel taxonomies.
6. Separate raw evidence from derived progress state.
7. Keep learner profile/preferences separate from assessment and activity history.
8. Store all MVP learner state locally in SQLite and support app restart/recovery.
9. Every recommendation must include a reason and evidence references.
10. Do not treat streaks, activity completion or time spent as proof of learning.
11. Exclude low-confidence speech evidence from negative scoring and stagnation decisions.
12. Keep all proposed thresholds configurable until approved and validated.
13. Preserve phase boundaries: phoneme-level pronunciation is Phase 2; real-person rooms are Phase 3.
14. Do not introduce cloud sync, server-side inference, leaderboards or new paid services.
15. Add tests for offline operation, deterministic replay, migrations, interrupted sessions and duplicate events.

---

## 26. Definition of done

This specification is ready for implementation when:
- The canonical competency taxonomy is agreed.
- Profile and event schemas are reconciled with the SQLite data model.
- Goal and preference enums are approved.
- The four-week, weekly and daily planning contracts are agreed.
- Vocabulary retention criteria are teacher-reviewed.
- Mastery and level-promotion rules are approved and testable.
- Stagnation thresholds are calibrated or explicitly deferred.
- Streak qualifying activity and repair rules are approved.
- Privacy behavior for learner history and local data is agreed.

Until those decisions are made, implement only the approved data foundations and deterministic framework. Do not ship unvalidated mastery, promotion or stagnation claims.


---

## FE-UX-05 frontend presentation guardrails — 4 December 2026

The planned UI refinement of Vocabulary, Progress, Profile and Settings must not be treated as implementation of the production personalization, progress-evaluation or spaced-repetition systems specified in this document.

- The current eight-word bank is demonstration content, not evidence of Core-3000 catalogue coverage.
- Sample review does not create mastery, retention, next-review dates, due queues or review history.
- Skill reports remain “not yet measured” until valid local learning evidence and the deterministic evaluator exist. Do not show placeholder zeroes or uncalibrated scores.
- Device-local profile fields remain read-only until preference mutation and plan-recalculation contracts are implemented.
- Settings should show actual platform-derived accessibility values and truthful feature availability; informational status is not a working control.
- Reminder scheduling, streak repair, export/deletion, cloud sync and other deferred capabilities must not be added as decorative or inactive controls.

This note authorizes visual hierarchy improvements only; it does not approve new product or persistence behaviour.


## FE-UX-05 frontend implementation note — 4 December 2026

- [IMPLEMENTED — NOT VERIFIED] Refined Vocabulary, Progress, Me/Profile and Settings presentation without implementing production personalization, spaced repetition, learner evidence scoring, preference mutation or data deletion.
- [TESTED] Run 47345313357 passed the dedicated FE-UX-05 UI contract and all combined regression/source checks through Android/web JS exports, Expo Prebuild and native module autolinking.
- [IN PROGRESS] Native Gradle APK assembly is the remaining CI gate; manual Android visual/accessibility review remains open.

---

## Implementation note — policy-injected review scheduler — 4 December 2026

The active source branch adds src/domain/vocabularyReviewScheduler.ts, a pure deterministic transition engine. The caller supplies a versioned policy with interval values and reason codes; no production interval values are defined in this module because the exact schedule remains OPEN under section 10.4.

The engine validates timezone-qualified timestamps, calculates the next UTC review timestamp, preserves state/dates for not_assessable outcomes and prevents one review from assigning retained or needs_relearning. It does not persist review events, calculate mastery, expose due queues or connect to the sample vocabulary screen. Those integrations remain gated by an approved policy, event schema, persistence and retention contracts. Test fixture intervals are test-only and are not product settings.