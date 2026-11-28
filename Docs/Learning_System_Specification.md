# SpeakBuddy --- Learning System Specification

**Document ID:** SB-LS-001\
**Version:** 1.0\
**Status:** Conceptually established; implementation specification
baseline\
**Audience:** AI coding agents, backend engineers, frontend engineers,
curriculum designers, QA engineers and product owners\
**Product:** SpeakBuddy\
**Purpose:** Define the learning system that all SpeakBuddy features
must implement and respect.

------------------------------------------------------------------------

## 1. Purpose and authority

This document defines SpeakBuddy's learning model: its proficiency
framework, teaching methodology, curriculum hierarchy, lesson lifecycle,
practice model, assessment principles, personalization rules and
progression requirements.

It is an implementation reference for AI agents and development teams.
When implementing a learning-related feature:

1.  Read this document before designing or changing the feature.
2.  Preserve the learning principles and invariants in this
    specification.
3.  Reuse the canonical curriculum, competency and assessment models
    rather than creating feature-specific alternatives.
4.  Do not invent curriculum rules, CEFR mappings, scoring thresholds or
    promotion criteria that are not defined here.
5.  If a required decision is marked **OPEN**, do not silently guess.
    Propose a decision, explain its impact and request product-owner
    approval where the decision materially affects learner outcomes or
    data structures.
6.  Keep learning logic separate from presentation logic and AI-provider
    integrations.

This document establishes the conceptual learning system. It does
**not** claim that every numerical threshold, lesson count, content item
or provider choice has already been approved.

### 1.1 Normative language

-   **MUST / MUST NOT:** Mandatory product or engineering constraint.
-   **SHOULD / SHOULD NOT:** Strong recommendation; deviations require a
    documented reason.
-   **MAY:** Optional capability.
-   **OPEN:** Requires a product decision before production
    implementation.

------------------------------------------------------------------------

## 2. Product learning objective

SpeakBuddy helps learners become more capable, confident and independent
users of spoken English.

The platform MUST:

1.  Estimate what a learner can currently understand and communicate.
2.  Identify strengths and specific learning gaps.
3.  provide a structured, level-appropriate learning path.
4.  Teach language through meaningful communication, not isolated
    memorization alone.
5.  Give learners repeated opportunities to listen, speak, interact and
    apply language.
6.  Provide actionable feedback on demonstrated performance.
7.  Revisit previously learned material using retrieval and spaced
    practice.
8.  Adapt learning activities to the learner's demonstrated needs.
9.  Verify improvement through evidence from more than one task or
    session.
10. Help learners transfer learning to unfamiliar, realistic
    communication situations.

The product is not merely a grammar course, vocabulary flashcard tool or
unrestricted AI chatbot. It is a structured learning system in which AI
supports teaching, practice and feedback.

### 2.1 Primary outcome

The primary outcome is improved communicative ability in English.

Time spent, streaks, lesson completion, number of words viewed and
number of AI conversations are engagement or activity measures. They
MUST NOT be treated as direct proof of proficiency.

------------------------------------------------------------------------

## 3. Learning principles and methodology

SpeakBuddy uses a combined approach. Each framework has a distinct
responsibility.

### 3.1 CEFR --- proficiency reference framework

The Common European Framework of Reference for Languages (CEFR) provides
the proficiency scale and broad communicative descriptors.

SpeakBuddy uses these levels:

-   Pre-A1
-   A1
-   A2
-   B1
-   B2
-   C1
-   C2

CEFR is a proficiency framework, not a lesson-teaching method.
SpeakBuddy MUST map curriculum outcomes and assessment evidence to
appropriate CEFR-aligned descriptors. The platform MUST NOT claim
official CEFR certification unless an appropriately validated and
authorized certification process is introduced.

### 3.2 Communicative Language Teaching (CLT)

Language is learned and practised as a tool for communicating meaning.

Implementation implications:

-   Teach language in context.
-   Use realistic purposes, audiences and situations.
-   Include meaning-focused speaking and listening.
-   Evaluate whether the learner communicates the intended meaning,
    alongside language accuracy.
-   Avoid making every activity a grammar drill.

### 3.3 Task-Based Language Learning (TBLL)

Learners use English to complete meaningful tasks.

Examples:

-   Introduce yourself to a new person.
-   Ask for directions.
-   Explain a problem.
-   Describe a past experience.
-   Make and justify a recommendation.
-   Participate in a discussion.
-   Deliver a short presentation.

A task MUST have a communicative objective, context, expected learner
action and evaluation criteria. Task complexity MUST be appropriate to
the learner's current ability and target outcome.

### 3.4 Comprehensible input

Learners need exposure to understandable spoken and written English that
is slightly challenging but achievable with context and support.

Implementation implications:

-   Provide level-appropriate audio, dialogues and examples.
-   Introduce unfamiliar language in a comprehensible context.
-   Use repetition, examples, visuals or explanations where useful.
-   Increase linguistic complexity gradually.
-   Do not overwhelm beginner learners with unexplained advanced
    language.

### 3.5 Active recall and spaced repetition

Learners should retrieve previously learned language rather than only
reread it.

Implementation implications:

-   Schedule revision of vocabulary, phrases, grammar patterns and
    previously corrected errors.
-   Use recall prompts, sentence construction, listening recognition and
    speaking tasks.
-   Adjust review intervals using learner performance.
-   Treat a correct answer with substantial assistance differently from
    independent recall.

The exact scheduling algorithm is **OPEN** and must be defined
separately. Do not hard-code arbitrary review intervals as a permanent
learning policy.

### 3.6 Mastery-based learning

Progress is based on demonstrated competency, not merely completion.

Implementation implications:

-   Track completion separately from mastery.
-   Require evidence across relevant tasks.
-   Reassess important competencies over time.
-   Provide additional practice when evidence indicates a gap.
-   Allow a learner's competencies to develop at different rates.

------------------------------------------------------------------------

## 4. CEFR level model

The following descriptions are product-level summaries. Detailed can-do
descriptors and measurable curriculum outcomes must be maintained in the
curriculum data and mapped to recognized CEFR descriptors.

  -----------------------------------------------------------------------
  Level                               Expected communicative capability
  ----------------------------------- -----------------------------------
  Pre-A1                              Recognize and use a limited set of
                                      familiar words, basic expressions
                                      and simple rehearsed phrases with
                                      substantial support.

  A1                                  Understand and use familiar
                                      everyday expressions; introduce
                                      oneself; ask and answer simple
                                      questions when the other person
                                      speaks clearly and supports
                                      communication.

  A2                                  Handle simple, routine exchanges
                                      about familiar topics; describe
                                      basic aspects of background,
                                      immediate environment and needs.

  B1                                  Deal with common situations,
                                      produce connected speech on
                                      familiar topics, describe
                                      experiences and give simple reasons
                                      for opinions or plans.

  B2                                  Interact with a degree of fluency
                                      and spontaneity; explain
                                      viewpoints; discuss a range of
                                      concrete and abstract topics with
                                      relevant detail.

  C1                                  Communicate fluently and flexibly
                                      for social, academic and
                                      professional purposes; organize
                                      complex ideas and use language
                                      effectively.

  C2                                  Understand virtually everything
                                      encountered and express nuanced
                                      meanings precisely and naturally in
                                      complex situations.
  -----------------------------------------------------------------------

### 4.1 Level is not a single universal score

A learner may have different abilities across skills. For example, a
learner may demonstrate B1-level reading or grammar knowledge but
A1-level spontaneous speaking.

The system MUST support a multidimensional learner profile. It MUST NOT
force every competency to the same level merely because one overall
label is displayed.

### 4.2 Overall level display

The product MAY display an estimated overall level for simplicity, but
it MUST:

-   retain skill-specific estimates;
-   indicate that the level is an estimate;
-   preserve assessment date and evidence;
-   avoid implying that the estimate is an official certificate;
-   avoid allowing a single weak or strong task to determine the
    learner's entire level.

The exact aggregation method for an overall level is **OPEN**.

------------------------------------------------------------------------

## 5. Competency framework

The learning system MUST track at least the following competencies.

  -----------------------------------------------------------------------
  Competency              What it measures        Example evidence
  ----------------------- ----------------------- -----------------------
  Listening comprehension Understanding spoken    Responses to audio,
                          English and extracting  dialogue comprehension,
                          meaning                 following instructions

  Speaking fluency        Ability to maintain     Recorded responses,
                          speech and communicate  sustained speaking
                          without excessive       tasks
                          disruption              

  Pronunciation and       How understandable      Sound production, word
  intelligibility         speech sounds are to    stress, sentence
                          listeners               stress, rhythm and
                                                  intelligibility

  Grammar in use          Ability to construct    Spoken and written
                          understandable and      responses, sentence
                          appropriate sentences   transformations, task
                                                  performance

  Vocabulary              Range, appropriateness  Recall, contextual word
                          and independent         choice, speaking tasks
                          retrieval of words and  
                          expressions             

  Interaction             Ability to respond,     Roleplays and
                          take turns, ask         multi-turn
                          questions and maintain  conversations
                          an exchange             

  Discourse and coherence Ability to organize     Storytelling,
                          ideas and connect       explanations, opinions
                          information             and presentations
  -----------------------------------------------------------------------

### 5.1 Important evaluation distinctions

-   Pronunciation MUST focus on intelligibility and effective sound
    production, not imitation of a particular native accent.
-   Fluency MUST NOT be reduced to speaking speed. Pausing, continuity,
    hesitation patterns and communicative effectiveness matter.
-   Grammar MUST be evaluated in meaningful use as well as in controlled
    exercises.
-   Vocabulary MUST consider contextual appropriateness and independent
    retrieval, not only recognition.
-   Interaction MUST evaluate relevance, turn-taking and response
    quality, not just grammatical correctness.
-   Listening MUST be assessed separately from speaking.
-   Discourse and coherence MUST be considered for tasks that require
    extended speech.

The exact subskills, descriptor mappings, score scales and weights are
**OPEN** and require a separate assessment specification.

------------------------------------------------------------------------

## 6. Curriculum architecture

The canonical learning hierarchy is:

``` text
Learning Path
└── CEFR Level
    └── Unit
        └── Module (optional organizational grouping)
            └── Lesson
                ├── Learning Objectives
                ├── Concepts and Explanations
                ├── Vocabulary / Phrases / Grammar References
                ├── Examples and Learning Materials
                ├── Guided Activities
                ├── Speaking / Listening / Interaction Tasks
                ├── Feedback
                └── Lesson Assessment
```

### 6.1 Entity responsibilities

-   **Learning Path:** A coherent route toward a learner goal, such as
    general spoken English or professional communication.
-   **CEFR Level:** A proficiency band containing outcomes and
    competencies.
-   **Unit:** A thematic or communicative grouping of related learning
    outcomes.
-   **Module:** An optional grouping used for organization; it must not
    create a competing progression model.
-   **Lesson:** A teachable learning experience with objectives,
    instruction, practice and evidence.
-   **Activity:** A focused interaction or exercise within a lesson.
-   **Task:** A meaningful communicative activity with a real or
    simulated purpose.
-   **Assessment:** A structured method for collecting evidence of
    competency.

### 6.2 Curriculum rules

1.  Every lesson MUST belong to a defined curriculum location or an
    explicitly identified supplemental practice collection.
2.  Every lesson MUST have one or more measurable learning objectives.
3.  Objectives MUST map to one or more competencies.
4.  Lessons MUST identify their intended CEFR level and difficulty.
5.  Learning resources MUST reference canonical content records where
    applicable.
6.  A lesson MUST NOT duplicate vocabulary or grammar records merely to
    display them in another context.
7.  A lesson MUST identify prerequisite knowledge where prerequisites
    matter.
8.  Curriculum content MUST be versioned so changes do not silently
    rewrite historical learner results.
9.  Supplemental practice MUST be distinguishable from required
    curriculum lessons.
10. The curriculum MUST allow learners to revisit completed material.

### 6.3 Unit and level completion

Completion and mastery are separate states.

-   **Not started:** No meaningful activity has been completed.
-   **In progress:** The learner has started but has not met completion
    conditions.
-   **Completed:** The learner has completed the required activities or
    assessment conditions.
-   **Mastered:** Sufficient evidence indicates that the defined
    competency outcomes have been achieved.
-   **Needs review:** Later evidence indicates that previously
    demonstrated knowledge may need reinforcement.

Exact unit completion rules and numerical mastery thresholds are
**OPEN**.

------------------------------------------------------------------------

## 7. Standard lesson structure

A standard lesson SHOULD use the following sequence. Lesson designers
MAY adapt the sequence when the learning objective requires a different
format, but the lesson must still include instruction, meaningful
practice and evidence of learning.

1.  **Learning objective** --- Tell the learner what they should be able
    to do by the end.
2.  **Recall / warm-up** --- Retrieve relevant previously learned
    language.
3.  **Context and concept introduction** --- Establish the situation and
    introduce the target language.
4.  **Explanation** --- Explain the language point in clear,
    level-appropriate language.
5.  **Examples** --- Show correct usage in meaningful contexts.
6.  **Guided practice** --- Provide supported recognition or production
    activities.
7.  **Communicative practice** --- Require the learner to use the target
    language to communicate.
8.  **Feedback and correction** --- Explain meaningful errors and offer
    improved alternatives.
9.  **Transfer challenge** --- Ask the learner to apply the learning in
    a new but related context.
10. **Evaluation and next step** --- Record evidence and recommend
    review, practice or progression.

### 7.1 Lesson design requirements

Every lesson definition SHOULD include:

-   stable lesson ID and version;
-   title and short description;
-   CEFR level;
-   unit and optional module;
-   estimated duration (informational, not a mastery criterion);
-   learning objectives;
-   mapped competencies;
-   prerequisite objectives;
-   target vocabulary, phrases and grammar references;
-   instructional content;
-   examples;
-   activity sequence;
-   speaking/listening/task requirements;
-   hints and support policy;
-   feedback criteria;
-   assessment method;
-   completion conditions;
-   mastery evidence requirements;
-   content author, review status and version.

### 7.2 Explanations and learner language

The system SHOULD support explanations in a learner's preferred
explanation language where available. The language of instruction and
the language being learned must be stored separately.

The system MUST NOT assume that every learner has the same first
language. Supported explanation languages are a product and provider
decision.

------------------------------------------------------------------------

## 8. Practice progression

SpeakBuddy SHOULD gradually reduce support as learners become more
capable.

  -----------------------------------------------------------------------
  Stage                   Practice type           Support level
  ----------------------- ----------------------- -----------------------
  1                       Recognition and         High: examples, prompts
                          listening               and clear choices

  2                       Repetition and          High: model audio and
                          imitation               replay

  3                       Controlled production   High to medium:
                                                  sentence frames and
                                                  hints

  4                       Guided speaking         Medium: topic, target
                                                  language and follow-up
                                                  prompts

  5                       Situational             Low to medium: scenario
                          communication           and communicative goal

  6                       Open conversation       Low: broad topic and
                                                  natural interaction

  7                       Independent transfer    Minimal: unfamiliar or
                                                  less predictable task
  -----------------------------------------------------------------------

This is a teaching progression, not a rigid requirement that every
learner must complete every stage in a fixed number of lessons.

The system SHOULD adapt support based on learner performance. It SHOULD
NOT remove all support simply because a learner completed a fixed number
of activities.

------------------------------------------------------------------------

## 9. Speaking and conversation learning

Speaking is central to SpeakBuddy's product outcome.

### 9.1 Speaking activity types

The platform SHOULD support:

-   listen and repeat;
-   read aloud;
-   answer a question;
-   describe an object, image or situation;
-   construct a sentence;
-   retell a story or event;
-   explain a process;
-   express an opinion;
-   roleplay a real-world situation;
-   sustain a multi-turn conversation;
-   deliver a short talk or presentation;
-   participate in a discussion or debate.

Activities MUST be selected according to the learner's target competency
and level.

### 9.2 AI tutor behaviour

The AI tutor MUST:

1.  Respect the learner's current ability and session objective.
2.  Use understandable language appropriate to the learner's level.
3.  Ask one clear question or provide one manageable task at a time
    where appropriate.
4.  Allow the learner to express meaning without interrupting every
    minor error.
5.  Correct errors in a way that supports the session objective.
6.  Distinguish errors that block meaning from errors that do not.
7.  Encourage the learner to try an improved response.
8.  Avoid presenting uncertain speech-analysis results as facts.
9.  Avoid pretending that a text transcript proves pronunciation
    quality.
10. End or summarize a session with actionable next steps.

### 9.3 Conversation session lifecycle

A typical session follows this flow:

1.  Select or receive a session objective.
2.  Load the learner's relevant profile and recent learning context.
3.  Explain the scenario and interaction rules.
4.  Start the conversation.
5.  Capture the learner's response.
6.  Transcribe speech when the selected speech service supports it.
7.  Generate a context-aware tutor response.
8.  Play the response using text-to-speech where enabled.
9.  Continue the interaction until the session ends.
10. Evaluate the session using available evidence.
11. Present feedback and practice recommendations.
12. Store the session and its evidence with appropriate privacy
    controls.

Detailed real-time transport, audio buffering, provider selection and
latency requirements belong in the Speech Engine Specification.

------------------------------------------------------------------------

## 10. Feedback and correction principles

Feedback MUST be actionable, understandable and aligned with the
learning objective.

A useful feedback item can include:

-   what the learner said or attempted;
-   the corrected or improved version;
-   the error category;
-   a concise explanation;
-   why the change improves communication;
-   one or more additional examples;
-   a short retry or practice activity.

### 10.1 Feedback categories

-   Grammar
-   Vocabulary and word choice
-   Pronunciation and intelligibility
-   Fluency and delivery
-   Listening comprehension
-   Interaction and relevance
-   Discourse and coherence

### 10.2 Correction policy

-   Prioritize errors that interfere with meaning or relate directly to
    the lesson objective.
-   Avoid overwhelming beginners with a long list of minor corrections.
-   Distinguish a necessary correction from an optional stylistic
    improvement.
-   Accept valid alternative expressions.
-   Do not label a sentence incorrect merely because it differs from the
    AI's preferred wording.
-   Preserve the learner's intended meaning when suggesting a
    correction.
-   Explain uncertainty when speech recognition or evaluation confidence
    is low.

### 10.3 Pronunciation policy

Pronunciation feedback SHOULD identify the specific sound, stress or
intelligibility issue when the underlying technology supports that level
of analysis.

A speech-to-text transcript alone MUST NOT be presented as phoneme-level
pronunciation assessment. If the provider cannot reliably assess a
sound, the system should provide a qualified result or a different
practice activity.

------------------------------------------------------------------------

## 11. Assessment system

Assessment is used to estimate ability, identify gaps and verify
progress.

### 11.1 Assessment types

1.  **Diagnostic assessment:** Establishes an initial estimate and
    identifies learning priorities.
2.  **Formative assessment:** Collects evidence during lessons and
    practice.
3.  **Unit assessment:** Checks the outcomes of a unit.
4.  **Level assessment:** Evaluates a broader set of level outcomes.
5.  **Speaking assessment:** Evaluates spoken production and
    interaction.
6.  **Listening assessment:** Evaluates comprehension of spoken
    material.
7.  **Transfer assessment:** Checks whether learning can be applied in a
    new context.
8.  **Progress reassessment:** Checks whether previously identified
    competencies have improved or need review.

### 11.2 Evidence requirements

The assessment system SHOULD collect multiple forms of evidence where
relevant:

-   controlled exercise results;
-   independent language production;
-   listening responses;
-   spoken task performance;
-   multi-turn interaction;
-   unfamiliar or transfer tasks;
-   repeated observations across sessions.

A single multiple-choice quiz MUST NOT be sufficient evidence of
speaking proficiency.

### 11.3 Scoring requirements

A separate assessment specification MUST define:

-   score scales;
-   competency descriptors;
-   task rubrics;
-   weighting rules, if any;
-   minimum evidence requirements;
-   confidence calculation;
-   handling of missing or low-quality audio;
-   human review requirements, if applicable;
-   thresholds for mastery and progression.

These values are **OPEN** in this document. AI agents MUST NOT invent
production thresholds or claim that arbitrary percentages are validated
CEFR cut scores.

### 11.4 Assessment reliability

-   Store assessment version, task version and rubric version.
-   Store the date and context of evidence.
-   Preserve raw learner responses where permitted by privacy policy.
-   Store model/provider and evaluation version for AI-generated scores.
-   Support re-evaluation when scoring logic changes.
-   Do not silently overwrite historical assessment results.
-   Flag low-confidence or incomplete evidence.

------------------------------------------------------------------------

## 12. Mastery and progression rules

### 12.1 Core invariants

1.  Completing a lesson does not automatically mean the learner has
    mastered it.
2.  Completing all lessons in a level does not automatically prove level
    proficiency.
3.  A streak or activity count MUST NOT promote a learner.
4.  A single AI conversation MUST NOT autonomously change the learner's
    CEFR level.
5.  Important competency decisions MUST be based on defined rubrics and
    sufficient evidence.
6.  Learners may progress at different rates across competencies.
7.  The system MUST be able to recommend review even after a lesson or
    unit has been completed.
8.  Historical evidence and progression decisions MUST be auditable.

### 12.2 Suggested progression decision flow

``` text
Learner completes learning activities
              |
              v
Collect competency evidence
              |
              v
Check evidence quality and confidence
              |
       +------+------+
       |             |
   Insufficient    Sufficient
       |             |
       v             v
Recommend more    Evaluate against
practice/tasks    approved rubric
                     |
              +------+------+
              |             |
          Requirements   Requirements
           not met         met
              |             |
              v             v
        Targeted review   Record mastery
        and reassessment  evidence
                            |
                            v
                 Check approved progression
                       requirements
                            |
                            v
                  Update progression state
```

### 12.3 Promotion rules still requiring approval

The following are **OPEN** and MUST be finalized in a dedicated
progression and assessment policy:

-   minimum evidence per competency;
-   required number and diversity of tasks;
-   mastery thresholds;
-   confidence thresholds;
-   whether all core competencies must meet a minimum;
-   how uneven competency profiles affect overall level display;
-   reassessment and appeal behaviour;
-   whether a human review is required for particular decisions.

Until those rules are approved, implement the data model and workflow so
that thresholds are configurable. Do not hard-code invented values.

------------------------------------------------------------------------

## 13. Personalization and adaptive learning

Personalization uses the learner's goals, preferences and demonstrated
performance.

### 13.1 Inputs

The adaptive system MAY consider:

-   estimated proficiency by competency;
-   diagnostic results;
-   recent task performance;
-   recurring error patterns;
-   vocabulary recall and review history;
-   lesson and activity completion;
-   learner goals;
-   available study time;
-   preferred explanation language;
-   learner-selected topics and interests;
-   confidence and quality of assessment evidence.

### 13.2 Outputs

The system MAY recommend:

-   the next lesson;
-   a prerequisite lesson;
-   targeted speaking practice;
-   a listening activity;
-   vocabulary or phrase review;
-   grammar reinforcement;
-   pronunciation practice;
-   a transfer task;
-   a reassessment.

### 13.3 Adaptation rules

-   Recommendations MUST have an explainable reason, such as a relevant
    competency gap or due revision.
-   A recommendation MUST NOT be based only on engagement maximization.
-   Low-confidence evidence SHOULD lead to more evidence collection, not
    an unjustifiably precise diagnosis.
-   The learner SHOULD retain a clear view of the learning path and be
    able to revisit material.
-   Adaptation MUST not silently change the approved curriculum or
    assessment rubric.
-   AI may recommend or explain; deterministic, versioned application
    logic controls official progression state.

The exact recommendation algorithm is **OPEN**.

------------------------------------------------------------------------

## 14. Revision and retention

The system SHOULD maintain review items for language that learners need
to retain.

Reviewable items may include:

-   vocabulary words and senses;
-   phrases and collocations;
-   grammar patterns;
-   pronunciation contrasts;
-   previously corrected errors;
-   listening patterns;
-   communicative tasks.

A review item SHOULD track:

-   learner ID;
-   canonical content reference;
-   competency or skill;
-   last review date;
-   review outcome;
-   independent recall versus assisted response;
-   next review recommendation;
-   schedule algorithm version.

The system MUST distinguish recognition from productive recall.
Recognizing a word in a multiple-choice question is not equivalent to
independently using it in speech.

------------------------------------------------------------------------

## 15. Specialized communication pathways

Specialized practice extends the core learning system; it does not
replace it.

Potential pathways include:

-   everyday communication;
-   education and academic communication;
-   interview preparation;
-   workplace and business English;
-   group discussion;
-   debate;
-   public speaking;
-   storytelling;
-   travel and service encounters.

Each pathway MUST define:

1.  Target audience and purpose.
2.  Prerequisite competencies or recommended CEFR range.
3.  Learning objectives.
4.  Scenario and task library.
5.  Required language functions.
6.  Evaluation rubric.
7.  Feedback and retry behaviour.
8.  How evidence maps back to the shared competency framework.

A learner's progress in a specialized pathway SHOULD contribute evidence
to the shared learner profile when the task and rubric support that
mapping.

------------------------------------------------------------------------

## 16. Learner profile and progress model

The learner model MUST separate the following concepts:

  -----------------------------------------------------------------------
  Concept                             Meaning
  ----------------------------------- -----------------------------------
  Activity                            Something the learner attempted or
                                      completed

  Completion                          A defined learning item has met its
                                      completion conditions

  Competency evidence                 An observation or result relevant
                                      to a learning competency

  Mastery                             Approved evidence indicates the
                                      defined outcome has been achieved

  Estimated proficiency               A level estimate based on evidence
                                      and a documented method

  Progression decision                A versioned decision to move,
                                      remain or return for review

  Certification                       A separately governed formal
                                      credential, if ever offered
  -----------------------------------------------------------------------

The learner profile SHOULD include:

-   learning goals;
-   preferences;
-   estimated proficiency by competency;
-   overall estimated level, if displayed;
-   strengths and learning needs;
-   current learning path;
-   current unit and lesson;
-   recent evidence;
-   review queue;
-   progression history;
-   assessment history.

The system MUST preserve the source and date of important learner
evidence.

------------------------------------------------------------------------

## 17. Content quality and governance

Educational content is part of the product's learning logic and requires
governance.

### 17.1 Content requirements

Each reusable content record SHOULD have:

-   stable ID;
-   content type;
-   CEFR mapping and rationale;
-   competency mapping;
-   source or author;
-   license/provenance information;
-   version;
-   review status;
-   created and updated timestamps;
-   examples and supporting resources where applicable.

### 17.2 Content states

A content workflow SHOULD support:

-   Draft
-   In review
-   Approved
-   Published
-   Deprecated

Only approved and published content SHOULD appear in the production
learner curriculum, unless an explicitly approved experiment is in
place.

### 17.3 AI-generated content

AI-generated lessons, examples, dialogues and exercises MUST be
validated against a schema and reviewed according to the content
governance policy.

AI-generated material MUST NOT be assumed to be pedagogically correct,
CEFR-appropriate, factually accurate or legally reusable merely because
it is fluent.

------------------------------------------------------------------------

## 18. Data and engineering boundaries

The learning system should be implemented as domain logic, not scattered
across UI components or prompt strings.

Recommended logical domains:

-   Learner Profile
-   Curriculum
-   Content Library
-   Lesson Delivery
-   Practice and Activities
-   Speaking Sessions
-   Assessment
-   Competency Evidence
-   Mastery and Progression
-   Adaptive Learning
-   Review Scheduling
-   Content Governance

### 18.1 Separation of responsibilities

-   **Frontend:** Presents learning content, captures learner actions
    and displays results.
-   **Backend domain services:** Enforce curriculum, lesson, assessment
    and progression rules.
-   **AI orchestration:** Supplies contextual assistance and structured
    evaluations.
-   **Speech services:** Provide audio capture, transcription, synthesis
    or supported speech analysis.
-   **Database:** Persists versioned content, learner activity, evidence
    and decisions.

The LLM MUST NOT be the sole source of truth for learner level, mastery
state, lesson completion or progression.

### 18.2 Recommended core records

The eventual database/API design should support entities equivalent to:

-   `cefr_levels`
-   `competencies`
-   `competency_descriptors`
-   `learning_paths`
-   `units`
-   `modules` (optional)
-   `lessons`
-   `learning_objectives`
-   `lesson_activities`
-   `content_items`
-   `vocabulary_entries`
-   `word_senses`
-   `phrases`
-   `grammar_topics`
-   `pronunciation_items`
-   `audio_assets`
-   `conversation_scenarios`
-   `assessments`
-   `assessment_tasks`
-   `assessment_rubrics`
-   `learner_profiles`
-   `learner_competencies`
-   `lesson_progress`
-   `activity_attempts`
-   `speaking_sessions`
-   `conversation_turns`
-   `competency_evidence`
-   `mastery_records`
-   `progression_decisions`
-   `review_items`
-   `review_attempts`
-   `content_versions`
-   `content_approvals`

These are logical entities, not a finalized physical schema. Normalize
and adapt them during database design while preserving the domain
distinctions and invariants.

------------------------------------------------------------------------

## 19. Privacy and learner trust

Speaking and learning data can be sensitive.

The implementation MUST follow the approved privacy and security policy.
At minimum:

-   request microphone permission transparently;
-   explain when audio is being recorded or processed;
-   collect only data required for the learning purpose;
-   define retention and deletion behaviour before launch;
-   secure audio, transcripts and learner profiles;
-   avoid exposing one learner's data to another;
-   record appropriate consent and processing information;
-   disclose relevant third-party AI/speech processing;
-   provide a safe fallback when permission is denied;
-   avoid making unsupported claims about evaluation accuracy.

Specific retention periods, legal requirements and provider
data-processing terms are **OPEN** and must be approved before
production.

------------------------------------------------------------------------

## 20. Analytics and success measurement

The product SHOULD measure learning outcomes separately from engagement.

### 20.1 Learning outcome metrics

Potential measures:

-   change in competency assessment results;
-   improvement in speaking-task rubric scores;
-   improvement in listening comprehension;
-   improved independent vocabulary retrieval;
-   reduction in recurring target errors;
-   performance on transfer tasks;
-   retention of previously learned material;
-   learner ability to complete increasingly complex communication
    tasks.

### 20.2 Engagement and operational metrics

Track separately:

-   active learning days;
-   lessons started and completed;
-   practice sessions;
-   speaking minutes;
-   lesson abandonment;
-   assessment participation;
-   AI response latency;
-   speech-processing failures;
-   AI cost per learner;
-   provider error rates.

Engagement metrics MUST NOT be represented as proficiency gains.

------------------------------------------------------------------------

## 21. Product decisions still open

This specification establishes the learning concept and required system
behaviour. The following details need explicit approval before the
relevant production rules are finalized.

  ------------------------------------------------------------------------
  Decision                Status                  Required follow-up
  ----------------------- ----------------------- ------------------------
  Exact unit and lesson   OPEN                    Curriculum design
  counts per CEFR level                           

  Detailed can-do         OPEN                    Descriptor mapping
  descriptors per level                           
  and competency                                  

  Exact grammar and       OPEN                    Content specification
  vocabulary scope per                            
  level                                           

  Initial content         OPEN                    Content plan
  quantities and                                  
  selection criteria                              

  Lesson duration targets OPEN                    UX and curriculum
                                                  validation

  Diagnostic task set and OPEN                    Assessment specification
  item count                                      

  Assessment rubrics and  OPEN                    Assessment specification
  score scales                                    

  Mastery and             OPEN                    Progression policy
  level-promotion                                 
  thresholds                                      

  Evidence quantity and   OPEN                    Assessment/progression
  confidence rules                                policy

  Overall CEFR            OPEN                    Proficiency model
  aggregation method                              

  Spaced-repetition       OPEN                    Adaptive learning
  scheduling algorithm                            specification

  Adaptive recommendation OPEN                    Adaptive learning
  algorithm                                       specification

  Supported explanation   OPEN                    Product/provider
  languages                                       decision

  Accent and audio        OPEN                    Speech/content
  variety strategy                                specification

  Speech and              OPEN                    Provider evaluation
  pronunciation                                   
  assessment capability                           

  AI tutor prompt and     OPEN                    AI specification
  behaviour library                               

  Specialized pathway     OPEN                    MVP scope
  launch scope                                    

  Content licensing and   OPEN                    Content governance
  review workflow                                 

  Audio and transcript    OPEN                    Privacy specification
  retention policy                                
  ------------------------------------------------------------------------

No AI coding agent should silently resolve these decisions by choosing
arbitrary values.

------------------------------------------------------------------------

## 22. Acceptance criteria for the learning system

The learning system implementation is acceptable only when the following
can be demonstrated.

### Curriculum

-   [ ] The application represents the seven proficiency bands from
    Pre-A1 through C2.
-   [ ] Curriculum entities follow the defined learning hierarchy.
-   [ ] Lessons have objectives and competency mappings.
-   [ ] Reusable content is referenced rather than unnecessarily
    duplicated.
-   [ ] Curriculum and content versions can be identified.

### Learning experience

-   [ ] Lessons support instruction, examples, guided practice and
    meaningful application.
-   [ ] The system supports listening and speaking activities.
-   [ ] Learners can revisit lessons and practise previously learned
    material.
-   [ ] Support can be adjusted as learner ability develops.
-   [ ] Feedback is tied to the activity and its learning objective.

### Assessment and progression

-   [ ] Diagnostic, formative and summative assessment concepts are
    distinct.
-   [ ] Skill-specific competency evidence can be stored.
-   [ ] Completion and mastery are represented separately.
-   [ ] A single quiz, streak or AI conversation cannot autonomously
    promote a learner.
-   [ ] Progression decisions are traceable to evidence and a policy
    version.
-   [ ] Low-confidence or incomplete evidence is handled explicitly.

### Personalization

-   [ ] Recommendations can use competency gaps and learning goals.
-   [ ] Recommendations can explain their rationale.
-   [ ] Uneven skill profiles are supported.
-   [ ] Revision recommendations can be generated from review history.
-   [ ] The learner can understand and revisit their learning path.

### Governance and reliability

-   [ ] AI output is validated before it changes structured learning
    records.
-   [ ] Content has provenance and review status.
-   [ ] Assessment and curriculum versions are retained.
-   [ ] Privacy controls cover audio and transcripts.
-   [ ] Learning outcome metrics are distinct from engagement metrics.

------------------------------------------------------------------------

## 23. Instructions to AI coding agents

When working on SpeakBuddy, follow these instructions:

1.  Treat this document as the baseline learning-system specification.
2.  Inspect the existing repository and current architecture before
    changing code.
3.  Do not assume a feature, table, API or service exists until verified
    in the repository.
4.  Do not replace existing working architecture merely to match example
    entity names in this document.
5.  Map existing implementation to the domain model and report gaps
    before making broad changes.
6.  Preserve the separation between activity completion, competency
    evidence, mastery, estimated proficiency and progression.
7.  Keep CEFR and competency mappings explicit and versioned.
8.  Keep assessment and progression policies configurable.
9.  Do not invent unapproved thresholds, weights, content counts or CEFR
    claims.
10. Validate AI-generated structured outputs with schemas and domain
    rules.
11. Do not let an LLM directly write authoritative learner proficiency
    or progression state without backend validation.
12. Write tests for domain invariants, especially mastery and
    progression.
13. Add migrations and backward-compatible API changes when required; do
    not silently break existing data.
14. Document any implementation decision that affects learner outcomes.
15. If a requested feature conflicts with this specification, identify
    the conflict and propose a resolution before implementation.
16. If a required product decision is OPEN, implement only the parts
    that can safely remain configurable or independent; otherwise ask
    for approval.
17. Update this document or a linked decision record when an approved
    learning-policy change is made.

### Required agent workflow

For a learning-system task, the agent SHOULD report:

1.  **Relevant specification sections**
2.  **Current repository implementation**
3.  **Gap analysis**
4.  **Proposed implementation**
5.  **Files and data models affected**
6.  **Migration and compatibility impact**
7.  **Tests and acceptance criteria**
8.  **Open decisions or assumptions**

Do not claim that the learning system is complete merely because the UI
or API has been implemented. Completion requires the relevant acceptance
criteria and learning-domain tests.

------------------------------------------------------------------------

## 24. Related specifications to create next

This document is the learning-system baseline. It should be complemented
by separate, more detailed specifications:

1.  `CEFR-CURRICULUM-MATRIX.md` --- level-by-level units, objectives and
    descriptors.
2.  `ASSESSMENT-AND-SCORING-SPEC.md` --- task design, rubrics, score
    scales and evidence confidence.
3.  `MASTERY-AND-PROGRESSION-POLICY.md` --- mastery thresholds, evidence
    requirements and level movement.
4.  `EDUCATIONAL-CONTENT-SPEC.md` --- vocabulary, grammar, phrases,
    pronunciation, listening and scenario schemas.
5.  `AI-TUTOR-BEHAVIOUR-SPEC.md` --- tutor rules, prompting, feedback
    and structured output contracts.
6.  `ADAPTIVE-LEARNING-SPEC.md` --- recommendation logic and
    spaced-repetition policy.
7.  `SPEECH-ENGINE-SPEC.md` --- recording, streaming, transcription, TTS
    and pronunciation assessment.
8.  `LEARNING-UX-FLOWS.md` --- learner-facing flows and interaction
    states.

These documents should refine this baseline, not contradict it. Changes
to core learning principles require an explicit product decision.

------------------------------------------------------------------------

**End of document**

**Specification status:** Concept established. Detailed curriculum,
assessment thresholds, progression policy, algorithms and provider
choices remain subject to separate approval.
