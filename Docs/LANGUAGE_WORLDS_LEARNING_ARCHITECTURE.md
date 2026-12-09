# SpeakBuddy — Language Worlds learning architecture

**Status:** Engineering architecture for the first integrated UI/service vertical slice. All current lesson/word/pattern data in this slice is labelled preview content. This document does not approve curriculum, CEFR mappings, a canonical content schema or production source rights.

## 1. Product model

SpeakBuddy teaches vocabulary and grammar as tools for communicating in a real situation. The learner does not move between unrelated “word list” and “grammar chapter” products. Each mission connects:

1. **Situation and outcome:** who the learner is speaking to, where they are and what they need to accomplish.
2. **Vocabulary:** useful words and individual senses, forms, examples and collocations for that situation.
3. **Grammar in Use:** sentence patterns selected because they help accomplish the communicative outcome, with form, meaning, use, examples, contrastive examples and common learner errors.
4. **Phrase chunks:** natural multi-word expressions the learner can retrieve as complete units.
5. **Controlled practice:** recognition, retrieval and sentence construction with explanations and retry.
6. **Speaking transfer:** a guided task that asks the learner to use the target words, pattern and phrases for a meaningful purpose.
7. **Retrieval and review:** later recall across recognition, unaided retrieval and productive use, using an approved schedule when its policy is finalized.

The Core-3000 is the vocabulary corpus foundation behind this experience; it is not a separate isolated memorisation app. A word can appear in multiple missions, but the learner should learn the relevant sense and use in context rather than treating a spelling as one meaning.

## 2. Curriculum and content hierarchy

The accepted product-owner direction is:

`Learning Path → CEFR Level → Unit → optional Module → Lesson → ordered Activity instances`

A Language World is a learner-facing thematic presentation of a set of mission/lesson objectives; it does not create a competing curriculum hierarchy. A mission binds vocabulary senses, grammar patterns, phrases, listening/pronunciation assets and speaking tasks to the lesson's communicative outcome.

Reusable content records should be independently versioned and referenced by immutable identity plus revision. Historical attempts must continue to refer to the exact lesson/content revision used when they were created. Exact fields and relationships remain subject to the Task 10 specialist review and canonical schema approval.

## 3. Application boundaries

| Layer | Current implementation | Production responsibility |
|---|---|---|
| Presentation | `app/language/**`, Words tab, Practice tab, word detail and lesson detail entry points | Render routes and interaction states; no SQL, network or native access |
| Application/controller | `src/application/languageLearning.ts` | Load worlds, mission, word, grammar pattern and evaluate an authored exercise through typed use cases |
| Domain engine | `src/domain/languageLearningEngine.ts` | Own mission stage order, deterministic answer normalization and stage-state projection; do not infer mastery or CEFR |
| Content repository | `src/data/languageWorldPreviewRepository.ts` | Current first-slice preview adapter; later production adapter resolves approved versioned pack content |
| Local learner repositories | Existing lesson attempt, review and progress repositories | Persist attempts and recall outcomes only after approved definitions and write policies are integrated |
| Native/media adapters | Existing speech capture feasibility module; no learner speech route calls it yet | Add permission, audio, STT/TTS/VAD and lifecycle adapters only after device, model and rights approval |

The current service entry points are synchronous read/evaluation functions because the first slice reads deterministic in-app preview data. Domain/application methods now cover mission navigation, pattern answers, guided draft vocabulary inclusion and exact word recall. Guided practice does not evaluate full grammar quality; recall does not calculate SRS retention. Production pack lookup, local attempt persistence and asynchronous failure states will use the existing `Result<T>` and async-resource patterns as their adapters become real.

## 4. First connected route set

- `/language` — Language Worlds directory.
- `/language/[worldId]` — world goal and mission availability.
- `/language/mission/[missionId]` — mission hub and learning-loop map.
- `/language/mission/[missionId]/words` — searchable mission vocabulary and word-detail navigation.
- `/language/mission/[missionId]/grammar` — contextual patterns, examples, exercise, retry and feedback.
- `/language/mission/[missionId]/phrases` — phrase chunks and intended communicative use.
- `/language/mission/[missionId]/practice` — guided sentence drafting; the current preview checks target-word presence only.
- `/language/mission/[missionId]/speak` — speaking brief, sentence starters and transfer checklist.
- `/language/mission/[missionId]/retrieval` — active word recall preview; no result is persisted or scheduled.

Entry points now connect Learn's world card, Words tab, Practice's Grammar in Use card, mission word detail and existing lesson detail. The old six-activity lesson preview remains available as a separate preview experience; the connected route set does not pretend to provide recording or AI inference.

## 5. First preview content slice

World 01 — Everyday English / Mission — Meet someone new currently illustrates:
- Target words: `name`, `from`, `study`, `enjoy`.
- Grammar patterns: `My name + is + [name]`, `I + am + from + [place]`, `I + base verb + [subject]`, and `I + enjoy + noun / verb-ing`.
- Phrase chunks: `Nice to meet you.`, `What should I call you?`, and `I enjoy…`.
- Speaking outcome: introduce yourself, share where you are from and one interest.

These examples are a UX/engineering fixture. They are not the Core-3000, an approved CEFR A1 syllabus, an assessed learner level, calibrated assessment content, reviewed Hindi translation or evidence of vocabulary mastery. Future missions in the world remain unavailable until authored and approved.

## 6. Current safety and truthfulness rules

- A checked grammar response is feedback on one authored example, not a grammar mastery result or CEFR score.
- Viewing a word, clicking “I know it” or completing a preview does not increment Core-3000 coverage, mastery, XP, streak or Progress.
- No audio play, microphone permission, recording, transcript, speech recognition, pronunciation score or AI tutor is invoked by these new routes.
- Do not auto-generate unseen mission content and label it approved. If a versioned pack is missing, render unavailable/locked state.
- Never infer CEFR levels or word-frequency claims from fixture content.
- Current sample data stays outside production curriculum repositories and is not exported as learner records.

## 7. Required production follow-on

1. Obtain qualified curriculum/English review of the content hierarchy, grammar scope, sense coverage and level fit (Task 10).
2. Finalize the canonical versioned JSON schema and validation contract after the specialist review. Include word entry vs word sense, inflections, examples, collocations/phrases, grammar pattern, common learner error, accepted variants, objective/competency links, provenance, rights and revision identity.
3. Curate and review a first real mission slice, including editorial, localization where applicable and asset rights sign-off. Do not infer that four fixture words represent the Core-3000.
4. Build deterministic import, integrity/provenance validation, pack build and an application repository that resolves installed approved content offline.
5. Connect mission activity attempts to durable local event/checkpoint state. Keep task completion separate from demonstrated mastery.
6. Implement persistent vocabulary retrieval/review after the Core-3000 corpus and scheduler policy are approved; test interval/version migration and process-death recovery.
7. Integrate listening/pronunciation and speaking only after model/voice/audio rights, evaluation and Android Tier L/Tier M device gates are met.
8. Derive Progress only from approved evidence, with competency calibration and mastery thresholds separately approved.

## 8. Definition of done for a production mission

A mission is production-ready only when its content is approved and versioned; every reference resolves; all source/licence/attribution requirements are met; vocabulary senses and grammar are editorially validated for target learners; tasks have explicit objectives and evidence policy; it works offline from an installed verified pack; state changes are transactional/idempotent; no unsupported result is shown; every route has loading/empty/error/offline/retry states; and unit, repository, migration, browser/accessibility and device tests pass.
