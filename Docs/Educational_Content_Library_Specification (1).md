# SpeakBuddy — Educational Content Library Specification

**Document ID:** SB-CONTENT-001  
**Version:** 0.1  
**Status:** Proposed for review and approval  
**Scope:** MVP content system, with explicit Phase 2 and Phase 3 boundaries  
**Primary platform:** Android-first, offline-first  
**Parent source:** *Speak Buddy — Product & Engineering Documentation Pack*, Draft v0.1, 24 November 2026  
**Related specifications:**
- Learning System Specification
- Learning Methodology & CEFR Curriculum Specification
- Diagnostic Assessment & Learner Placement Specification

---

## 1. Purpose

This document defines how SpeakBuddy's educational content is selected, authored, structured, reviewed, licensed, imported, versioned, delivered offline and corrected.

It covers:

1. Vocabulary
2. Word meanings and lexical metadata
3. Phrases, expressions and collocations
4. Grammar topics and explanations
5. Pronunciation content
6. Listening content
7. Real-world conversations
8. Speaking tasks
9. Exercises
10. Assessments and evaluation rubrics
11. Lesson dialogues
12. Content references, licensing and editorial governance
13. Import, storage, packaging and update formats

The objective is to create a dependable learning-content system that supports the MVP without requiring a network connection after the required packs have been downloaded.

## 2. Authority and requirement language

The parent Product & Engineering Documentation Pack is authoritative. This specification elaborates its content requirements and must not silently override them.

Requirement labels:

- **[PARENT]** Explicitly established in the parent documentation.
- **[PROPOSED]** A concrete recommendation in this specification, awaiting owner approval.
- **[OPEN]** Requires a product, academic, legal or engineering decision.
- **[PHASE 2]** Not part of MVP.
- **[PHASE 3]** Not part of MVP or Phase 2.

Words such as MUST, MUST NOT, SHOULD and MAY describe implementation requirements only after this document is approved. Proposed numerical values are planning targets, not validated educational standards.

## 3. Product constraints inherited from the parent document

| Area | Existing product decision |
|---|---|
| Primary learner | False beginners: studied English but have weak spoken confidence |
| Secondary learner | Regional-medium starters; Hindi-first help |
| MVP vocabulary | 3,000-word vocabulary system |
| Learning framework | CEFR-aligned; MVP placement estimates A1–B2 |
| Lesson activities | Repeat, read aloud, sentence completion, quick-fire Q&A, listen-and-pick, guided dialogue |
| AI Talk | Free talk and role-play; A1–A2 tutor replies should be 1–2 short sentences |
| Pronunciation MVP | Word-level feedback based on speech recognition timestamps/confidence and expected text |
| Pronunciation Phase 2 | Phoneme-level analysis |
| Offline | Every MVP feature works in airplane mode after relevant packs are downloaded |
| AI execution | On learner's device; no server-side AI in MVP |
| Audio privacy | Audio does not leave the device |
| Content delivery | Static manifest and downloadable packs; resumable download and SHA-256 verification |
| Help language | Human-written Hindi explanations stored with lessons; more languages are not MVP scope |
| Adaptation | Deterministic progression and adaptive decisions; generation only where flexibility is needed |

**Important:** The MVP must not claim accent reduction or native-like pronunciation. The objective is intelligibility and successful communication.

## 4. Content architecture

### 4.1 Content hierarchy

Use a consistent hierarchy:

```text
Curriculum
└── CEFR Level
    └── Module
        └── Unit
            └── Lesson
                ├── Learning outcomes
                ├── Vocabulary references
                ├── Phrase references
                ├── Grammar references
                ├── Pronunciation focus
                ├── Listening assets
                ├── Dialogue assets
                ├── Speaking tasks
                ├── Exercises
                └── Assessment criteria
```

Content records are reusable entities. A word, phrase, grammar topic, audio asset or dialogue should be authored once and referenced by IDs from lessons. Do not duplicate the same word definition or audio transcript in every lesson.

### 4.2 Content entity types

| Entity | Purpose | MVP |
|---|---|---|
| `vocabulary_entry` | A lexical item and its learner-facing information | Yes |
| `word_sense` | One distinct meaning/use of a word | Yes |
| `word_form` | Inflection or derivation related to a headword | Yes |
| `example_sentence` | Contextualized usage example | Yes |
| `phrase_entry` | Common phrase, expression or collocation | Yes |
| `grammar_topic` | A teachable grammar concept | Yes |
| `pronunciation_item` | Word-level pronunciation and accepted variants | Yes |
| `minimal_pair_set` | Contrast practice for sounds | Limited, curated MVP use; phoneme analysis is Phase 2 |
| `listening_item` | Audio, transcript, level and comprehension questions | Yes |
| `conversation_scenario` | Real-world practice situation and role constraints | Yes |
| `dialogue` | Authored example exchange | Yes |
| `speaking_task` | Prompt, expected evidence and evaluation criteria | Yes |
| `exercise` | A structured learner activity | Yes |
| `assessment` | A group of tasks with scoring rules | Yes |
| `audio_asset` | Reusable local audio file and metadata | Yes |
| `content_source` | Provenance and licensing record | Yes |
| `content_revision` | Version and correction history | Yes |

## 5. CEFR coverage and content release strategy

### 5.1 Level coverage

The curriculum specification proposes the following 3,000-word allocation. These allocations are **proposed planning values**, not CEFR-prescribed vocabulary counts.

| Level | Proposed words | Product role |
|---|---:|---|
| Pre-A1 | 200 | Essential survival language and foundations |
| A1 | 400 | Basic everyday communication |
| A2 | 600 | Routine exchanges and familiar situations |
| B1 | 800 | Independent communication and connected speech |
| B2 | 1,000 | More precise and flexible communication |
| **Total** | **3,000** | MVP core vocabulary system |

The parent MVP placement test estimates A1–B2. Pre-A1 content is still required to support beginners who need foundational learning, but the diagnostic must not force a learner into A1 if evidence indicates a lower level.

C1 and C2 are outside the initial 3,000-word MVP allocation. They may be added as later content packs; do not inflate the MVP word count by mixing advanced optional content into the initial 3,000.

### 5.2 Release sequencing

**[PROPOSED]** Build and QA content in this order:

1. Pre-A1 and A1 core content
2. A2 core content
3. B1 core content
4. B2 core content
5. Enrichment and alternate practice variants

This order supports the primary false-beginner and secondary beginner segments. It does not mean B1/B2 content should be omitted from the initial architecture.

### 5.3 Word selection principles

Each candidate word SHOULD be evaluated for:

- Frequency in contemporary spoken English.
- Usefulness in everyday communication in India and internationally.
- Relevance to the learner's goals (daily life, education, workplace, interviews).
- Learnability and suitability for the proposed CEFR band.
- Reusability across multiple scenarios.
- Value for building phrases and sentence patterns.
- Distinctness from words already selected.
- Suitability for clear, teachable example sentences.

Do not select words solely because they appear in a frequency list. A frequency list is evidence, not the curriculum.

**[PROPOSED] Selection scoring:** rank candidate words using a documented editorial rubric with frequency, communicative usefulness, learner relevance, level fit and coverage. The exact weights and inclusion threshold remain open until teachers and linguists test a pilot list.

### 5.4 Word-list quality rules

- Store one canonical headword per lexical entry.
- Do not count inflected forms as separate headwords unless they have a separate lexical identity and teaching value.
- Distinguish homographs with different meanings or grammatical roles using separate senses.
- Record regional or register labels where they materially affect usage.
- Include common, useful irregular forms.
- Avoid obscure, archaic, offensive or low-value vocabulary in the core list unless there is a specific educational reason.
- Avoid duplicate entries caused by spelling, capitalization or punctuation differences.
- Do not treat every possible derived form as a separate vocabulary target.
- Record why an item is included and which learning outcome it supports.

## 6. Vocabulary entry and word meaning standard

### 6.1 Required fields

Each vocabulary entry MUST include:

| Field | Required | Description |
|---|---|---|
| `id` | Yes | Stable unique ID; never derived from display text alone |
| `lemma` | Yes | Canonical headword |
| `part_of_speech` | Yes | Noun, verb, adjective, adverb, preposition, etc. |
| `cefr_level` | Yes | Pre-A1, A1, A2, B1 or B2 |
| `frequency_band` | Recommended | Internal frequency category and source |
| `topic_tags` | Yes | Everyday life, education, work, travel, health, etc. |
| `senses` | Yes | One or more meaning records |
| `forms` | Recommended | Relevant inflections/derivations |
| `pronunciation` | Yes | IPA and locale/variety metadata, subject to linguistic review |
| `register` | Recommended | Neutral, formal, informal, slang, technical |
| `usage_labels` | Recommended | Countable, uncountable, transitive, intransitive, etc. |
| `source_refs` | Yes | Provenance for factual lexical information |
| `review_status` | Yes | Draft, reviewed, approved, deprecated |
| `content_version` | Yes | Revision identifier |

### 6.2 Word sense fields

Each sense MUST be independently representable:

- `sense_id`
- `definition_en`
- `definition_hi` for MVP Hindi support
- `simple_explanation_en` where useful
- `usage_note`
- `domain_or_register`
- `example_sentence_ids`
- `sense_order`
- `review_status`

Definitions SHOULD:

- Use simpler language than the target word whenever possible.
- Explain the meaning, not merely substitute a near-synonym.
- Avoid circular definitions.
- Avoid introducing several unknown words.
- Be appropriate to the learner's level.
- Distinguish meanings that learners are likely to confuse.
- Use Hindi support to clarify meaning, not to replace English exposure.

For multiple meanings, teach the most useful and level-appropriate sense first. Additional senses can be introduced when they have a clear learning purpose. Do not overwhelm a beginner with every dictionary sense.

### 6.3 Word forms

Store forms as structured records, not as a comma-separated text field.

Examples of form categories:

- noun plural;
- verb base, third-person singular, past, past participle, -ing form;
- adjective comparative and superlative;
- common derivational form where useful.

Do not show all forms automatically. The lesson should expose only forms relevant to its learning objective.

### 6.4 Example sentence standard

Each example should:

- Demonstrate the target sense accurately.
- Sound natural in contemporary English.
- Be short and comprehensible at the assigned level.
- Use realistic contexts.
- Avoid unnecessary idioms or advanced grammar in beginner examples.
- Avoid stereotypes, sensitive personal assumptions and culturally narrow examples.
- Avoid reusing a sentence with only the target word swapped if that produces unnatural language.

**[PROPOSED]** Provide at least two reviewed examples for high-priority words: one simple, one contextual. Final example counts per word remain an editorial and production decision.

## 7. Phrases, expressions and collocations

### 7.1 What to include

The phrase library should cover:

1. Functional expressions: asking for help, clarification, permission and directions.
2. Conversation management: starting, continuing, interrupting politely and ending a conversation.
3. Everyday chunks: making plans, shopping, transport, food and daily routines.
4. Collocations: common verb–noun, adjective–noun and adverb–adjective combinations.
5. Sentence frames: reusable structures for expressing needs, opinions, reasons and experiences.
6. Polite requests and responses.
7. Common phrasal verbs where they are appropriate to the learner's level.
8. Common idiomatic expressions only when useful and teachable.

### 7.2 Phrase metadata

Each phrase record SHOULD include:

- `id`
- `text`
- `phrase_type`
- `cefr_level`
- `meaning_en`
- `meaning_hi`
- `register`
- `situation_tags`
- `example_dialogue_ids`
- `accepted_variants`
- `pronunciation_reference`
- `source_refs`
- `review_status`

Do not label a phrase as a collocation, idiom or phrasal verb without linguistic review.

### 7.3 Phrase quality rules

- Prioritize high-utility chunks learners can reuse.
- Teach phrases in context rather than as isolated translations.
- Include register and politeness notes where necessary.
- Distinguish grammatically interchangeable variants from context-specific alternatives.
- Do not teach unnatural literal translations from Hindi.
- Mark expressions that are region-specific or informal.
- Do not present slang as universally appropriate English.

**[PROPOSED]** The related curriculum specification proposes a 1,200-record phrase library. This is a planning target and must be validated for duplication, coverage and authoring capacity before it becomes a release requirement.

## 8. Grammar topic library

### 8.1 Grammar content model

Each grammar topic MUST contain:

- `id`
- `title`
- `cefr_level`
- `learning_outcomes`
- `form_pattern`
- `meaning_and_use`
- `simple_explanation_en`
- `explanation_hi`
- `positive_examples`
- `negative_examples` where relevant
- `question_examples` where relevant
- `common_learner_errors`
- `correction_guidance`
- `practice_exercise_ids`
- `prerequisite_topic_ids`
- `source_refs`
- `review_status`

### 8.2 Proposed grammar coverage map

This is a curriculum planning inventory, not a claim that CEFR assigns every grammar item to one universal level. Teachers must validate the final sequencing.

| Level | Proposed grammar scope |
|---|---|
| Pre-A1 | Basic word order; subject pronouns; be in simple statements; basic articles; singular/plural; this/that; basic imperatives; simple question words |
| A1 | Present simple; present continuous; have/has; there is/there are; basic prepositions of place/time; possessives; can/can't; basic countable/uncountable nouns; basic adverbs of frequency; yes/no and wh-questions |
| A2 | Past simple; future with going to and will in common uses; present continuous for arrangements; comparatives/superlatives; quantifiers; object pronouns; should/must/have to; basic conjunctions; present perfect introduction; common phrasal verbs |
| B1 | Present perfect vs past simple; past continuous; first and second conditional; relative clauses; passive introduction; reported speech introduction; gerunds and infinitives; modals of possibility/advice/obligation; discourse linkers; question tags |
| B2 | Narrative tense control; passive forms across common tenses; reported speech and reporting verbs; conditionals and mixed patterns where appropriate; modal perfect forms; defining/non-defining relative clauses; participle clauses where useful; complex linking and hedging; emphasis and inversion only where pedagogically justified |

The grammar inventory MUST be expanded into atomic topics. For example, “past simple” should be decomposed into affirmative, negative, yes/no questions, wh-questions, regular spelling/pronunciation, common irregular verbs, and communicative use where these require separate instruction or assessment.

### 8.3 Teaching sequence

A grammar lesson SHOULD follow:

1. Meaningful context.
2. Learner notices a pattern.
3. Short explanation and form.
4. Model examples.
5. Controlled practice.
6. Guided speaking use.
7. Communicative task.
8. Feedback and retrieval review.

Avoid grammar-first lessons that do not result in spoken use.

### 8.4 Grammar correction policy

- Correct only errors that affect the lesson objective or meaning.
- Preserve understandable learner communication.
- At most one correction per AI tutor turn, consistent with the parent architecture.
- Prefer a natural recast before an explicit explanation.
- Store repeated error tags for adaptive review.
- Do not label acceptable regional English variation as an error.
- Avoid false corrections. Grammar checks require teacher-reviewed regression examples.

## 9. Pronunciation content

### 9.1 MVP boundary

MVP pronunciation feedback is word-level. It uses speech-to-text word timestamps/confidence and compares learner output with expected text and accepted variants.

MVP MUST NOT claim phoneme-level diagnosis, exact accent scoring or reliable phonetic error localization.

### 9.2 Pronunciation reference fields

A pronunciation record SHOULD contain:

- `id`
- `lexical_entry_id` or `phrase_entry_id`
- `ipa`
- `language`
- `locale_or_variety`
- `syllable_count`
- `primary_stress_position`
- `accepted_variants`
- `audio_asset_ids`
- `teacher_review_status`
- `source_refs`

Use IPA consistently and identify the reference variety. Do not mix IPA conventions without declaring the convention.

### 9.3 Accent and intelligibility policy

- Teach clear, intelligible English, not imitation of one prestige accent.
- Accept common, intelligible Indian English variants where linguistically appropriate.
- Distinguish a genuine contrast that changes meaning from predictable accent variation.
- Avoid shaming language such as “bad accent”.
- Provide actionable feedback: stress, syllable count, final consonant, vowel contrast, or word recognition where evidence supports it.
- If ASR confidence is low, ask the learner to repeat; do not invent a pronunciation diagnosis.

### 9.4 IPA sounds and minimal pairs

**[PROPOSED]** Create a reviewed sound inventory for the English varieties used in the app. Organize by:

- vowel contrasts;
- consonant contrasts;
- consonant clusters;
- word-final consonants;
- syllable structure;
- lexical stress;
- sentence stress and rhythm;
- connected speech features.

Minimal pairs should be included only where the contrast is relevant and the examples are valid in the selected English variety. A minimal-pair item needs two real words, audio for both, a clear contrast label for internal use, and a learner task. Do not generate pairs mechanically from phoneme substitutions.

### 9.5 Phase 2

Phoneme-level CTC alignment and Goodness-of-Pronunciation scoring are Phase 2. The parent document requires calibration against teacher ratings and proposes correlation of at least 0.6 as a provisional gate. This specification does not authorize implementing that system in MVP.

## 10. Listening library

### 10.1 Listening categories

The MVP listening library SHOULD include:

- short everyday exchanges;
- instructions and requests;
- announcements and practical information;
- short personal accounts;
- simple descriptions;
- question-and-answer exchanges;
- guided dialogues linked to lesson themes.

### 10.2 Listening item metadata

Each listening item MUST include:

- `id`
- `title`
- `cefr_level`
- `audio_asset_id`
- `transcript`
- `speaker_count`
- `speaker_voice_ids`
- `speech_rate_profile`
- `topic_tags`
- `target_vocabulary_ids`
- `target_phrase_ids`
- `question_ids`
- `duration_ms`
- `transcript_visibility_policy`
- `source_and_license`
- `review_status`

Questions SHOULD have an answer key and an explanation for the correct answer. Distractors must be plausible but unambiguous.

### 10.3 Accent policy

**[PROPOSED]** Begin with clear, learner-friendly English voices and gradually expose learners to a controlled range of English accents. The MVP must not imply that one accent is the only correct English.

Accent inventory, voice providers, speaker count and accent progression remain **[OPEN]**. Any voice/audio asset must have a commercial-use license covering the actual recording or generated voice terms.

### 10.4 Audio quality

- Speech must be intelligible on budget phone speakers and low-cost earphones.
- Avoid background music under instructional speech unless it serves a defined task.
- Normalize audio consistently without clipping.
- Keep file formats and bitrates suitable for mobile downloads.
- Store audio duration, sample rate, channel count and checksum.
- Provide a transcript for accessibility and fallback.
- Include audio playback speed options if supported by the player without materially distorting speech.

## 11. Real-world conversation scenarios

### 11.1 MVP scenario domains

The initial scenario bank SHOULD prioritize:

1. Introducing yourself.
2. Meeting someone and making small talk.
3. Classroom and college communication.
4. Asking for help or clarification.
5. Shopping and paying.
6. Ordering food.
7. Asking for and giving directions.
8. Public transport and travel.
9. Phone calls and appointments.
10. Daily routines and plans.
11. Talking about interests and experiences.
12. Basic workplace communication.
13. Interview introductions and common beginner questions.
14. Explaining a simple problem.
15. Making, accepting and declining invitations.

### 11.2 Scenario record

Each scenario SHOULD contain:

- `id`
- `title`
- `cefr_level_range`
- `learning_objectives`
- `setting`
- `learner_role`
- `tutor_role`
- `task_goal`
- `required_communicative_moves`
- `target_vocabulary_ids`
- `target_phrase_ids`
- `grammar_focus_ids`
- `opening_prompt`
- `branch_rules`
- `fallback_dialogue_id`
- `success_criteria`
- `safety_notes`
- `review_status`

### 11.3 AI role-play constraints

- Keep the role and task clear.
- Keep language within the learner's level.
- At A1–A2, use short tutor turns, normally one or two short sentences.
- Do not make success depend on one exact memorized sentence.
- Accept semantically valid alternatives.
- Ask a clarifying question when the learner's meaning is unclear.
- Provide a scripted fallback for every MVP scenario.
- Do not ask learners to reveal private or sensitive personal information.
- Do not create scenarios that require real transactions or claim that the app has performed an action.

## 12. Speaking task library

### 12.1 MVP task families

Speaking tasks must map to the parent lesson activities and diagnostic competencies.

| Task family | Example learner action | Evidence captured |
|---|---|---|
| Repeat | Repeat a word, phrase or sentence | Recognition, target-word production |
| Read aloud | Read a short, level-appropriate prompt | Word recognition and intelligibility indicators |
| Sentence completion | Complete a spoken sentence | Grammar and vocabulary in context |
| Quick-fire Q&A | Answer short questions | Comprehension, response relevance and fluency |
| Guided dialogue | Take a role in a structured exchange | Interaction and functional language |
| Free response | Describe, explain or narrate | Fluency, vocabulary, grammar and coherence |
| Role-play | Achieve a communicative goal in a scenario | Task completion and interaction |

### 12.2 Task metadata

Each task MUST include:

- `id`
- `task_type`
- `cefr_level`
- `prompt_text`
- `prompt_audio_asset_id` where applicable
- `expected_response_guidance`
- `accepted_response_patterns` where applicable
- `target_vocabulary_ids`
- `target_phrase_ids`
- `target_grammar_ids`
- `time_limit_seconds` where relevant
- `retry_policy`
- `evaluation_rubric_id`
- `accessibility_fallback`
- `review_status`

### 12.3 Evaluation principles

- Do not score fluency using speaking speed alone.
- Do not treat silence caused by ASR failure as proof of low ability.
- Separate task completion, language accuracy, intelligibility and confidence.
- Accept multiple correct answers.
- A pronunciation score must not be inferred from grammar correctness.
- Do not use one total score as the only representation of learner ability.
- Preserve evidence and confidence for each assessed competency.

## 13. Exercise library and difficulty progression

### 13.1 Exercise types

The MVP exercise engine SHOULD support:

- listen and select;
- word-to-meaning matching;
- phrase-to-situation matching;
- sentence completion;
- reorder words into a sentence;
- choose the correct response;
- identify a grammar pattern in context;
- repeat after listening;
- read aloud;
- guided spoken response;
- short dialogue completion;
- retrieval review of previously learned vocabulary and phrases.

New exercise types should not be added without an explicit learning purpose and a scoring/evaluation definition.

### 13.2 Difficulty dimensions

Difficulty SHOULD be controlled through explicit attributes:

- lexical difficulty;
- grammatical complexity;
- utterance length;
- speech rate;
- number of speakers;
- context familiarity;
- response openness;
- memory load;
- number of steps;
- support level (model, hint, sentence frame, independent).

Do not use a single vague “easy/medium/hard” field as the only difficulty model.

### 13.3 Progression

A recommended progression is:

1. Recognition with strong support.
2. Controlled selection or completion.
3. Repetition and modeled production.
4. Guided spoken production.
5. Independent spoken response.
6. Transfer to a new scenario.

The adaptive engine should select tasks based on observed evidence, not merely on lesson completion.

## 14. Assessments and evaluation rubrics

### 14.1 Assessment categories

- Diagnostic placement: the three-minute spoken test defined in the Diagnostic Assessment Specification.
- Formative checks: short checks during lessons.
- Unit checks: evidence across the unit's learning outcomes.
- Review checks: spaced retrieval of vocabulary, phrases and grammar.
- Weekly progress assessment: evidence used for the four-week plan and adaptive re-planning.

### 14.2 Competencies

Assess evidence separately for:

1. Listening comprehension.
2. Speaking fluency.
3. Pronunciation/intelligibility.
4. Grammar in use.
5. Vocabulary.
6. Interaction.
7. Discourse/coherence.

Use the diagnostic specification's analytic rubric and confidence principles. Do not invent a direct arithmetic conversion from exercise points to a CEFR level.

### 14.3 Assessment record

An assessment definition SHOULD include:

- `id`
- `assessment_type`
- `cefr_level_or_range`
- `competency_ids`
- `task_ids`
- `time_budget_seconds`
- `scoring_rubric_id`
- `pass_or_mastery_policy_ref`
- `retry_policy`
- `evidence_requirements`
- `version`
- `review_status`

### 14.4 Rubric governance

Rubrics must define observable evidence and examples of performance. Each rubric requires review by qualified English teachers. Diagnostic placement mapping must be validated against two-teacher ratings as specified by the parent document.

The parent target of 80% of placement results within one CEFR band of two teachers is provisional until measured. Do not present it as achieved.

## 15. Lesson dialogue library

Dialogues are authored instructional content, not unrestricted generated text.

Each dialogue SHOULD include:

- `id`
- `title`
- `cefr_level`
- `scenario_id`
- `learning_objectives`
- `turns`
- `target_vocabulary_ids`
- `target_phrase_ids`
- `target_grammar_ids`
- `audio_asset_ids`
- `comprehension_questions`
- `practice_variants`
- `source_refs`
- `review_status`

A turn should identify the speaker, text, optional audio, and optional teaching annotation.

Dialogues SHOULD:

- Sound natural when read aloud.
- Reflect the stated relationship and situation.
- Use target language appropriate to the level.
- Include useful turn-taking, not just isolated textbook sentences.
- Avoid stereotypes and unnatural textbook phrasing.
- Include accepted alternative responses where appropriate.
- Be short enough for the intended learner and activity.

AI-generated dialogue drafts must be reviewed before being included in a released pack. Runtime AI dialogue must be constrained by the tutor policy and have a scripted fallback.

## 16. Reference sources and source selection policy

### 16.1 Reference categories

Use sources for different purposes; do not treat one source as authoritative for every content type.

| Reference category | Suitable purpose | Examples to evaluate |
|---|---|---|
| Learner dictionary | Definitions, usage, word forms, examples | Oxford Learner's Dictionaries; Cambridge Dictionary; Longman Dictionary of Contemporary English |
| Corpus/frequency resource | Frequency and authentic usage evidence | COCA; BNC; other appropriately licensed spoken-English corpora |
| CEFR reference | Communicative descriptors and level alignment | Council of Europe CEFR Companion Volume |
| Grammar reference | Grammar explanations and terminology | Reputable learner grammar references and teacher-authored syllabus |
| Pronunciation reference | IPA, lexical stress and accepted variants | Reputable learner dictionaries and phonetics references |
| Speech/audio datasets | Model evaluation, not automatically lesson content | Common Voice, Svarah and other datasets after license review |
| Internal learner research | Indian learner needs and error patterns | Consenting, ethically collected and teacher-labelled research set |

These are candidate references, not approved content licenses. Before use, verify the exact edition, content, terms, attribution obligations, redistribution rights and commercial-use permissions.

### 16.2 Source hierarchy

**[PROPOSED]**

1. Primary linguistic reference with clear provenance.
2. Secondary independent reference for disputed or ambiguous items.
3. Teacher/linguist adjudication for conflicts.
4. Internal usage evidence from consented learner research, where relevant.

A dictionary entry is not automatically licensed for copying into a commercial app. Facts such as a word's spelling or grammatical category may be treated differently from protected dictionary definitions, example sentences, audio and editorial selection. Obtain legal review rather than assuming that attribution alone grants reuse rights.

### 16.3 Content originality policy

**[PROPOSED]** Prefer original SpeakBuddy definitions, Hindi explanations, examples, dialogues, prompts and exercises, written from verified linguistic facts. This gives the product control over level, tone and pedagogy and reduces dependence on redistributing third-party expressive content.

Reference sources should inform and verify the work; do not copy proprietary definitions or examples unless a license explicitly permits the intended commercial redistribution.

## 17. Licensing and commercial-use controls

Every external asset or source used in a release MUST have a recorded rights assessment.

Record:

- source/provider;
- exact resource or asset identifier;
- author/creator where known;
- license name and version;
- license URL or archived license evidence;
- commercial use permitted: yes/no/unclear;
- modification permitted: yes/no/unclear;
- redistribution permitted: yes/no/unclear;
- attribution requirement;
- share-alike or derivative obligations;
- model/voice/dataset restrictions;
- date checked;
- reviewer and approval;
- affected content IDs.

**Release rule:** if commercial-use permission or redistribution rights are unclear, the item MUST NOT ship in a commercial pack until resolved by the designated reviewer/legal advisor.

Specific checks:

- Dictionary definitions, example sentences and pronunciation audio may have separate rights.
- A model's license does not automatically cover the voice dataset or generated voice terms.
- A public dataset may have speaker consent, privacy or redistribution restrictions.
- Stock audio, music and illustrations require asset-specific rights.
- Open-source software licenses and educational content licenses are separate reviews.
- Preserve required notices and attribution in the app or license bundle.

## 18. Editorial governance and quality assurance

### 18.1 Roles

**[PROPOSED]** Establish these responsibilities. One person may hold multiple roles in a small team, but the approval steps must remain explicit.

| Role | Responsibility |
|---|---|
| Content owner / product owner | Scope, prioritization, release decision |
| English language lead | Linguistic correctness and usage |
| CEFR/curriculum reviewer | Level fit, outcomes and progression |
| Hindi language reviewer | Accuracy and clarity of Hindi explanations |
| Pronunciation reviewer | IPA, stress, variants and audio quality |
| Audio producer/reviewer | Recording or voice asset quality and rights |
| QA/editorial operator | Schema validation, duplicate checks and regression |
| Legal/licensing reviewer | Commercial rights and attribution |
| Engineering owner | Import, packaging, versioning and offline behavior |

### 18.2 Approval workflow

```text
Proposed
  → Drafted
  → Linguistically reviewed
  → Level and pedagogy reviewed
  → Hindi reviewed (where applicable)
  → Licensing cleared
  → Schema and automated QA passed
  → Approved for release
  → Published in content pack
```

An item may skip a review stage only if the content owner records why the stage is not applicable. The licensing stage cannot be skipped for externally sourced material.

### 18.3 Review checklist

For every item, verify:

- spelling and grammar;
- definition accuracy;
- naturalness and register;
- CEFR suitability;
- Hindi explanation accuracy where applicable;
- example validity;
- pronunciation and IPA accuracy where applicable;
- audio/transcript alignment;
- question and answer-key correctness;
- accepted alternatives;
- cultural neutrality and learner safety;
- license/provenance completeness;
- schema validity and unique IDs.

### 18.4 Content error reporting and correction

Every released record must be traceable to a version.

Correction process:

1. Capture the content ID, current version, error category and evidence.
2. Set a severity: critical (misleading/incorrect instruction), major (wrong answer, meaning, pronunciation or rights issue), minor (typo/formatting).
3. Triage by the content owner.
4. Assign the appropriate reviewer.
5. Correct the source record and increment its revision.
6. Run automated validation and affected lesson regression tests.
7. Publish a new content-pack version.
8. Retain the prior revision for audit and rollback.
9. Ensure offline clients can receive the correction through the manifest when they next connect.

If a content error creates a safety, legal or materially misleading issue, mark the affected content as withdrawn in the next available manifest and prevent new downloads. Already-downloaded clients must receive a tombstone/withdrawal instruction when they reconnect; do not assume an offline device can be remotely corrected.

## 19. Content import and authoring format

### 19.1 Recommended format

**[PROPOSED] Use JSON as the canonical content interchange and runtime format.**

CSV is useful for bulk editorial work on flat tables, but it is not suitable as the canonical representation for nested word senses, examples, accepted variants, dialogue turns, rubric criteria and linked assets.

An admin editor can be built later as a user interface over the same schema. It must not create a second, incompatible content model.

| Format | Use | Decision |
|---|---|---|
| JSON | Canonical structured content, validation, pack generation and app runtime | Recommended canonical format |
| CSV | Bulk editing/import of flat tables such as headwords or phrase lists | Optional editorial convenience |
| Admin editor | Human-friendly creation, review and approval workflow | Later interface; same underlying schema |

### 19.2 Import pipeline

```text
Authoring files / Admin editor
          ↓
Schema validation
          ↓
ID, duplicate and reference validation
          ↓
Linguistic / editorial approval checks
          ↓
License and provenance checks
          ↓
Audio and asset integrity checks
          ↓
Content build and pack manifest generation
          ↓
Pack version + SHA-256
          ↓
Release / rollback
```

### 19.3 Validation rules

The import pipeline MUST reject:

- missing required fields;
- duplicate stable IDs;
- invalid CEFR labels;
- references to missing words, phrases, tasks or assets;
- malformed IPA fields where IPA is required;
- unsupported locale values;
- missing source/provenance records;
- unapproved or license-blocked content;
- dialogue turns without valid speaker and text;
- assessment questions without answer keys where required;
- audio references with missing files or checksum mismatch;
- records marked approved while mandatory reviews remain incomplete.

Warnings (not necessarily hard failures) should include:

- unusually long beginner definitions;
- example sentences with vocabulary far above target level;
- near-duplicate examples;
- excessive number of senses for a beginner item;
- content gaps in a curriculum unit;
- unbalanced topic or part-of-speech distribution;
- repeated use of the same phrase in a narrow set of lessons.

### 19.4 Illustrative JSON record

This is a schema illustration, not approved final vocabulary content:

```json
{
  "schema_version": "1.0",
  "id": "vocab_example_0001",
  "lemma": "example",
  "part_of_speech": "noun",
  "cefr_level": "A1",
  "topic_tags": ["learning", "communication"],
  "senses": [
    {
      "sense_id": "vocab_example_0001_s1",
      "definition_en": "Something that helps explain an idea.",
      "definition_hi": "किसी विचार को समझाने में मदद करने वाली चीज़।",
      "usage_note": "Often used with give, show or provide.",
      "example_sentence_ids": ["sent_example_0001", "sent_example_0002"]
    }
  ],
  "forms": [],
  "pronunciation": {
    "ipa": "/ɪɡˈzɑːmpəl/",
    "locale": "en",
    "primary_stress_syllable": 2
  },
  "source_refs": ["source_internal_editorial_001"],
  "review": {
    "status": "draft",
    "linguistic": "pending",
    "level_fit": "pending",
    "hindi": "pending",
    "licensing": "not_applicable_original",
    "approved_by": []
  },
  "content_version": 1
}
```

The example demonstrates structure only. The IPA, definition and sentence should be checked against the selected reference variety and reviewed before any production use.

## 20. Offline content packs and versioning

### 20.1 Pack categories

**[PROPOSED]** Split packs by content function and learner need:

- `core_app_content`: essential UI strings and minimal learning content;
- `level_pre_a1`;
- `level_a1`;
- `level_a2`;
- `level_b1`;
- `level_b2`;
- `audio_listening_<level>`;
- `audio_dialogues_<level>`;
- `pronunciation_audio_<level>`;
- `help_hi`;
- optional future packs for additional help languages.

Exact pack granularity and size thresholds remain open until asset-size measurements are available.

### 20.2 Manifest compatibility

Content packs must follow the parent architecture's manifest requirements:

- schema version;
- pack ID and type;
- pack version;
- URL;
- size;
- SHA-256;
- minimum app version;
- minimum RAM where relevant;
- language metadata;
- dependencies.

Add content-specific metadata where useful:

- content schema version;
- curriculum version;
- CEFR level coverage;
- content revision range;
- release date;
- deprecated/replaced content IDs.

### 20.3 Update behavior

- Downloads must resume after interruption.
- Hash verification is mandatory before installation.
- Pack installation must be atomic.
- Existing valid packs must remain usable if an update fails.
- Keep a compatibility strategy for app versions that cannot read a new content schema.
- Do not require network access for a learner to use an already installed pack.
- A manifest update must not silently delete learner progress.
- Retain rollback capability for a faulty pack.

## 21. Content coverage and completeness reporting

The content pipeline SHOULD generate a report with:

- vocabulary count by CEFR level and part of speech;
- number of word senses and example sentences;
- phrase count by level and function;
- grammar topic coverage by level;
- listening items, minutes and question counts by level;
- scenario count by level and domain;
- speaking task count by type and competency;
- exercise count by type and difficulty;
- assessment coverage by competency;
- audio file count, duration, size and checksum status;
- content review completion;
- license clearance completion;
- duplicate and broken-reference counts.

Do not use raw record counts as proof of educational quality. Coverage reports must be interpreted alongside teacher review and learner testing.

## 22. Analytics and privacy boundaries

Content analytics may record local completion, attempts, scores, timing, error tags and content version as allowed by the parent data model.

For MVP:

- Audio remains on-device.
- Do not upload raw audio or transcripts.
- Telemetry is opt-in and limited to counts and timings, consistent with the parent architecture.
- Do not include personally identifying learner information in content records.
- Do not place private learner data inside shared content packs.
- Keep content metadata separate from learner progress data.

## 23. MVP acceptance criteria

The Educational Content Library is ready for MVP integration only when:

1. The initial 3,000-word list has been selected, deduplicated and approved.
2. Every released vocabulary entry has required metadata, at least one reviewed sense and provenance.
3. Word forms and multiple senses are represented structurally.
4. The initial phrase library has approved scope and no unresolved duplicate/rights issues.
5. Grammar topics are decomposed into teachable, level-reviewed units.
6. Pronunciation records declare IPA convention and locale/variety; MVP feedback remains word-level.
7. Listening items have valid audio, transcripts, questions and answer keys.
8. Every MVP role-play scenario has a scripted fallback.
9. Speaking tasks map to explicit competencies and rubrics.
10. Exercises have defined inputs, expected answers or evaluation rules, retries and difficulty attributes.
11. Assessments use reviewed rubrics and do not infer CEFR from an unvalidated total score.
12. Lesson dialogues are reviewed and level-appropriate.
13. Every external source and asset has a recorded rights decision.
14. Every release item has an explicit approval status.
15. JSON schema validation, reference checks, duplicate checks and asset checks pass.
16. Packs are versioned, hashed, install atomically and work offline.
17. Content corrections can be traced, reviewed, released and rolled back.
18. Content coverage reports can be generated by level and category.

## 24. Decisions requiring owner approval

The following are recommendations, not approved decisions:

| ID | Decision | Recommendation | Approval needed from |
|---|---|---|---|
| C-01 | Canonical import format | JSON; CSV as optional bulk-edit format; admin editor later | Product + Engineering |
| C-02 | Word allocation | Adopt proposed 200/400/600/800/1,000 distribution | Product + English lead |
| C-03 | Phrase library size | Treat 1,200 phrases as a planning target, validate workload and coverage | Product + English lead |
| C-04 | Definitions/examples | Original SpeakBuddy wording based on verified references | Product + Legal |
| C-05 | Reference sources | Evaluate learner dictionaries, CEFR reference and corpora listed above | English lead + Legal |
| C-06 | Accent policy | Intelligibility-first; multiple English varieties; no accent-shaming | Product + English lead |
| C-07 | Initial audio voices | Choose after device, clarity, licensing and learner tests | Product + Engineering + Legal |
| C-08 | Grammar inventory | Approve proposed level map and expand to atomic topics | Curriculum reviewer |
| C-09 | Editorial ownership | Assign named people to content owner and review roles | Product owner |
| C-10 | Admin authoring UI | Start with validated JSON/CSV pipeline; add editor when needed | Product + Engineering |
| C-11 | Pack granularity | Level-based packs with separate audio packs, subject to size tests | Engineering |
| C-12 | Release policy | No content ships without required review and licensing clearance | Product + Legal |

## 25. Work remaining after this specification

This document defines the system and production rules. The following content deliverables still need to be produced as separate, reviewable assets:

1. **Vocabulary Master v1:** the actual 3,000 headwords, senses, forms, level assignments, examples, IPA and source records.
2. **Phrase Master v1:** the approved phrase/collocation inventory with meanings, contexts and examples.
3. **Grammar Master v1:** atomic topic list, prerequisites, explanations, examples and common learner errors.
4. **Pronunciation Master v1:** reviewed sound inventory, lexical IPA, stress and curated minimal-pair sets.
5. **Listening Bank v1:** scripts, audio, transcripts, questions and answer keys.
6. **Conversation Scenario Bank v1:** role-play scenarios, branching rules and scripted fallbacks.
7. **Speaking Task Bank v1:** level-specific prompts, variants, evidence and rubrics.
8. **Exercise Bank v1:** exercise instances, answer keys and progression metadata.
9. **Assessment Bank v1:** diagnostic/formative/unit/weekly tasks and teacher-reviewed rubrics.
10. **Dialogue Bank v1:** lesson dialogues and practice variants.
11. **Content source and license register:** rights evidence for all external references and assets.
12. **Content QA handbook:** editorial style, linguistic review, Hindi review, audio QA and correction workflow.

## 26. Instructions for the implementation agent

When implementing this specification:

1. Read the parent Product & Engineering Documentation Pack and the related SpeakBuddy learning specifications first.
2. Treat parent requirements as authoritative; do not turn proposed decisions into approved facts.
3. Implement stable IDs, versioned records and referential integrity.
4. Use one canonical schema for authoring, validation, pack generation and runtime consumption.
5. Keep content separate from learner progress and private learner data.
6. Build deterministic validation and pack generation; do not rely on an LLM to validate legal rights or approve educational content.
7. Do not scrape dictionaries or copy third-party definitions, examples, audio or datasets into production without a verified license.
8. Do not fabricate a final 3,000-word list and label it teacher-approved.
9. Do not generate production pronunciation scoring beyond the word-level MVP boundary.
10. Keep all MVP content accessible offline after pack installation.
11. Add tests for schema validation, duplicate detection, broken references, version compatibility, pack integrity and rollback.
12. Record every unresolved decision in a decision log rather than silently choosing.
13. Do not modify unrelated product architecture or backend APIs as part of content-library implementation without explicit approval.

---

**End of specification.**
