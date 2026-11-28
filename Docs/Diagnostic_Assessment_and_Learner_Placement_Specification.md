# SpeakBuddy --- Diagnostic Assessment & Learner Placement Specification

**Document ID:** SB-DA-001\
**Version:** 1.0\
**Status:** Proposed baseline for product-owner approval\
**Parent document:** Speak Buddy --- Product & Engineering Documentation
Pack, Draft v0.1 (24 November 2026)\
**Related documents:** SpeakBuddy --- Learning System Specification;
SpeakBuddy --- Learning Methodology & CEFR Curriculum Specification\
**Audience:** Product owner, curriculum designers, teachers, mobile
engineers, AI coding agents, QA\
**Scope:** Onboarding profile, initial placement assessment, scoring,
confidence, learner strengths/weaknesses and retakes

------------------------------------------------------------------------

## 1. Purpose

This document specifies how SpeakBuddy collects initial learner
information, evaluates current English ability and creates an initial
learner placement profile.

It defines:

-   onboarding questions;
-   assessment skills and task types;
-   the three-minute spoken placement test;
-   pronunciation and fluency evaluation;
-   competency scoring rubrics;
-   estimated CEFR placement;
-   confidence and evidence quality;
-   retake rules;
-   strengths and weakness identification;
-   the data required to generate the initial four-week plan.

This specification must be read together with the existing Product &
Engineering Documentation Pack. It does not override the product's
Android-first, offline-first and on-device AI constraints.

### 1.1 Existing parent-document requirements

The parent Product & Engineering Documentation Pack establishes:

-   five quick onboarding answers: goal, deadline, daily minutes, native
    language and comfort;
-   a three-minute spoken placement test;
-   an estimated level in the A1--B2 range for the MVP;
-   at least three weak-area tags where supported by evidence;
-   an initial four-week personalized plan;
-   a provisional target that 80% of placement results are within one
    CEFR band of two teachers;
-   word-level pronunciation feedback for the MVP;
-   on-device speech processing and no audio leaving the device in the
    MVP.

This specification makes those requirements actionable. It distinguishes
existing product requirements from additional proposed assessment design
decisions.

### 1.2 Normative terms

-   **MUST:** Required behaviour.
-   **SHOULD:** Strong recommendation.
-   **MAY:** Optional behaviour.
-   **PROPOSED:** Recommended decision requiring product-owner approval.
-   **OPEN:** Requires further decision or validation.

Numbers and thresholds proposed here are not official CEFR cut scores or
validated psychometric norms.

------------------------------------------------------------------------

## 2. Assessment principles

SpeakBuddy's diagnostic assessment MUST:

1.  prioritize evidence of actual communication;
2.  assess more than grammar knowledge;
3.  distinguish listening from speaking;
4.  distinguish pronunciation from fluency;
5.  distinguish vocabulary recognition from productive use;
6.  record evidence quality and confidence;
7.  preserve skill-specific estimates;
8.  avoid assigning a precise level from insufficient evidence;
9.  identify actionable strengths and learning needs;
10. avoid presenting an internal estimate as official CEFR
    certification.

### 2.1 Assessment is not a formal examination

The three-minute onboarding test is a brief placement diagnostic. It is
intended to select an appropriate starting point and identify likely
learning priorities.

It is not a full standardized CEFR examination. The result must be
displayed as an **estimated level** with an explanation that further
learning activities will refine it.

### 2.2 Do not infer more than the evidence supports

Examples:

-   A read-aloud task can provide evidence about reading aloud and some
    aspects of pronunciation; it does not prove spontaneous speaking
    ability.
-   A transcript can provide evidence about lexical and grammatical
    production; it does not prove accurate pronunciation.
-   A multiple-choice vocabulary answer demonstrates recognition, not
    independent word retrieval.
-   A single short answer does not establish a stable fluency level.
-   An unclear recording must not be scored as though it were a language
    failure.

------------------------------------------------------------------------

## 3. Five onboarding questions

The onboarding form must contain five short questions, matching the
parent product document.

  -----------------------------------------------------------------------
  \#                Question          Input type        Purpose
  ----------------- ----------------- ----------------- -----------------
  1                 What is your main Single-select     Select learning
                    goal for learning                   priorities
                    spoken English?                     

  2                 By when would you Single-select or  Understand
                    like to make      date/range        learner's
                    progress toward                     planning horizon;
                    this goal?                          do not promise
                                                        proficiency by
                                                        that date

  3                 How many minutes  Single-select     Build a realistic
                    can you practise                    four-week plan
                    on most days?                       

  4                 What is your      Searchable        Select
                    native or most    single-select     help-language
                    comfortable                         support and
                    language?                           relevant content

  5                 How comfortable   Single-select     Capture
                    are you speaking  self-rating       self-reported
                    English today?                      confidence, not
                                                        objective
                                                        proficiency
  -----------------------------------------------------------------------

### 3.1 Proposed answer options

**Question 1 --- Main goal**

-   Speak confidently in everyday situations.
-   Improve spoken English for college or education.
-   Prepare for interviews and job opportunities.
-   Improve communication at work.
-   Improve fluency and pronunciation.
-   Another goal.

The selected goal should be stored as a learner goal and may include a
free-text clarification.

**Question 2 --- Desired timeline**

-   As soon as possible.
-   Within one month.
-   Within three months.
-   Within six months.
-   No fixed deadline.

This is a planning preference. The application must not guarantee a CEFR
level by a selected date.

**Question 3 --- Daily available time**

-   5 minutes.
-   10 minutes.
-   15 minutes.
-   20 minutes.
-   30 minutes or more.

The plan generator should use the selected time as a target, while
allowing the learner to change it.

**Question 4 --- Native or most comfortable language**

Use a searchable language list. Hindi is the first MVP help language
according to the parent document. The data model should allow other
languages later.

**Question 5 --- Speaking comfort**

-   I cannot speak English yet.
-   I know some words but struggle to make sentences.
-   I can speak simple sentences.
-   I can have a short conversation.
-   I can speak, but I hesitate or make frequent mistakes.
-   I am comfortable speaking but want to improve.

This answer is self-reported context. It MUST NOT directly determine the
learner's CEFR placement.

### 3.2 Onboarding acceptance criteria

-   The five questions should be quick to complete.
-   The parent-document target is median completion under 90 seconds and
    at least 85% completion among starters.
-   Answers must be editable later.
-   Skipping optional free-text clarification must not block assessment.
-   Store the assessment and plan inputs separately from the measured
    competency scores.

------------------------------------------------------------------------

## 4. Which skills the diagnostic assesses

The diagnostic should collect evidence for the following seven
competencies.

  -----------------------------------------------------------------------
  Competency              Diagnostic evidence     MVP treatment
  ----------------------- ----------------------- -----------------------
  Speaking fluency        Spontaneous response    Estimate from short
                          length, continuity,     speech samples; low
                          pauses and ability to   confidence if sample is
                          complete a response     too short

  Pronunciation and       Word-level recognition  Word-level,
  intelligibility         against expected text,  provisional; not
                          timing and supported    phoneme-level scoring
                          speech indicators       

  Grammar in use          Sentence structure,     Evaluate spoken
                          tense, agreement,       production and a small
                          question formation and  sentence-completion
                          word order in learner   item if needed
                          responses               

  Vocabulary              Range, relevance and    Evaluate productive
                          appropriateness of      use; recognition task
                          words used in context   may supplement

  Listening comprehension Response to clearly     Include at least one
                          spoken instructions or  direct
                          questions               listening-response task

  Interaction             Relevance of response,  Estimate from
                          understanding the       prompt-response tasks
                          prompt, answering and   
                          asking/continuing       
                          appropriately           

  Discourse and coherence Ability to connect      Estimate from
                          ideas, sequence         description or short
                          information and         personal response
                          maintain a topic        
  -----------------------------------------------------------------------

### 4.1 Should grammar and vocabulary be separate tests?

**PROPOSED DECISION:** Do not create long standalone grammar and
vocabulary exams during MVP onboarding.

Instead:

-   assess grammar through spoken sentence construction and a short
    controlled item;
-   assess vocabulary through word choice in spoken responses and, if
    needed, a short recognition item;
-   assess listening directly through spoken prompts;
-   assess speaking through recorded responses and guided interaction.

This keeps the onboarding diagnostic short and communication-focused.

A later, longer diagnostic can provide more reliable separate grammar
and vocabulary estimates.

------------------------------------------------------------------------

## 5. Three-minute spoken placement test

### 5.1 Design target

**PROPOSED BASELINE:** A test lasting approximately three minutes, with
five short tasks.

The test should be short enough to complete during onboarding but varied
enough to collect evidence from multiple competencies.

The test must not depend entirely on reading aloud. At least some
evidence must come from the learner producing their own language.

### 5.2 Proposed task sequence

  ------------------------------------------------------------------------
  Task                       Target time Activity         Main evidence
  ---------------- --------------------- ---------------- ----------------
  1                           20 seconds Listen to a      Listening,
                                         simple spoken    interaction,
                                         prompt and       basic speaking
                                         answer a basic   
                                         personal         
                                         question         

  2                           25 seconds Read a short     Word-level
                                         displayed        pronunciation
                                         passage aloud    indicators,
                                                          spoken
                                                          production

  3                           30 seconds Listen to a      Listening,
                                         short question   comprehension,
                                         or instruction   response
                                         and respond      relevance
                                         without seeing   
                                         its text         

  4                           45 seconds Describe a       Fluency,
                                         familiar         vocabulary,
                                         situation,       grammar,
                                         picture or daily discourse
                                         activity         

  5                           40 seconds Respond to a     Interaction,
                                         follow-up        spontaneous
                                         question or      speaking,
                                         short real-life  grammar and
                                         scenario         vocabulary

  **Total task           **160 seconds**                  
  time**                                                  
  ------------------------------------------------------------------------

The remaining time in the three-minute target is reserved for
instructions, recording transitions and task completion. The app should
monitor actual completion time and avoid unnecessarily long
instructions.

### 5.3 Task content by ability

The test should adapt prompt complexity without changing the core
competencies being sampled.

Examples:

**Task 1 --- Personal response**

-   What is your name?
-   Where are you from?
-   What do you study or do?

Use one prompt appropriate to the test path. Do not ask for sensitive
personal information.

**Task 2 --- Read aloud**

Display a short, level-appropriate passage. Use known expected text to
compare the recognized words with the target.

The passage should contain common words and a small number of relevant
sound patterns. Do not use obscure vocabulary that makes the task a
vocabulary test.

**Task 3 --- Listening response**

Play a short instruction or question, such as asking the learner to
choose or explain something. Do not display the prompt text during the
listening attempt.

The response should show whether the learner understood the spoken
message.

**Task 4 --- Description**

Ask the learner to describe a familiar daily activity, place or simple
scene. Provide a simple visual or context prompt where appropriate.

**Task 5 --- Follow-up interaction**

Ask a follow-up question based on the previous response or a simple
scenario. Evaluate whether the learner can respond relevantly and
continue the exchange.

### 5.4 Adaptive difficulty

The assessment may select a simpler or more complex prompt based on
earlier responses.

Rules:

-   Use clear, short instructions.
-   Do not make the test harder merely because the learner speaks
    quickly.
-   Do not assume an incorrect speech transcript is always a learner
    error.
-   If recognition confidence is low, ask the learner to repeat or mark
    the task as insufficient evidence.
-   Keep task scoring comparable across prompt variants by mapping each
    variant to the same competency descriptors and difficulty band.

### 5.5 Placement boundary

The parent document specifies an MVP estimate in the A1--B2 range.

Therefore:

-   the MVP diagnostic should primarily distinguish A1, A2, B1 and B2
    evidence;
-   a learner showing performance below A1 should be flagged as **Pre-A1
    / below MVP placement range --- further diagnostic needed**, rather
    than incorrectly forced into A1;
-   a learner showing performance above B2 should be flagged as **above
    MVP placement range --- further diagnostic needed**, rather than
    incorrectly forced into B2;
-   these boundary flags should lead to an appropriate provisional
    learning path and further assessment.

The long-term diagnostic system should be extended to cover Pre-A1--C2
through additional tasks and validated descriptors.

------------------------------------------------------------------------

## 6. Competency scoring rubric

### 6.1 Proposed common rubric

Use a common four-point performance scale for initial internal scoring.
Each competency has its own descriptor. The number is not itself a CEFR
level.

  ------------------------------------------------------------------------
                         Score Label                 General
                                                     interpretation
  ---------------------------- --------------------- ---------------------
                             0 No usable evidence    No response, unusable
                                                     recording or task
                                                     could not be
                                                     evaluated

                             1 Beginning performance Performs only with
                                                     substantial support;
                                                     meaning is often
                                                     unclear or incomplete

                             2 Developing            Communicates simple
                               performance           meaning in familiar
                                                     contexts but with
                                                     noticeable
                                                     limitations

                             3 Functional            Completes the task
                               performance           with generally
                                                     effective
                                                     communication and
                                                     manageable errors

                             4 Strong performance    Completes the task
                               for task              effectively, with
                                                     relevant detail and
                                                     control appropriate
                                                     to its difficulty
  ------------------------------------------------------------------------

A score of 0 due to technical failure or poor audio MUST be marked as
missing/invalid evidence, not treated as proof of zero language ability.

### 6.2 Competency-specific rubrics

#### A. Speaking fluency

Evaluate:

-   ability to produce a response;
-   continuity of speech;
-   frequency and length of disruptive pauses;
-   ability to complete an idea;
-   ability to continue after a prompt;
-   appropriate pacing for intelligibility.

  -----------------------------------------------------------------------
                                     Score Descriptor
  ---------------------------------------- ------------------------------
                                         0 No usable speech sample

                                         1 Produces isolated words or
                                           very short fragments; requires
                                           repeated prompting

                                         2 Produces simple phrases or
                                           sentences, with frequent
                                           pauses and difficulty
                                           sustaining a response

                                         3 Produces connected speech for
                                           the task; pauses occur but
                                           meaning is generally
                                           maintained

                                         4 Maintains a coherent response
                                           with effective pacing and
                                           limited disruptive hesitation
                                           for the task difficulty
  -----------------------------------------------------------------------

Do not equate fast speech with fluency. A slow but clear and coherent
response may be more effective than rapid, unintelligible speech.

#### B. Pronunciation and intelligibility

MVP evaluation is limited by the parent architecture and model choices.

Evaluate only what the system can support reliably:

-   whether expected words are recognized;
-   whether key words appear to be intelligible;
-   word-level timing and supported confidence signals;
-   consistency across available attempts.

  -----------------------------------------------------------------------
                                     Score Descriptor
  ---------------------------------------- ------------------------------
                                         0 No usable audio or no reliable
                                           pronunciation evidence

                                         1 Many expected words are not
                                           reliably recognized;
                                           intelligibility is frequently
                                           limited

                                         2 Familiar words are often
                                           understood, but some words or
                                           sequences are difficult to
                                           recognize

                                         3 Most words are understandable
                                           in the sampled task;
                                           occasional issues do not
                                           usually block meaning

                                         4 Speech is consistently
                                           intelligible in the sampled
                                           task and expected words are
                                           reliably understood
  -----------------------------------------------------------------------

**Critical limitation:** Speech-to-text recognition is not a
phoneme-level pronunciation assessment. The MVP must not claim that it
diagnoses exact mouth position, phoneme errors, stress or intonation
unless a validated component actually supports that claim. The parent
document places phoneme-level assessment in phase 2.

Do not penalize a learner for having an Indian English accent. The
target is intelligibility, not imitation of a British or American
accent.

#### C. Grammar in use

Evaluate:

-   sentence construction;
-   word order;
-   subject-verb agreement;
-   tense and aspect appropriate to the task;
-   question and negative formation;
-   basic grammatical control.

  -----------------------------------------------------------------------
                                     Score Descriptor
  ---------------------------------------- ------------------------------
                                         0 No usable language sample

                                         1 Mostly isolated words or
                                           memorized fragments; sentence
                                           structure is generally not yet
                                           reliable

                                         2 Can form simple sentences, but
                                           frequent errors affect clarity
                                           or relationships between ideas

                                         3 Uses common structures
                                           effectively; errors occur but
                                           usually do not prevent
                                           understanding

                                         4 Uses a range of structures
                                           appropriate to the task with
                                           generally effective control
  -----------------------------------------------------------------------

Accept valid alternative forms. Do not penalize a correct sentence
merely because it differs from a model answer.

#### D. Vocabulary

Evaluate:

-   range of words used;
-   relevance to the prompt;
-   appropriateness of word choice;
-   ability to retrieve words independently;
-   use of phrases and collocations where appropriate.

  -----------------------------------------------------------------------
                                     Score Descriptor
  ---------------------------------------- ------------------------------
                                         0 No usable language sample

                                         1 Relies on a very small set of
                                           isolated or repeated words

                                         2 Uses basic familiar vocabulary
                                           but struggles to express
                                           details or retrieve needed
                                           words

                                         3 Uses sufficient relevant
                                           vocabulary for the task with
                                           occasional repetition or
                                           word-searching

                                         4 Uses a flexible and
                                           appropriate range for the
                                           task, including useful phrases
                                           and specific word choices
  -----------------------------------------------------------------------

Do not infer a complete vocabulary size from a three-minute test.

#### E. Listening comprehension

Evaluate:

-   understanding of spoken prompts;
-   identifying the requested action or information;
-   response relevance;
-   ability to follow simple spoken instructions.

  -----------------------------------------------------------------------
                                     Score Descriptor
  ---------------------------------------- ------------------------------
                                         0 No valid listening evidence or
                                           audio playback failed

                                         1 Understands only isolated
                                           familiar words or needs
                                           substantial repetition/support

                                         2 Understands simple familiar
                                           questions or instructions but
                                           misses some key information

                                         3 Understands the main point of
                                           clear speech appropriate to
                                           the task and responds
                                           relevantly

                                         4 Understands the task's spoken
                                           information accurately,
                                           including relevant details
  -----------------------------------------------------------------------

Use known, controlled prompt audio. Do not confuse failure to hear an
unclear recording with lack of English comprehension.

#### F. Interaction

Evaluate:

-   response relevance;
-   answering the actual question;
-   ability to respond to a follow-up;
-   basic conversational turn-taking;
-   ability to ask for repetition or clarification when needed.

  -----------------------------------------------------------------------
                                     Score Descriptor
  ---------------------------------------- ------------------------------
                                         0 No usable interaction evidence

                                         1 Cannot sustain an exchange;
                                           requires substantial support

                                         2 Responds to simple prompts but
                                           has difficulty continuing or
                                           handling follow-ups

                                         3 Maintains a short exchange and
                                           responds appropriately to
                                           follow-up questions

                                         4 Handles the exchange flexibly
                                           for the task, including
                                           clarification or relevant
                                           follow-up
  -----------------------------------------------------------------------

#### G. Discourse and coherence

Evaluate:

-   organization of ideas;
-   logical sequence;
-   use of basic connectors;
-   relevance to the topic;
-   ability to maintain a topic.

  -----------------------------------------------------------------------
                                     Score Descriptor
  ---------------------------------------- ------------------------------
                                         0 No usable extended response

                                         1 Produces disconnected words or
                                           fragments with little
                                           organization

                                         2 Produces a basic sequence of
                                           ideas, with limited
                                           connections

                                         3 Produces a generally coherent
                                           response with understandable
                                           sequencing

                                         4 Organizes and connects ideas
                                           effectively for the task, with
                                           relevant supporting detail
  -----------------------------------------------------------------------

### 6.3 Scoring safeguards

-   Scores must be associated with the task, rubric version and evidence
    source.
-   Scores from different competencies must not be averaged blindly.
-   A short task may provide evidence for several competencies, but the
    evaluator must explain which observable evidence supports each
    score.
-   A missing or invalid sample is not a low language score.
-   Low-confidence automated evaluations should be marked provisional.
-   A teacher-reviewed score must be distinguishable from an
    AI-generated estimate.

------------------------------------------------------------------------

## 7. Pronunciation assessment design

### 7.1 MVP method

Follow the parent document's word-level approach:

1.  Present a known read-aloud or repeat target.
2.  Capture the learner's audio locally.
3.  Run the selected on-device speech-to-text model.
4.  Compare the recognized text with the expected text.
5.  Use available word timestamps and recognition confidence.
6.  Identify words that may need another attempt.
7.  Avoid reporting a specific phoneme diagnosis unless the system has
    validated evidence for it.

### 7.2 Accepted variants

The comparison system must allow configured accepted variants where
appropriate. It must not assume one accent is the only correct English
variety.

### 7.3 Uncertain recognition

When recognition confidence is low:

-   ask the learner to repeat;
-   allow a second attempt;
-   if the second attempt is also unusable, mark pronunciation evidence
    as insufficient;
-   do not label the word mispronounced solely because the ASR model
    failed.

### 7.4 Phase 2

The parent document places phoneme-level pronunciation in phase 2. A
later specification must define:

-   phoneme model and alignment approach;
-   accepted pronunciation variants;
-   teacher-labelled evaluation data;
-   false-positive and false-negative measures;
-   calibration and release gates.

Do not implement the phase 2 feature as an MVP requirement without
approval.

------------------------------------------------------------------------

## 8. Fluency assessment design

Fluency must be evaluated from the learner's own speech, not only from
transcript grammar.

Potential observable evidence:

-   response duration;
-   number and distribution of pauses, where reliably measured;
-   length of connected speech;
-   incomplete responses;
-   repeated restarts;
-   ability to sustain a response to a follow-up.

The system should evaluate fluency relative to task difficulty and
learner level. A beginner is not expected to produce the same response
length as a B2 learner.

Do not score a learner negatively for a deliberate pause that helps them
formulate a meaningful answer. Do not use speaking rate alone as a
fluency score.

The initial three-minute test may provide only a provisional fluency
estimate. Longer speaking sessions should refine it.

------------------------------------------------------------------------

## 9. Estimated CEFR placement

### 9.1 Competency profile first

The assessment engine should first produce a score/evidence record for
each competency.

Example (illustrative only):

``` json
{
  "listening": { "score": 3, "confidence": "medium" },
  "speaking_fluency": { "score": 2, "confidence": "low" },
  "pronunciation": { "score": 2, "confidence": "low" },
  "grammar_in_use": { "score": 3, "confidence": "medium" },
  "vocabulary": { "score": 2, "confidence": "medium" },
  "interaction": { "score": 2, "confidence": "medium" },
  "discourse_coherence": { "score": 2, "confidence": "low" }
}
```

This is an illustrative internal representation, not a calibrated CEFR
conversion.

### 9.2 Mapping scores to CEFR

A four-point rubric score MUST NOT be directly equated to a CEFR level.

The production placement method must use:

1.  level-specific can-do descriptors;
2.  tasks mapped to those descriptors;
3.  teacher-reviewed anchor performances;
4.  empirically calibrated decision boundaries;
5.  evidence quality and coverage;
6.  separate estimates for each competency.

### 9.3 Proposed MVP placement workflow

``` text
Onboarding answers
        |
        v
3-minute diagnostic tasks
        |
        v
Check audio and task validity
        |
        v
Score observable competency evidence
        |
        v
Map evidence to approved descriptors
        |
        v
Estimate skill-specific placement
        |
        v
Check confidence and coverage
        |
   +----+-------------------+
   |                        |
Sufficient evidence     Insufficient evidence
   |                        |
   v                        v
Provisional level       Provisional range /
and weak areas          more diagnostic tasks
   |                        |
   +-----------+------------+
               |
               v
       Initial four-week plan
```

### 9.4 Overall estimated level

The learner's overall level should not be a simple average of all
competency scores.

**PROPOSED POLICY:**

-   maintain a separate estimated level for each competency;
-   identify the competencies most relevant to the learner's stated
    goal;
-   display an overall estimated range only when enough evidence exists;
-   explain that the overall result is an estimate;
-   retain the underlying skill profile;
-   use a conservative placement when a critical skill has substantially
    weaker evidence.

The exact aggregation method and cut scores are **OPEN** pending teacher
calibration and validation.

### 9.5 MVP range and out-of-range learners

The MVP target is A1--B2.

If evidence suggests performance below A1 or above B2:

-   do not force the learner into the nearest supported band;
-   mark the result as below or above the MVP placement range;
-   provide a safe provisional learning route;
-   request a longer assessment when available;
-   retain the result as provisional.

------------------------------------------------------------------------

## 10. Assessment confidence

Confidence describes how much trust the system should place in an
assessment result. It is not the learner's confidence or speaking
comfort.

### 10.1 Confidence inputs

The system SHOULD consider:

1.  **Task coverage:** Were the required tasks completed?
2.  **Audio quality:** Was the recording clear and long enough?
3.  **Recognition reliability:** Did the speech model produce usable
    results?
4.  **Evidence consistency:** Did performance across related tasks
    agree?
5.  **Task suitability:** Was the prompt appropriate and understood?
6.  **Rubric support:** Is there enough observable evidence for the
    competency?
7.  **Model validity:** Has the model been evaluated for the relevant
    speech and device conditions?

### 10.2 Proposed confidence labels

  -----------------------------------------------------------------------
  Label                   Interpretation          System behaviour
  ----------------------- ----------------------- -----------------------
  High                    Adequate, clear and     Use the estimate for
                          reasonably consistent   initial planning;
                          evidence                continue monitoring

  Medium                  Some useful evidence,   Use a provisional
                          but gaps or uncertainty estimate and collect
                          remain                  more evidence during
                                                  lessons

  Low                     Evidence is sparse,     Avoid precise
                          inconsistent or         placement; offer a
                          technically unreliable  short follow-up
                                                  assessment

  Insufficient            No valid evidence for   Do not assign a
                          the competency          competency estimate
                                                  from this attempt
  -----------------------------------------------------------------------

### 10.3 Confidence calculation

Do not invent a confidence percentage merely to display a precise
number.

**PROPOSED IMPLEMENTATION:**

-   start with deterministic evidence-validity checks;
-   record coverage, audio validity, model confidence and cross-task
    consistency separately;
-   apply a versioned confidence policy calibrated against
    teacher-labelled data;
-   expose a categorical label in the MVP;
-   only expose a numeric probability after calibration demonstrates
    that it corresponds to observed accuracy.

The exact weights and cutoffs are **OPEN** and require validation. ASR
confidence alone must never be treated as assessment confidence.

### 10.4 Confidence is competency-specific

The system may have high confidence in listening and low confidence in
pronunciation for the same learner. Do not force a single confidence
label across the entire assessment.

------------------------------------------------------------------------

## 11. Strength and weakness identification

### 11.1 Evidence-based identification

A strength or weakness must be associated with a competency and
observable evidence.

Examples:

-   "Understands simple spoken questions" --- supported by correct
    listening responses.
-   "Uses basic present-tense sentences" --- supported by spoken
    production.
-   "Needs more practice continuing a response" --- supported by short
    or incomplete responses across tasks.
-   "Some expected words were not recognized reliably" --- supported by
    read-aloud comparison, but should be marked uncertain if audio/model
    confidence is low.

Avoid generic feedback such as "Your English is weak."

### 11.2 Weak-area tags

The parent document requires three or more weak-area tags where
supported by evidence.

**PROPOSED tag taxonomy:**

**Grammar** - basic sentence structure; - word order; - subject-verb
agreement; - tense selection; - question formation; - negative
formation.

**Vocabulary** - limited everyday vocabulary; - word retrieval
difficulty; - inaccurate word choice; - limited phrase use.

**Pronunciation** - word not recognized reliably; - unclear target
word; - needs another recording attempt.

Only use pronunciation tags that the MVP technology can support. Do not
claim phoneme-level errors.

**Fluency** - very short responses; - frequent disruptive pauses; -
difficulty extending an answer; - repeated restarts.

**Listening** - difficulty understanding spoken questions; - missed key
instruction; - needs slower or repeated audio.

**Interaction** - difficulty answering follow-up questions; - response
not relevant to prompt; - difficulty continuing a conversation.

**Discourse** - ideas not clearly sequenced; - limited use of connecting
expressions; - difficulty describing an event.

### 11.3 Tag selection rules

-   A tag must reference one or more supporting task results.
-   Do not generate three weak tags when the evidence supports fewer.
-   The product requirement is three or more tags where evidence
    supports them, not three invented weaknesses for every learner.
-   Distinguish confirmed learning needs from possible issues caused by
    technical uncertainty.
-   Strength tags should be recorded as well as weakness tags.
-   Tags should be prioritized by impact on the learner's stated goal.

### 11.4 Recommendation generation

Each weakness tag should map to a learning intervention.

Examples:

  -----------------------------------------------------------------------
  Evidence                            Recommended intervention
  ----------------------------------- -----------------------------------
  Short responses                     Guided question-and-answer, then
                                      response extension

  Weak question formation             Question-building lesson and spoken
                                      Q&A

  Limited everyday vocabulary         Contextual vocabulary practice and
                                      productive recall

  Listening difficulty                Short audio with replay and
                                      comprehension tasks

  Uncertain word recognition          Repeat-and-compare practice; do not
                                      assert a pronunciation error

  Weak interaction                    Guided dialogue with follow-up
                                      questions

  Disconnected ideas                  Sequencing and storytelling
                                      practice
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 12. Retake policy

### 12.1 Initial assessment

The learner should be allowed to retake the diagnostic if:

-   the audio recording failed;
-   the learner misunderstood the instructions;
-   the environment was too noisy;
-   the learner believes the result does not reflect their ability;
-   the result was low confidence or insufficient.

### 12.2 Proposed retake rules

-   Allow an immediate retry for a failed or unusable individual task.
-   Allow a full placement retake from the assessment screen.
-   Do not overwrite the previous assessment record.
-   Store each attempt with its own timestamp, task version, rubric
    version and result.
-   Use alternate but equivalent prompts to reduce memorization.
-   Preserve the learner's previous learning history and plan.
-   If the new result differs substantially, mark the placement for
    further evidence rather than automatically selecting the higher
    result.

### 12.3 Progress reassessment

A diagnostic retake is not the only way to update proficiency.

The learner profile should be refined through:

-   lesson attempts;
-   speaking sessions;
-   unit assessments;
-   listening tasks;
-   transfer tasks;
-   periodic level reassessments.

The initial placement should be treated as a starting estimate, not a
permanent label.

### 12.4 Retake frequency

The exact cooldown or frequency limit is **OPEN**. Do not block a
learner from correcting a technical failure. A later product policy may
prevent repeated retakes from being used to inflate placement.

------------------------------------------------------------------------

## 13. Teacher calibration and validation

The parent document sets a provisional target: 80% of placement results
should be within one CEFR band of two teachers.

This target must be measured, not assumed.

### 13.1 Calibration dataset

Use consenting learners representing:

-   relevant first languages;
-   different English proficiency ranges;
-   low-end and mid-range Android devices;
-   quiet and noisy environments;
-   different learner ages where appropriate and legally permitted.

The parent model-evaluation document proposes a learner speech dataset
with 150--200 consenting speakers across several Indian first languages,
with teacher-labelled recordings. The diagnostic team should coordinate
with that dataset rather than create an incompatible duplicate.

### 13.2 Teacher rating process

-   Two teachers independently evaluate the relevant learner samples.
-   Teachers use the same competency descriptors and rubric versions.
-   Disagreements are recorded.
-   A reconciliation procedure is defined for the reference label.
-   Automated placement is compared with the teacher reference.
-   Results are broken down by competency, level, first language and
    device tier.

### 13.3 Required measures

-   agreement within one CEFR band;
-   exact-band agreement;
-   per-competency agreement;
-   false low placements;
-   false high placements;
-   insufficient-evidence rate;
-   teacher disagreement rate;
-   confidence calibration;
-   task completion and abandonment;
-   performance by language background and device tier.

Do not report only an overall accuracy number if a model performs poorly
for a particular learner group.

### 13.4 Release gate

The parent-document 80% within-one-band target is provisional until the
evaluation method and sample size are approved. Do not claim the target
has been achieved until the test data demonstrates it.

------------------------------------------------------------------------

## 14. Offline and on-device requirements

The MVP assessment must follow the parent architecture:

-   assessment tasks and prompt audio are available in the downloaded
    content packs;
-   speech recognition and evaluation run on-device;
-   learner recordings remain on the device;
-   assessment records are stored locally in SQLite;
-   the assessment works offline after the required packs are
    downloaded;
-   no audio or transcript is uploaded to a server in the MVP;
-   optional telemetry must not contain audio or transcripts, consistent
    with the parent privacy requirements.

If a model is unavailable or cannot run on a device tier, use the
documented scripted or reduced-capability fallback. Do not silently
switch to cloud speech processing.

### 14.1 Technical failure handling

  -----------------------------------------------------------------------
  Failure                             Required behaviour
  ----------------------------------- -----------------------------------
  Microphone permission denied        Explain permission need; offer a
                                      supported non-recording path or
                                      retry later

  No audio captured                   Retry the task; do not score as a
                                      language failure

  Very noisy audio                    Ask learner to move to a quieter
                                      place or retry

  Speech recognition failure          Ask for repetition; after repeated
                                      failure offer typing/skip where
                                      appropriate

  Model unavailable                   Use the documented fallback and
                                      mark missing evidence

  App interrupted                     Persist task state and allow resume

  Pack missing                        Explain which pack is needed and
                                      provide download flow

  Device memory pressure              Unload/reduce model according to
                                      the parent architecture and use
                                      fallback
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 15. Data model requirements

The implementation should support logical records equivalent to:

-   `diagnostic_assessments`
-   `diagnostic_attempts`
-   `diagnostic_tasks`
-   `diagnostic_task_attempts`
-   `assessment_rubrics`
-   `rubric_versions`
-   `competency_scores`
-   `competency_evidence`
-   `placement_estimates`
-   `assessment_confidence`
-   `strength_tags`
-   `weakness_tags`
-   `learner_goals`
-   `learner_preferences`
-   `teacher_ratings`
-   `assessment_model_versions`

These are logical concepts, not a finalized SQLite schema. Inspect the
existing repository and database design before creating tables or
migrations.

### 15.1 Minimum evidence fields

Each scored observation should retain:

-   learner ID;
-   assessment attempt ID;
-   task ID and task version;
-   competency;
-   observed result;
-   rubric ID and version;
-   scoring method (rule-based, model-assisted or teacher-reviewed);
-   model/provider and version where applicable;
-   evidence validity;
-   confidence inputs and output label;
-   timestamp;
-   reason or supporting observation;
-   whether the result was used in placement.

Do not store raw audio unless required by the approved local retention
policy. The MVP parent document requires local processing and privacy
controls.

------------------------------------------------------------------------

## 16. Example diagnostic result

The following is an illustrative result, not a calibrated scoring
example.

``` json
{
  "assessment_status": "provisional",
  "placement_range": "A2",
  "placement_confidence": "medium",
  "competencies": {
    "listening": {
      "estimated_level": "B1",
      "confidence": "medium"
    },
    "speaking_fluency": {
      "estimated_level": "A1",
      "confidence": "low"
    },
    "pronunciation": {
      "estimated_level": null,
      "confidence": "insufficient"
    },
    "grammar_in_use": {
      "estimated_level": "A2",
      "confidence": "medium"
    },
    "vocabulary": {
      "estimated_level": "A2",
      "confidence": "medium"
    },
    "interaction": {
      "estimated_level": "A1",
      "confidence": "medium"
    },
    "discourse_coherence": {
      "estimated_level": "A2",
      "confidence": "low"
    }
  },
  "strength_tags": [
    "understands_simple_spoken_questions",
    "uses_common_everyday_vocabulary"
  ],
  "weakness_tags": [
    "difficulty_extending_answers",
    "needs_more_conversation_practice"
  ],
  "next_action": "collect_more_speaking_evidence"
}
```

The example intentionally shows that one competency may have
insufficient evidence while others have provisional estimates. It also
demonstrates that the system must not invent three weakness tags if only
two are supported.

------------------------------------------------------------------------

## 17. Acceptance criteria

### Onboarding

-   [ ] Exactly five quick onboarding questions are defined.
-   [ ] The questions cover goal, deadline, daily minutes, native
    language and speaking comfort.
-   [ ] Self-reported comfort does not directly assign CEFR placement.
-   [ ] The onboarding experience targets the parent document's
    completion goals.

### Diagnostic test

-   [ ] The MVP diagnostic is designed around a three-minute target.
-   [ ] It includes spontaneous speaking evidence.
-   [ ] It includes direct listening evidence.
-   [ ] It collects grammar and vocabulary evidence from language use.
-   [ ] It includes a read-aloud or repeat task for word-level
    pronunciation indicators.
-   [ ] It includes a follow-up interaction task.
-   [ ] The test handles invalid audio and technical failures without
    penalizing the learner.

### Scoring

-   [ ] All seven competencies have descriptors.
-   [ ] Rubric and task versions are stored.
-   [ ] Missing evidence is distinct from low performance.
-   [ ] Pronunciation claims match the actual MVP technology.
-   [ ] Fluency is not reduced to speaking speed.
-   [ ] The system accepts valid alternative answers.

### Placement and confidence

-   [ ] Skill-specific estimates are retained.
-   [ ] Overall placement is provisional and evidence-based.
-   [ ] The MVP does not force below-range or above-range learners into
    A1 or B2.
-   [ ] Confidence is competency-specific.
-   [ ] Low-confidence results trigger further evidence collection.
-   [ ] No unvalidated numeric confidence or CEFR cutoff is hard-coded.

### Retakes and learning plan

-   [ ] Learners can retry failed tasks.
-   [ ] Retakes preserve prior attempts.
-   [ ] Alternate equivalent prompts can be used.
-   [ ] Results generate evidence-linked strength and weakness tags.
-   [ ] The initial four-week plan explains why activities are
    recommended.

### Validation and privacy

-   [ ] Placement is evaluated against two-teacher ratings.
-   [ ] Results are reviewed by level, first language and device tier.
-   [ ] The 80% within-one-band target is measured before being claimed.
-   [ ] Assessment runs locally under the MVP architecture.
-   [ ] Audio and transcripts are not uploaded in the MVP.

------------------------------------------------------------------------

## 18. Decisions requiring product-owner approval

  -----------------------------------------------------------------------
  Decision                Proposed baseline       Status
  ----------------------- ----------------------- -----------------------
  Onboarding questions    Five: goal, deadline,   Parent requirement;
                          daily minutes, native   exact wording proposed
                          language, comfort       

  Diagnostic duration     Approximately 3 minutes Parent requirement

  Diagnostic tasks        Five short tasks        Proposed

  Assessment skills       Seven competencies      Proposed, aligned with
                                                  learning framework

  Standalone              No long separate tests  Proposed
  grammar/vocabulary      in onboarding; infer    
  tests                   from language use and   
                          short controlled items  

  MVP placement range     A1--B2, with            Parent requirement
                          below/above range flags interpreted
                                                  conservatively

  Common scoring scale    0--4 analytic rubric    Proposed

  Pronunciation           Word-level,             Parent architecture
                          provisional, ASR-based  constraint
                          indicators              

  Phoneme-level           Phase 2                 Parent requirement
  pronunciation                                   

  Fluency                 Multi-indicator rubric; Proposed
                          not speed-only          

  Confidence              Competency-specific     Proposed
                          categorical confidence  

  Retakes                 Retry failed tasks;     Proposed
                          preserve attempts; full 
                          retake allowed          

  Weakness tags           Evidence-linked; three  Parent requirement
                          or more only when       interpreted
                          supported               conservatively

  Overall level           Descriptor-based,       Open pending validation
  aggregation             teacher-calibrated, not 
                          simple average          

  CEFR score boundaries   Calibrate using         Open
                          teacher-rated data      

  Confidence weights and  Calibrate; no arbitrary Open
  thresholds              percentage              

  Retake cooldown         No restriction for      Open
                          technical failures;     
                          general frequency       
                          policy open             
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 19. Instructions to AI coding agents

Before implementing diagnostic assessment or learner placement:

1.  Read this document and the parent Product & Engineering
    Documentation Pack.
2.  Inspect the current repository, assessment flow, local database and
    speech runtime.
3.  Report existing functionality before proposing changes.
4.  Preserve the five-question onboarding and three-minute spoken test
    requirements unless explicitly changed.
5.  Preserve Android-first, offline-first, on-device inference and local
    audio handling.
6.  Do not add server-side audio processing or cloud transcription to
    the MVP without approval.
7.  Keep seven competency estimates separate.
8.  Do not equate a rubric score directly with a CEFR level.
9.  Do not invent cutoffs, weights or confidence percentages.
10. Do not claim phoneme-level pronunciation analysis from
    speech-to-text.
11. Treat unusable audio as missing evidence, not poor English.
12. Keep teacher-reviewed and AI-generated scores distinguishable.
13. Version tasks, rubrics, models and placement policies.
14. Preserve previous assessment attempts and progression history.
15. Validate all structured AI outputs against schemas and deterministic
    domain rules.
16. Write tests for task failure, confidence handling, skill-profile
    separation, retakes and placement boundaries.
17. If a required decision is OPEN, keep it configurable or request
    product-owner approval.
18. Document any change that affects placement, learner outcomes or
    privacy.

### Required agent report

For any implementation task, report:

-   relevant specification sections;
-   current repository implementation;
-   gap analysis;
-   proposed implementation;
-   files and data models affected;
-   device/offline impact;
-   scoring and privacy implications;
-   tests and acceptance criteria;
-   unresolved product decisions.

------------------------------------------------------------------------

## 20. Next specifications

This diagnostic specification should be followed by:

1.  `ASSESSMENT-TASK-BANK.md` --- exact prompt scripts, audio assets,
    task variants and answer/evaluation guidance.
2.  `COMPETENCY-RUBRICS-AND-CEFR-MAPPING.md` --- detailed descriptor
    mapping and teacher anchor performances.
3.  `PLACEMENT-CALIBRATION-AND-VALIDATION.md` --- teacher study, sample
    design, agreement measures and calibrated boundaries.
4.  `MASTERY-AND-PROGRESSION-POLICY.md` --- how ongoing evidence changes
    competency estimates and progression.
5.  `FOUR-WEEK-LEARNING-PLAN-SPEC.md` --- how placement results produce
    a personalized plan.

These documents refine this specification and must remain consistent
with the parent product document.

------------------------------------------------------------------------

**End of document**

**Status:** Proposed diagnostic and placement baseline. The five
onboarding answers, three-minute test, MVP placement range and privacy
constraints come from the parent Product & Engineering Documentation
Pack. Task sequence, rubrics, confidence policy and detailed scoring
behaviour require product-owner approval and validation before
production placement decisions are enabled.
