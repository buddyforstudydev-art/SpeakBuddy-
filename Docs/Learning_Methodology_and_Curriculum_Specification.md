# SpeakBuddy --- Learning Methodology & CEFR Curriculum Specification

**Document ID:** SB-LC-001\
**Version:** 1.0\
**Status:** Proposed baseline for product-owner approval\
**Parent document:** Speak Buddy --- Product & Engineering Documentation
Pack, Draft v0.1 (24 November 2026)\
**Related document:** SpeakBuddy --- Learning System Specification v1.0\
**Audience:** Product owner, curriculum designers, teachers, AI coding
agents, mobile engineers, QA\
**Scope:** Full curriculum framework (Pre-A1--C2); Android-first offline
MVP priorities

------------------------------------------------------------------------

## 1. Purpose

This document turns the learning-methodology and curriculum decisions
into an actionable product specification.

It defines:

-   the teaching methodology;
-   the CEFR-aligned level structure;
-   unit, module and lesson counts;
-   level outcomes and competency expectations;
-   grammar, vocabulary and phrase scope;
-   the standard lesson structure and duration;
-   revision and spaced-repetition rules;
-   the progression from guided to independent speaking;
-   how the system handles uneven skill profiles.

It is subordinate to the existing Product & Engineering Documentation
Pack. It must not change that pack's product or architecture decisions
implicitly.

### 1.1 Relationship to the existing product document

The parent document establishes the following MVP constraints and
priorities:

-   Android-first product for Indian learners.
-   Primary MVP audience: false beginners who have studied English but
    struggle to speak.
-   Secondary MVP audience: regional-medium starters, with Hindi first
    as the initial help language.
-   A 3-minute spoken placement test.
-   A personalized 4-week plan.
-   Six lesson activity types: repeat, read aloud, sentence completion,
    quick-fire Q&A, listen-and-pick and guided dialogue.
-   AI Talk, word-level pronunciation feedback, a 3,000-word vocabulary
    system, adaptive replanning and offline packs.
-   On-device AI inference and local SQLite storage; audio does not
    leave the device in the MVP.

This curriculum specification defines the complete long-term proficiency
framework from Pre-A1 to C2. It does **not** mean that all seven levels,
every content item or every advanced practice mode must ship in the
first MVP.

### 1.2 Normative terms

-   **MUST:** Required behaviour.
-   **SHOULD:** Strong recommendation; a deviation needs a documented
    reason.
-   **MAY:** Optional capability.
-   **PROPOSED:** A concrete decision recommended for approval.
-   **OPEN:** Not yet approved; do not silently invent a production
    rule.

Numbers in this document are SpeakBuddy planning decisions, not official
CEFR requirements.

------------------------------------------------------------------------

## 2. Learning product objective

SpeakBuddy teaches learners to understand and communicate in spoken
English with increasing confidence, accuracy, fluency and independence.

The learning system MUST:

1.  identify what a learner can currently do;
2.  identify skill-specific strengths and gaps;
3.  teach language in meaningful contexts;
4.  give learners frequent, level-appropriate opportunities to listen
    and speak;
5.  provide actionable feedback;
6.  revisit language before it is forgotten;
7.  adapt practice to demonstrated needs;
8.  verify progress through performance evidence;
9.  gradually reduce prompts and assistance;
10. assess whether learning transfers to new communication situations.

The primary success outcome is improved communicative ability. Streaks,
time spent, lessons completed and vocabulary items viewed are engagement
measures, not proof of proficiency.

------------------------------------------------------------------------

## 3. Teaching methodology

SpeakBuddy uses a combined methodology. Each approach has a distinct
role.

### 3.1 CEFR --- proficiency framework

Use the Common European Framework of Reference for Languages as the
organizing proficiency framework:

-   Pre-A1
-   A1
-   A2
-   B1
-   B2
-   C1
-   C2

CEFR is not itself a lesson method. Curriculum objectives and
assessments must be mapped to appropriate CEFR-aligned descriptors.
SpeakBuddy must describe its internal result as an **estimated
proficiency level**, not an official CEFR certificate.

### 3.2 Communicative Language Teaching (CLT)

Teach language as a means of communicating meaning.

Required product implications:

-   place words and grammar in context;
-   teach language functions such as introducing, requesting,
    describing, explaining and disagreeing;
-   include meaning-focused listening and speaking;
-   value successful communication as well as accuracy;
-   do not make grammar drills the entire learning experience.

### 3.3 Task-Based Language Learning (TBLL)

Learners use English to complete realistic tasks.

Examples include introducing themselves, asking for directions,
explaining a problem, describing an experience, making a recommendation
and participating in a discussion.

Every task must define its context, communicative goal, learner action
and evaluation criteria.

### 3.4 Comprehensible input

Expose learners to understandable English that is slightly challenging
but achievable with context and support.

Use level-appropriate audio, examples, dialogues, repetition, visual
context and optional help-language explanations. Avoid unexplained
advanced language in beginner lessons.

### 3.5 Active recall and spaced repetition

Learners must retrieve language from memory rather than only reread it.

Review vocabulary, phrases, grammar patterns and recurring speaking
errors through recognition, recall, sentence construction, listening and
speaking activities.

### 3.6 Mastery-based learning

Lesson completion and demonstrated mastery are separate states.
Progression must be based on evidence from relevant tasks, not only
course completion or time spent.

------------------------------------------------------------------------

## 4. Curriculum architecture

### 4.1 Recommended hierarchy

``` text
SpeakBuddy Learning Path
└── CEFR Level
    ├── Module 1
    │   ├── Unit 1
    │   │   ├── Lesson 1
    │   │   ├── Lesson 2
    │   │   ├── Lesson 3
    │   │   └── Lesson 4
    │   ├── Unit 2
    │   └── Unit 3
    └── Module 2
        ├── Unit 4
        ├── Unit 5
        └── Unit 6
```

### 4.2 Proposed curriculum size

**PROPOSED BASELINE:**

  Structure     Per CEFR level   Full Pre-A1--C2 curriculum
  ----------- ---------------- ----------------------------
  Modules                    2                           14
  Units                      6                           42
  Lessons                   24                          168

Each module contains three units. Each unit contains four core lessons.

This creates a predictable curriculum structure while allowing lesson
activities and supplemental practice to vary.

These counts are a planning framework. They are not a claim that every
learner needs exactly 168 lessons or that all learners will take the
same time to complete a level.

### 4.3 Unit design

Each unit SHOULD contain four lesson purposes:

1.  **Understand:** Introduce the communicative situation and target
    language.
2.  **Build:** Practise vocabulary, phrases and grammar in controlled
    contexts.
3.  **Speak:** Use the target language in guided speaking and
    interaction.
4.  **Apply:** Complete a communicative task and demonstrate transfer.

A unit may include additional review or assessment activities. These do
not need to be counted as separate core lessons.

### 4.4 Proposed unit themes by level

  ----------------------------------------------------------------------------------------------------------
  Level      Unit 1          Unit 2          Unit 3          Unit 4            Unit 5        Unit 6
  ---------- --------------- --------------- --------------- ----------------- ------------- ---------------
  Pre-A1     Sounds and      My name and     Numbers and     People and family Everyday      Basic needs and
             greetings       identity        time                              objects       requests

  A1         Introductions   Daily routines  Home and family Food and shopping Places and    Likes, needs
                                                                               directions    and plans

  A2         Past            Future plans    Travel and      Health and daily  Comparisons   Social
             experiences                     services        problems          and           conversations
                                                                               preferences   

  B1         Experiences and Opinions and    Education and   Problems and      Plans and     Discussions and
             stories         reasons         work            solutions         decisions     explanations

  B2         Detailed        Professional    Presentations   Negotiation and   News and      Debate and
             viewpoints      communication                   problem-solving   abstract      extended
                                                                               topics        discussion

  C1         Nuanced         Academic        Professional    Complex social    Critical      Persuasive
             argument        communication   influence       situations        evaluation    presentations

  C2         Precision and   Rhetorical      Idiomatic       Complex debate    Stylistic     High-level
             nuance          flexibility     communication                     control       synthesis
  ----------------------------------------------------------------------------------------------------------

Unit titles are thematic containers. Curriculum designers must define
measurable objectives and avoid treating a theme title as a complete
syllabus.

------------------------------------------------------------------------

## 5. CEFR outcomes and competency expectations

SpeakBuddy tracks seven competencies:

1.  Listening comprehension
2.  Speaking fluency
3.  Pronunciation and intelligibility
4.  Grammar in use
5.  Vocabulary
6.  Interaction
7.  Discourse and coherence

The following table defines the expected direction of development. It is
a product-level summary; the detailed curriculum must map each objective
to suitable CEFR descriptors.

  ---------------------------------------------------------------------------------
  Level          Listening      Speaking and     Grammar and     Pronunciation and
                                interaction      vocabulary      discourse
  -------------- -------------- ---------------- --------------- ------------------
  Pre-A1         Recognize      Use greetings,   Use a small set Produce
                 familiar       names, basic     of common       understandable
                 words, names   needs and        words, basic    familiar words and
                 and very       rehearsed        nouns, pronouns short phrases with
                 simple         phrases; answer  and memorized   modelling; connect
                 instructions   simple personal  sentence        a few words
                 when spoken    questions with   patterns.       meaningfully.
                 slowly with    substantial                      
                 support.       support.                         

  A1             Understand     Introduce        Use common      Produce simple
                 familiar       oneself, answer  everyday        sentences with
                 everyday       simple questions vocabulary and  understandable key
                 expressions    and exchange     basic           words; connect
                 and short,     basic            present-tense   short statements
                 clearly spoken information with sentence        with basic linking
                 questions.     support.         patterns,       words.
                                                 questions and   
                                                 negatives.      

  A2             Understand     Handle routine   Use everyday    Maintain short
                 common phrases exchanges,       vocabulary,     connected speech;
                 and the main   describe         common          use basic
                 point of       familiar people  collocations    sequencing and
                 short, clear   and places,      and basic past, intelligible word
                 everyday       explain simple   future, modal   stress in familiar
                 messages.      needs and        and comparison  language.
                                recount basic    forms.          
                                experiences.                     

  B1             Understand the Manage common    Use a broader   Produce connected
                 main points of situations,      vocabulary      speech with a
                 clear standard narrate          range and       clear sequence;
                 speech on      experiences,     common complex  use linking
                 familiar work, explain plans    structures,     expressions and
                 study and      and give reasons including       generally
                 leisure        for opinions.    present perfect intelligible
                 topics.                         and             pronunciation.
                                                 conditionals in 
                                                 familiar        
                                                 contexts.       

  B2             Understand     Interact with    Use a broad     Organize extended
                 extended       reasonable       vocabulary      speech coherently,
                 speech and     fluency, explain range,          emphasize key
                 discussions on positions,       collocations    points and use
                 concrete and   compare options  and varied      stress and
                 many abstract  and sustain      complex         intonation to
                 topics,        discussions.     structures with support meaning.
                 including                       generally good  
                 viewpoints and                  control.        
                 arguments.                                      

  C1             Understand     Communicate      Use a wide      Produce
                 extended,      fluently and     lexical range   well-structured,
                 complex speech flexibly for     and complex     cohesive speech;
                 and recognize  social, academic structures      use emphasis,
                 implicit       and professional flexibly, with  rhythm and
                 meaning,       purposes; adapt  high            intonation
                 stance and     register and     grammatical     effectively.
                 attitude when  develop complex  control.        
                 context is     arguments.                       
                 suitable.                                       

  C2             Understand     Express fine     Use idiomatic,  Produce coherent,
                 virtually all  shades of        nuanced and     nuanced and
                 kinds of       meaning          highly flexible stylistically
                 spoken         precisely,       vocabulary and  appropriate speech
                 language       participate      grammar with    with effective
                 encountered,   effortlessly and precision.      control of
                 including      reformulate                      discourse and
                 subtle         complex ideas                    prosody.
                 distinctions   appropriately.                   
                 when audio                                      
                 quality and                                     
                 context                                         
                 permit.                                         
  ---------------------------------------------------------------------------------

### 5.1 Skill profiles must remain separate

A learner can have different estimated levels in different competencies.
For example:

``` text
Grammar:       B1
Vocabulary:    A2
Listening:     B1
Pronunciation: A2
Fluency:       A1
Interaction:   A1
Discourse:     A2
```

The system MUST preserve this profile. It MUST NOT force every skill to
the same level because the learner has one displayed overall level.

The overall level, if displayed, is a separate estimate derived from a
documented aggregation policy. That aggregation policy requires approval
in the assessment specification.

------------------------------------------------------------------------

## 6. Level-wise grammar syllabus

Grammar is taught as a tool for communicating meaning. The list below
defines the planned scope, not an instruction to teach every topic as an
isolated lecture.

  -----------------------------------------------------------------------
  Level                               Grammar scope
  ----------------------------------- -----------------------------------
  Pre-A1                              Subject pronouns; be verbs
                                      (am/is/are) in basic statements;
                                      singular/plural nouns; basic
                                      articles; this/that; simple
                                      imperatives; basic possessives

  A1                                  Present simple; basic questions and
                                      negatives; have/has; there is/there
                                      are; basic prepositions of place
                                      and time; can/can't;
                                      demonstratives; possessive
                                      adjectives; basic conjunctions

  A2                                  Past simple; common irregular
                                      verbs; present continuous; future
                                      with going to and basic will;
                                      countable/uncountable nouns;
                                      some/any/much/many;
                                      comparatives/superlatives;
                                      should/must/have to; adverbs of
                                      frequency; basic present perfect
                                      exposure

  B1                                  Present perfect and contrast with
                                      past simple; past continuous;
                                      future forms; first and second
                                      conditionals; passive voice basics;
                                      reported speech basics; relative
                                      clauses; gerunds and infinitives;
                                      modals of possibility and
                                      obligation; linking clauses

  B2                                  Third and mixed conditionals;
                                      advanced passive forms; reported
                                      speech and reporting verbs;
                                      defining and non-defining relative
                                      clauses; modal perfect forms;
                                      participle clauses; complex
                                      conjunctions; emphasis and
                                      inversion in common patterns; tense
                                      and aspect refinement

  C1                                  Advanced clause structures; cleft
                                      sentences; inversion for emphasis;
                                      advanced participle and reduced
                                      clauses; nuanced modality; hedging;
                                      complex noun phrases;
                                      register-sensitive structures;
                                      tense/aspect nuance

  C2                                  Fine grammatical and stylistic
                                      distinctions; subtle modality and
                                      stance; rhetorical and information
                                      structure; idiomatic syntax;
                                      register and genre choices; precise
                                      control of complex structures
  -----------------------------------------------------------------------

### 6.1 Grammar lesson requirements

Each grammar topic SHOULD include:

-   purpose and communicative function;
-   level and prerequisites;
-   form or pattern;
-   meaning and usage;
-   positive, negative and question examples where relevant;
-   contextual dialogue examples;
-   common learner errors;
-   guided exercises;
-   a speaking task;
-   an assessment rubric or answer key.

A grammar topic is not mastered merely because the learner can select
the correct multiple-choice answer. The learner should also use the
target structure in an appropriate communicative task.

------------------------------------------------------------------------

## 7. Vocabulary requirements

### 7.1 Relationship to the 3,000-word MVP requirement

The parent product document requires a 3,000-word vocabulary system.
This specification retains that requirement.

**PROPOSED ALLOCATION of the initial 3,000 core entries:**

  Level         Core vocabulary entries
  ----------- -------------------------
  Pre-A1                            200
  A1                                400
  A2                                600
  B1                                800
  B2                              1,000
  **Total**                   **3,000**

This is an initial content-planning allocation, not an official CEFR
word-count standard. Final selection must be based on frequency,
usefulness, learner needs, level appropriateness and reviewed source
evidence.

C1 and C2 should use additional advanced vocabulary, idioms,
collocations, register-sensitive expressions and domain-specific
language. They should not be artificially limited to the initial
3,000-word core.

### 7.2 Vocabulary selection principles

Prioritize:

1.  high-frequency words;
2.  words useful in everyday communication;
3.  words required by the level's communicative tasks;
4.  words useful to Indian learners in education, work and daily life;
5.  words that combine productively into common phrases and
    collocations.

Do not select words only to reach a numerical quota.

### 7.3 Vocabulary record requirements

A reusable vocabulary entry SHOULD support:

-   stable word ID and lemma;
-   part of speech;
-   one or more separate word senses;
-   CEFR level for each sense where appropriate;
-   clear learner-friendly definition;
-   original example sentence;
-   pronunciation/IPA where available;
-   audio reference;
-   inflected forms;
-   common collocations;
-   related phrases;
-   common learner errors;
-   topic/category;
-   frequency or selection rationale;
-   source and licensing/provenance;
-   review and publication status.

**Important:** Store different meanings as separate word senses. A word
such as "run" must not be represented as though it has only one meaning.

### 7.4 Productive and receptive knowledge

Track the distinction between:

-   **Recognition:** learner understands a word when hearing or seeing
    it.
-   **Recall:** learner retrieves the word without being shown the
    answer.
-   **Productive use:** learner uses the word appropriately in a
    sentence or conversation.

A learner who recognizes a word has not necessarily mastered it for
speaking.

------------------------------------------------------------------------

## 8. Phrases and expressions

Phrases are essential because spoken communication relies on chunks of
language, not only individual words.

**PROPOSED initial content target: 1,200 reusable phrase and expression
records.**

  Level         Initial phrase records
  ----------- ------------------------
  Pre-A1                            80
  A1                               140
  A2                               180
  B1                               220
  B2                               240
  C1                               180
  C2                               160
  **Total**                  **1,200**

These are content-library planning targets, not official proficiency
requirements. A phrase may be reused in several lessons and scenarios
without duplicating the canonical record.

### 8.1 Phrase categories

-   Greetings and introductions
-   Requests and polite responses
-   Clarification and repetition
-   Agreement and disagreement
-   Opinions and reasons
-   Preferences and choices
-   Conversation openings and endings
-   Turn-taking and interruption
-   Storytelling and sequencing
-   Describing and comparing
-   Explaining problems
-   Suggestions and recommendations
-   Interview and workplace language
-   Presentation and discussion language
-   Idioms and register-sensitive expressions

### 8.2 Phrase record requirements

Each phrase SHOULD have:

-   stable ID;
-   phrase text;
-   meaning and communicative function;
-   CEFR mapping;
-   context/register;
-   example dialogue;
-   audio reference where available;
-   related vocabulary;
-   common misuse notes;
-   practice activities;
-   source/provenance and review status.

------------------------------------------------------------------------

## 9. Standard lesson structure

### 9.1 Standard lesson duration

**PROPOSED BASELINE: 10--15 minutes per core lesson.**

This is a planning target, not a time limit or a condition for mastery.
Some speaking tasks or advanced lessons may take longer. Learners must
be able to pause and resume.

The MVP's personalized four-week plan should assign a manageable daily
workload based on the learner's available study time. Do not assume that
every learner must complete one full lesson every day.

### 9.2 Lesson sequence

A standard lesson SHOULD follow this sequence:

1.  **Objective:** Explain what the learner will be able to do.
2.  **Warm-up and recall:** Retrieve relevant previously learned
    language.
3.  **Context:** Introduce a situation or communicative need.
4.  **Teach:** Explain the target vocabulary, phrase or grammar in
    level-appropriate language.
5.  **Model:** Provide clear examples and audio where relevant.
6.  **Guided practice:** Practise with prompts, choices, repetition or
    sentence frames.
7.  **Speaking/listening application:** Use the target language in a
    meaningful task.
8.  **Feedback:** Show useful corrections and explanations.
9.  **Transfer challenge:** Apply the learning in a new but related
    context.
10. **Result and next step:** Save evidence and recommend review, more
    practice or the next lesson.

### 9.3 Mapping to the six MVP activities

The six activity types in the parent product document remain the MVP
activity foundation.

  -----------------------------------------------------------------------
  Existing MVP activity               Main learning use
  ----------------------------------- -----------------------------------
  Repeat                              Sound, rhythm and phrase
                                      production; supported speaking

  Read aloud                          Pronunciation practice and spoken
                                      production from visible text

  Sentence completion                 Grammar and vocabulary retrieval in
                                      context

  Quick-fire Q&A                      Rapid comprehension and short
                                      spoken responses

  Listen-and-pick                     Listening comprehension and
                                      recognition

  Guided dialogue                     Contextual speaking and interaction
  -----------------------------------------------------------------------

A lesson uses a relevant subset of these activities. Do not force every
lesson to contain all six if doing so does not support its objective.

### 9.4 Lesson completion

A lesson is **completed** when the learner has fulfilled its configured
required activities and completion conditions.

A lesson is **mastered** only when the required competency evidence
meets the approved mastery policy.

Completion and mastery MUST be stored separately.

------------------------------------------------------------------------

## 10. Guided-to-independent speaking progression

SpeakBuddy should reduce support gradually as the learner demonstrates
ability.

  -----------------------------------------------------------------------
  Stage                   Practice                Learner support
  ----------------------- ----------------------- -----------------------
  1\. Recognition         Listen and identify a   High: clear choices,
                          word, phrase or meaning model audio and context

  2\. Imitation           Repeat a word, phrase   High: model audio,
                          or sentence             replay and visual text

  3\. Controlled          Complete or produce a   High: sentence frames,
  production              target sentence         word bank and hints

  4\. Guided response     Answer a question using Medium: topic, prompt
                          target language         and optional hints

  5\. Guided dialogue     Participate in a        Medium: scenario, role
                          structured conversation and follow-up prompts

  6\. Situational         Complete a realistic    Low to medium: context
  speaking                roleplay                and communicative goal

  7\. Open conversation   Discuss a familiar      Low: topic or broad
                          topic with an AI tutor  opening prompt

  8\. Independent         Handle a new or less    Minimal: task objective
  transfer                predictable task        only
  -----------------------------------------------------------------------

### 10.1 Adaptation rules

-   Increase task complexity when evidence shows that the learner can
    complete the current stage reliably.
-   Keep or restore support when the learner repeatedly struggles.
-   Do not interpret silence, a short answer or a recognition score
    alone as proof of speaking ability.
-   Encourage retries and self-correction.
-   Do not interrupt every minor mistake during a fluency-focused task.
-   In accuracy-focused tasks, give more direct correction.
-   Assess the learner on a new example as well as a rehearsed example.

This sequence is a progression framework, not a fixed number of lessons
that every learner must complete.

------------------------------------------------------------------------

## 11. Revision and spaced repetition

### 11.1 Items eligible for review

-   vocabulary words and individual senses;
-   phrases and collocations;
-   grammar patterns;
-   pronunciation contrasts;
-   recurring learner errors;
-   listening patterns;
-   previously learned communicative tasks.

### 11.2 Proposed initial scheduling algorithm

Use a deterministic, local-first review scheduler. The schedule must be
configurable and versioned.

**PROPOSED initial interval sequence after successful independent
recall:**

  Successful review number     Suggested next interval
  -------------------------- -------------------------
  1                                              1 day
  2                                             3 days
  3                                             7 days
  4                                            14 days
  5                                            30 days
  6                                            60 days

These intervals are a starting policy to validate with learner data, not
a scientifically guaranteed optimum for every learner.

### 11.3 Review outcome rules

Each review attempt should be classified as:

-   **Again:** Incorrect, no recall or unable to use the item.
-   **Difficult:** Correct only with substantial effort or a hint.
-   **Good:** Correct independent recall.
-   **Easy:** Fast, accurate and independent recall in an appropriate
    context.

Proposed behaviour:

-   Again: return the item to a short review interval and provide a
    teaching example.
-   Difficult: do not advance as far as a Good result; schedule an
    earlier review.
-   Good: advance to the next interval.
-   Easy: advance to the next interval; repeated Easy results may be
    used by a later validated scheduler to extend the interval.

Do not let a guessed multiple-choice answer count as independent
productive recall.

### 11.4 Skill-specific review

A word may be recognized but difficult to pronounce or use in a
sentence. The system SHOULD support separate evidence for receptive and
productive knowledge.

Review scheduling MUST work offline and persist locally in SQLite for
the MVP. Local reminders should use the platform's notification
scheduling capability.

------------------------------------------------------------------------

## 12. Handling uneven skill levels

### 12.1 Core decision

SpeakBuddy MUST maintain a competency-level profile rather than a single
undifferentiated learner level.

Example:

``` text
Learner estimated profile
-------------------------
Listening comprehension: B1
Grammar in use:           B1
Vocabulary:               A2
Pronunciation:            A2
Speaking fluency:         A1
Interaction:              A1
Discourse and coherence:  A2
```

This learner should not be forced through all B1 speaking tasks simply
because their grammar is B1.

### 12.2 Learning plan rules

1.  Preserve each competency's estimate and evidence.
2.  Identify the learner's goal and the competencies needed for it.
3.  Prioritize the weakest relevant competencies without ignoring
    strengths.
4.  Use stronger competencies as support for weaker ones.
5.  Avoid assigning material far below the learner's demonstrated
    ability unless it is prerequisite repair or confidence-building
    practice.
6.  Reassess after targeted practice.
7.  Update a competency only when new evidence supports the change.
8.  Keep the four-week plan understandable and explain why each activity
    is recommended.

### 12.3 Example: B1 grammar, A1 speaking

Recommended response:

-   Do not restart the entire grammar curriculum at A1.
-   Use A1--A2 speaking tasks with grammar the learner already
    understands.
-   Begin with short, familiar responses and structured prompts.
-   Move to guided dialogues and familiar roleplays.
-   Gradually remove sentence frames.
-   Assess spontaneous responses and interaction.
-   Include grammar only when a real production error or task
    requirement justifies it.

The same principle applies in reverse. A learner with strong speaking
confidence but weak listening should receive targeted listening practice
rather than being forced to repeat all speaking lessons.

### 12.4 Plan allocation

The adaptive planner SHOULD allocate practice according to:

-   learner goal;
-   competency gap;
-   evidence confidence;
-   prerequisite requirements;
-   review items due;
-   available daily time;
-   current four-week plan.

The exact percentage of time allocated to each skill is not fixed in
this document. It should be configurable and tested rather than
hard-coded as a universal ratio.

------------------------------------------------------------------------

## 13. Diagnostic placement and four-week plan

The parent document requires five quick onboarding answers and a
three-minute spoken placement test.

### 13.1 Placement principles

The placement test is a short diagnostic, not a complete formal CEFR
examination.

It SHOULD collect evidence from several task types, such as:

-   short personal response;
-   read-aloud or repeat task;
-   simple question-and-answer;
-   brief description or explanation;
-   listening comprehension where feasible.

The system SHOULD produce:

-   estimated starting range;
-   competency-level strengths and gaps;
-   confidence/quality indicators;
-   three or more weak-area tags where evidence supports them;
-   recommended next learning activities.

If evidence is insufficient, return a provisional estimate and schedule
more diagnostic practice. Do not fabricate a precise level.

### 13.2 Four-week plan

The four-week plan is a personalized short-term learning plan, not a
promise that a learner will advance one CEFR level in four weeks.

It should:

-   use the placement profile and learner goal;
-   include a manageable workload based on available daily minutes;
-   include lessons, speaking practice and revision;
-   explain why each lesson is recommended;
-   adapt weekly;
-   trigger targeted replanning after three consecutive failures on a
    skill, as specified in the parent document;
-   preserve the learner's completed work when the plan changes.

The exact number of activities per day should be derived from the
learner's time availability and activity duration.

------------------------------------------------------------------------

## 14. Assessment and progression safeguards

The learning curriculum depends on a separate approved assessment and
progression policy.

Until that policy is approved:

-   do not invent CEFR score cutoffs;
-   do not treat a single quiz as proof of speaking proficiency;
-   do not promote a learner based only on lesson completion;
-   do not let an LLM directly change authoritative proficiency state;
-   do not treat speech-to-text output as phoneme-level pronunciation
    evidence;
-   preserve low-confidence and incomplete evidence as such.

A progression decision should eventually consider multiple relevant
tasks, competency rubrics, evidence quality and performance over time.

------------------------------------------------------------------------

## 15. Content quality and licensing

All curriculum content must have a known source or author and a review
status.

For vocabulary, phrases, grammar examples, dialogues and audio:

-   verify commercial-use rights before distribution;
-   do not assume publicly viewable content is reusable;
-   prefer original definitions and example sentences or properly
    licensed material;
-   store source and license metadata;
-   review CEFR assignments;
-   review examples for naturalness and suitability for Indian learners;
-   include accepted English varieties without treating one native
    accent as the only correct target.

Only approved content should be published to learner packs.

------------------------------------------------------------------------

## 16. MVP implementation priority

The full curriculum is the long-term framework. The MVP must prioritize
the audience and constraints in the parent product document.

### 16.1 MVP priority

1.  Build the curriculum data model so it can represent Pre-A1--C2.
2.  Prepare and validate the content needed for the initial
    false-beginner experience.
3.  Ensure the placement test can estimate the intended MVP range and
    identify skill gaps.
4.  Build the personalized four-week plan.
5.  Implement the six specified lesson activity types.
6.  Implement the 3,000-word vocabulary system and review scheduler.
7.  Implement guided dialogue and AI Talk with appropriate fallback
    behaviour.
8.  Implement progress by competency, not just lesson completion.
9.  Support offline content, learner state and review scheduling.

### 16.2 Release boundaries

The existence of C1 and C2 in the curriculum model does not require
complete C1/C2 lesson libraries in the MVP.

Advanced debate, group discussion, real-person rooms and phoneme-level
pronunciation follow the phase assignments in the parent product
document. Do not move phase 2 or phase 3 features into MVP without
explicit approval.

------------------------------------------------------------------------

## 17. Core data requirements

The database design must support the following logical concepts:

-   `cefr_levels`
-   `competencies`
-   `competency_descriptors`
-   `learning_paths`
-   `modules`
-   `units`
-   `lessons`
-   `learning_objectives`
-   `lesson_activities`
-   `vocabulary_entries`
-   `word_senses`
-   `word_forms`
-   `phrases`
-   `grammar_topics`
-   `review_items`
-   `review_attempts`
-   `learner_profiles`
-   `learner_competencies`
-   `lesson_progress`
-   `activity_attempts`
-   `competency_evidence`
-   `assessment_attempts`
-   `progression_decisions`
-   `learning_plan_items`

These are logical entities, not a finalized physical SQLite schema.
Engineers should inspect the existing project and map the concepts to
its actual data model before creating migrations.

### 17.1 Required distinctions

The implementation MUST keep these concepts separate:

-   activity attempted;
-   lesson completed;
-   content recognized;
-   content independently recalled;
-   competency evidence collected;
-   competency mastered;
-   estimated proficiency;
-   progression decision.

------------------------------------------------------------------------

## 18. Acceptance criteria

The curriculum and methodology implementation is acceptable when:

### Curriculum structure

-   [ ] The model supports Pre-A1, A1, A2, B1, B2, C1 and C2.
-   [ ] Each level can contain two modules, six units and 24 core
    lessons in the proposed baseline.
-   [ ] Each lesson has objectives and competency mappings.
-   [ ] Curriculum records are versioned.
-   [ ] Supplemental practice can exist outside the core sequence.

### Teaching and lessons

-   [ ] Lessons teach language in context.
-   [ ] The six MVP activity types are supported.
-   [ ] Lesson duration is a guide, not a mastery condition.
-   [ ] Lessons include meaningful speaking or listening application
    when relevant.
-   [ ] Feedback is related to the lesson objective.
-   [ ] Learners can pause, resume and revisit lessons.

### Vocabulary and revision

-   [ ] The content model supports the initial 3,000 core vocabulary
    entries.
-   [ ] Different word senses can be represented separately.
-   [ ] Recognition and productive use are distinct.
-   [ ] Phrase records are reusable across lessons.
-   [ ] Review scheduling works offline and is versioned.

### Personalization and progression

-   [ ] Competencies can have different estimated levels.
-   [ ] Recommendations can target a specific competency gap.
-   [ ] The planner uses learner goals and available study time.
-   [ ] The four-week plan can be regenerated without losing history.
-   [ ] Completion and mastery are separate.
-   [ ] No unapproved numerical promotion threshold is hard-coded.

### Quality and governance

-   [ ] Content provenance and licensing metadata are stored.
-   [ ] Only approved content is released to production packs.
-   [ ] Assessment evidence includes its rubric/version and confidence
    where available.
-   [ ] The system does not claim official CEFR certification.

------------------------------------------------------------------------

## 19. Decisions that require explicit approval

The following baseline is recommended, but these choices should be
confirmed by the product owner before being treated as immutable product
policy:

  -----------------------------------------------------------------------
  Decision                            Proposed baseline
  ----------------------------------- -----------------------------------
  Modules per level                   2

  Units per level                     6

  Core lessons per unit               4

  Core lessons per level              24

  Total planned core lessons          168

  Standard lesson duration            10--15 minutes

  Initial core vocabulary             3,000 entries, allocated Pre-A1 200
                                      / A1 400 / A2 600 / B1 800 / B2
                                      1,000

  Initial phrase library              1,200 records

  Review intervals                    1, 3, 7, 14, 30 and 60 days after
                                      successful independent recall

  Skill profile                       Separate estimate for each of seven
                                      competencies

  Full curriculum                     Pre-A1 through C2

  MVP focus                           False beginners first;
                                      regional-medium starters second

  Placement                           Five onboarding answers and a
                                      three-minute spoken test, per
                                      parent document
  -----------------------------------------------------------------------

The proposed numbers must be validated through teacher review, learner
testing and product analytics. They are not official CEFR prescriptions.

------------------------------------------------------------------------

## 20. Instructions to AI coding agents

Before implementing a learning feature:

1.  Read this specification and the parent Product & Engineering
    Documentation Pack.
2.  Inspect the existing repository and current data model.
3.  Identify which requirements already exist and which are missing.
4.  Do not assume the proposed logical entity names are existing
    database tables.
5.  Preserve the parent's Android-first, offline-first and on-device
    inference constraints unless an approved decision changes them.
6.  Do not introduce server-side audio processing into the MVP without
    explicit approval.
7.  Keep learner competencies separate rather than forcing one level
    across all skills.
8.  Keep completion, recall, mastery and progression separate.
9.  Make curriculum, review intervals and progression policies
    configurable and versioned.
10. Do not invent unapproved score thresholds or claim formal CEFR
    certification.
11. Use the six MVP activity types as the initial activity foundation.
12. Validate AI-generated content and feedback before saving
    authoritative learning records.
13. Add tests for offline behaviour, review scheduling, competency
    updates and progression invariants.
14. Document any change that affects learner outcomes.
15. If a requested implementation conflicts with the parent product
    document, report the conflict and request a decision before changing
    architecture.

### Required implementation report

For a curriculum or learning-system task, report:

-   relevant specification sections;
-   existing implementation found in the repository;
-   gap analysis;
-   proposed changes;
-   affected files and data models;
-   offline and device impact;
-   tests and acceptance criteria;
-   unresolved product decisions.

------------------------------------------------------------------------

## 21. Next specifications

This document establishes the curriculum and methodology baseline. The
following detailed documents should be created next:

1.  `CEFR-CURRICULUM-MATRIX.md` --- detailed objectives, can-do
    descriptors and lesson mapping for all seven levels.
2.  `ASSESSMENT-AND-SCORING-SPEC.md` --- diagnostic tasks, competency
    rubrics and score interpretation.
3.  `MASTERY-AND-PROGRESSION-POLICY.md` --- evidence requirements,
    mastery decisions and level progression.
4.  `VOCABULARY-AND-PHRASE-CONTENT-SPEC.md` --- the 3,000-word system,
    1,200 phrase records and content schemas.
5.  `SPACED-REPETITION-SPEC.md` --- review scheduling, outcome handling
    and offline behaviour.
6.  `FOUR-WEEK-LEARNING-PLAN-SPEC.md` --- daily planning, replanning and
    explanation of recommendations.

These specifications refine this document. They must not silently
contradict the parent Product & Engineering Documentation Pack.

------------------------------------------------------------------------

**End of document**

**Status:** Proposed curriculum and methodology baseline. Requires
product-owner approval of the decisions in Section 19 and detailed
validation before production progression thresholds are enabled.
