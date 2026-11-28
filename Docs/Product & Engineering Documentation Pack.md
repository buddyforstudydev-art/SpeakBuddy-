# Speak Buddy — Product & Engineering Documentation Pack

Draft v0.1 · 24 November 2026 · Status: for review · Scope: MVP design with phase 2 and 3 notes

This pack follows how large engineering teams document a product before building it: each document states the context, goals and non-goals, the design, the alternatives rejected, the risks and the open questions. Figures marked *provisional* are my estimates from knowledge up to mid-2026, not measurements. They become requirements only after the experiments in Document 3 confirm them. Tags: \[M\] = MVP, \[2\] = phase 2, \[3\] = phase 3.

## 0. Document map

| # | Document | Purpose | Reviewers |
| --- | --- | --- | --- |
| 1 | Product Requirements (PRD) | What we build, for whom, and how we know it works | Founders, teachers |
| 2 | System Architecture | How the on-device system fits together | Engineers |
| 3 | Model Selection and Evaluation | Which AI models, and the tests that prove them | Engineers, ML |
| 4 | Vocabulary and Personalization Spec | How the 3,000 words are chosen and delivered per learner | Linguists, teachers, engineers |
| 5 | Adaptive Engine Spec | How the next lesson is decided | Engineers, learning scientists |
| 6 | Data Model | What is stored on the phone | Engineers |
| 7 | Test and Quality Plan | How we test accuracy, speed and usability | Everyone |
| 8 | Privacy, Security and Licensing | Legal and trust basics | Legal advisor |
| 9 | Risks, Decisions, Roadmap and Open Questions | Decision log and plan | Everyone |

Documents to write later (not in this pack): UX research plan and design system; content style guide and linguistic QA handbook; phoneme-level pronunciation spec; real-person rooms and trust-and-safety design; analytics and experiment plan; pricing and monetization; launch checklist and support runbook; accessibility and localization spec.

## Document 1 — Product Requirements (PRD)

### 1.1 Problem

Many Indian learners have studied English for years yet cannot speak it with confidence. The usual causes are little speaking practice, fear of being judged, pronunciation shaped by the mother tongue, and no individual feedback. Cloud-based AI tutors solve part of this, but they charge for every minute of conversation and need a steady internet connection.

### 1.2 Users

| Segment | Who | Main need | MVP priority |
| --- | --- | --- | --- |
| A. Regional-medium starters | Little spoken English; study or work in a regional language | Basics explained in their own language | Secondary (Hindi first) |
| B. False beginners | Years of school English but weak speaking; students and job seekers | Confidence, fluency, interview and group-discussion readiness | Primary |
| C. Working intermediates | Use English at work but hesitate and repeat the same errors | Polish, clarity, professional speaking | Phase 2 |

### 1.3 Goals and non-goals

**Goals (MVP)**

- G1: a first spoken sentence within 2 minutes of install.
- G2: a personalized 4-week plan built from 5 quick answers and a 3-minute spoken test.
- G3: real-time AI conversation that works fully offline once packs are downloaded.
- G4: visible weekly progress that comes from real speaking.

**Non-goals (MVP):** real-person rooms, accent reduction (the target is being clearly understood), more than one help language, iOS parity, leaderboards, cloud sync.

### 1.4 Functional requirements

| ID | Requirement | Pri | Acceptance criteria (provisional) |
| --- | --- | --- | --- |
| FR-1 | Onboarding: 5 quick questions (goal, deadline, daily minutes, native language, comfort) | M | Median completion under 90 s; 85% of starters finish |
| FR-2 | 3-minute spoken placement test | M | Level (A1–B2) plus 3 or more weak-area tags; within one CEFR band of two teachers for 80% of testers |
| FR-3 | 4-week plan with a “why this lesson” reason on every card | M | Plan regenerates weekly |
| FR-4 | Lesson player with 6 activities: repeat, read aloud, sentence completion, quick-fire Q&A, listen-and-pick, guided dialogue | M | Each attempt logs score, time and error tags |
| FR-5 | AI Talk: free talk and role-play, hands-free | M | Latency targets met; replies of 1–2 short sentences at A1–A2 |
| FR-6 | Word-level pronunciation feedback | M | False-alarm rate under 10% on teacher-rated samples |
| FR-7 | 3,000-word vocabulary system with coverage meter and spaced review | M | Matches Document 4 |
| FR-8 | Adaptive re-planning | M | Weekly, and after 3 consecutive failures on a skill |
| FR-9 | Pack manager (download, resume, verify, delete) | M | Resumes after the app is killed; hash verified |
| FR-10 | Local reminders and streak with repair | M | Works offline at a time the learner sets |
| FR-11 | Progress screens | M | Skills, streak, coverage |
| FR-12 | Full offline use after downloads | M | Every M feature works in airplane mode |
| FR-13 | AI debate and group discussion | 2 | Unlock at about B1 |
| FR-14 | Phoneme-level pronunciation | 2 | Correlation with teacher ratings of 0.6 or more |
| FR-15 | Real-person rooms | 3 | Needs backend and moderation |

### 1.5 Non-functional requirements (provisional)

- Latency from end of speech to first tutor audio: 3 s or less on a mid-range phone, 5 s or less on a low-end phone (90th percentile).
- Crash-free sessions: 99.5% or higher.
- App install under 150 MB; model packs per tier: low-end 0.8 GB, mid-range 1.8 GB, high-end 3.5 GB at most.
- Battery: a 10-minute conversation should not drain more than about 8% on a mid-range phone.
- Accessible: adjustable text size, captions for all tutor speech, slow-speech option.

### 1.6 Success metrics (targets to aim for, not verified benchmarks)

| Metric | Target |
| --- | --- |
| Activation: first spoken sentence | 80% of installs |
| Spoken test completion | 70% |
| Day-1 / Day-7 / Day-30 return | 50% / 30% / 15% |
| Speaking minutes per active learner per week | 30 or more |
| Placement agreement with teachers | 80% within one CEFR band |

### 1.7 Assumptions to test first

- A1: small speech-recognition models are accurate enough on Indian-accented learner speech.
- A2: budget phones can run the conversation loop at acceptable speed.
- A3: learners will complete a 3-minute spoken test.
- A4: personalization raises day-7 return.
- A5: colleges and training institutes will pay for placement-preparation licenses.

## Document 2 — System Architecture

### 2.1 Context and constraints

- Inference runs on the learner’s phone. No server runs AI. Servers only host static files (manifest and packs) and, in phase 3, a small matching service.
- Android first (the large majority of Indian smartphones), with 3–12 GB RAM, mixed chipsets and limited storage. iOS follows the Android MVP.
- Most learners pay for mobile data, so large downloads must be optional, resumable and Wi-Fi friendly.
- Learners speak with accents the models were not mainly trained on.

### 2.2 Design principles

1. Decisions are deterministic (adaptive engine, scoring). Generation is used only where flexibility is needed (conversation, content drafts).
2. Design for the weakest supported phone, then enable more on better ones.
3. Every AI feature has a scripted fallback.
4. Audio never leaves the device.
5. Measure before promising. Every number here is verified by the tests in Document 3.

### 2.3 Architecture overview

```
┌───────────────────────────── DEVICE ─────────────────────────────┐
│ UI layer (React Native or Flutter)                               │
│  Onboarding · Today · Path · Practice · Progress · Me            │
├──────────────────────────────────────────────────────────────────┤
│ Application layer (deterministic, unit-tested)                   │
│  Plan Service · Adaptive Engine · Lesson Orchestrator            │
│  Session Manager · Content Service · Notification Scheduler      │
├──────────────────────────────────────────────────────────────────┤
│ AI runtime layer (native C++ / Kotlin)                           │
│  Mic → VAD → STT → Tutor LLM → TTS → Speaker                     │
│  Pronunciation Analyzer · Translation · Model Loader · Memory    │
│  Governor                                                        │
├──────────────────────────────────────────────────────────────────┤
│ Data layer: SQLite (learner data, content) · Pack store (models, │
│ audio)                                                           │
├──────────────────────────────────────────────────────────────────┤
│ Platform services: downloads, background work, permissions,     │
│ thermal and memory signals                                       │
└──────────────────────────────────────────────────────────────────┘
      │ HTTPS, static files only            │ phase 3 only
  Manifest + pack hosting           Signaling + matching service
```

### 2.4 Technology choices

| Layer | Choice | Reason |
| --- | --- | --- |
| UI | React Native (TypeScript) if the team is strongest in React; Flutter is an equal alternative | One codebase, native modules for AI |
| AI runtime | whisper.cpp, llama.cpp (GGUF models), sherpa-onnx (Kokoro, Piper, VAD, streaming STT) as native modules | Mature, mobile-capable, permissive licenses |
| Gemma 3n (Tier H, optional) | MediaPipe / LiteRT | Needs its own runtime, so keep it optional |
| Database | SQLite (WAL mode), optional SQLCipher encryption | Embedded, reliable |
| Downloads | Android WorkManager and a foreground service; iOS background URLSession | Survive app kills |
| Reminders | Local scheduled notifications | No server needed |
| Build and test | Monorepo, CI, real-device test farm | Catch low-end phone issues early |

### 2.5 Real-time voice pipeline

Pipeline: mic → platform noise suppression and echo cancellation → 16 kHz mono frames (30 ms) → voice activity detection → utterance buffer → speech-to-text → tutor LLM (streaming) → sentence splitter → text-to-speech queue → speaker.

**Turn-taking states:** Idle → Listening → Endpointing → Transcribing → Thinking → Speaking → Listening. If the learner interrupts, Speaking returns to Listening (barge-in).

**Rules**

- End-of-speech silence defaults to 800 ms for A1–A2 learners (slower speakers) and 600 ms for B1 and above. The learner can also tap to finish.
- Without a headset, use half-duplex: the mic is closed while the tutor speaks, which avoids echo. Allow barge-in only with a headset or confirmed echo cancellation.
- If recognition confidence is low, the tutor asks the learner to repeat instead of correcting.
- MVP shows captions after the utterance ends, because Whisper is not a streaming model. Live captions come in phase 2 with a streaming model.
- Reuse the cached system-prompt state (KV cache) between turns, and start text-to-speech as soon as the first sentence is ready.

**Latency budget (provisional, to be measured)**

| Stage | Mid-range phone | Low-end phone |
| --- | --- | --- |
| End-of-speech detection | 0.6–0.8 s | 0.8–0.9 s |
| Speech-to-text (3–6 s utterance) | 0.4–0.8 s | 1.0–2.0 s |
| LLM first sentence | 0.6–1.2 s | 0.8–1.5 s |
| TTS first audio | 0.2–0.4 s | 0.4–0.8 s |
| Total | about 2–3 s | about 3.5–5 s |

### 2.6 Device tiers and feature flags

| Tier | RAM | Speech-to-text | Tutor | Voice | Features |
| --- | --- | --- | --- | --- | --- |
| L | 4 GB or less | Whisper tiny or base | Qwen3-0.6B or scripted dialogue | Piper | Guided conversation, all lessons |
| M | about 6 GB | Whisper base | Qwen3-1.7B | Kokoro | Full MVP |
| H | 8 GB or more | Whisper small | Qwen3-1.7B, or Gemma 3n E2B (optional) | Kokoro | Full MVP, longer context, \[2\] features |

The tier is chosen at first launch from RAM and a 60-second speed test (tokens per second and speech real-time factor). The learner can override it.

**Memory governor:** load models with memory mapping, keep only what a session needs, respond to the system’s low-memory callbacks by unloading the LLM, and unload models after the app has been in the background for about 30 seconds. Rough budget on Tier M: LLM about 1.1 GB, speech-to-text about 0.1–0.2 GB, voice about 0.1 GB, app about 0.3 GB.

### 2.7 Tutor orchestration

**Prompt layers:** (1) fixed tutor persona and rules, cached; (2) learner snapshot of 150 tokens or fewer (level, native language, three weak areas, goal); (3) lesson context (scenario, target words and chunks); (4) the last 6 turns.

**Structured output:** use constrained decoding with a grammar (GBNF in llama.cpp) for any JSON the app must parse.

**Analysis:** per-turn rule checks run instantly (expected words, fillers, length). A deeper LLM analysis, returning JSON of errors, corrections and target words used, runs once at the end of the session, so it does not slow the conversation.

**Correction policy:** at most one correction per turn, repeating the correct sentence naturally first. Other mistakes go into the session summary.

**Guardrails:** the prompt lists the allowed target words, and a lexical-level checker uses the Document 4 word list. If more than 5% of a reply’s words are above the learner’s band, regenerate it shorter or use a scripted reply. Add a blocklist with a refusal template, never ask for personal data, cap reply length, and keep scripted fallback replies for every scenario.

### 2.8 Pronunciation subsystem

**MVP (word level):** use word timestamps and confidence from speech-to-text and compare them with the expected text and a list of accepted variants.

**Phase 2 (phoneme level):** a CTC phoneme model with forced alignment against the expected phonemes (from a phonemizer such as espeak-ng) and Goodness-of-Pronunciation scoring. Calibrate against teacher ratings. The accepted set includes common Indian English variants, because the goal is intelligibility, not an American or British accent.

### 2.9 Pack delivery

The manifest is a small JSON file: schema version, and for each pack an id, type, version, URL, size, SHA-256 hash, minimum app version, minimum RAM, languages and dependencies.

**Flow:** fetch the manifest at launch (cached for offline) → work out the packs this device tier and learner need → download queue with resume → verify the hash → move atomically into the pack store → register in the database. If verification fails, delete and retry once, then report.

**Hosting cost formula:** egress = installs × average pack size. Example: 100,000 installs × 1.5 GB = 150 TB. At roughly USD 0.01–0.08 per GB on typical CDNs that is about USD 1,500–12,000, while store-hosted delivery or providers with free egress change the result (verify current pricing).

### 2.10 Failure modes

| Failure | Detection | Response |
| --- | --- | --- |
| Low recognition confidence | Confidence under threshold or empty text | Ask to repeat; after two tries offer typing or skip |
| LLM too slow | First token over 2.5 s or low tokens per second | Shorter replies; if repeated, switch to scripted dialogue and suggest the smaller model |
| Overheating | Android thermal status at moderate or above | Fewer threads, shorter replies, suggest a break |
| Low memory | Memory callback or failed model load | Unload LLM, use scripted mode |
| Low storage | Check before download | Offer the smaller tier pack |
| Corrupt pack | Hash mismatch | Re-download once, then report |
| Download interrupted | Download state in the database | Resume with range requests |
| App killed mid-session | Session checkpoint after every turn | Resume, or close with partial credit |

### 2.11 Observability

Keep a local event log in SQLite. Telemetry is opt-in and limited to counts and timings, with no audio or transcripts. Crash reporting is opt-in. The learner can export a debug bundle and choose to share it.

### 2.12 Phase 3: real-person rooms

A small stateless matching and signaling service, a relay for calls (TURN) or a managed voice SDK, a moderation queue, report and block flows, and matching by age band and level. Each phone still runs its own speech recognition and scoring on its own microphone; only call audio travels between peers.

### 2.13 Alternatives considered

| Option | Why not for the MVP |
| --- | --- |
| Cloud LLM and speech APIs | Per-minute cost, internet dependence, privacy. Keep as an optional fallback if on-device quality fails the Document 3 gates |
| Hybrid (local plus cloud fallback) | Best quality but adds a server. Revisit after measurement |
| End-to-end speech-to-speech model | As far as I know, too heavy for phones in 2026, and less controllable than the cascade |
| Native Kotlin and Swift UI | Highest performance but two codebases |

## Document 3 — Model Selection and Evaluation

### 3.1 Selection criteria

| Criterion | Weight |
| --- | --- |
| Accuracy on our learners (Indian-accented, beginner speech) | 30% |
| Speed on Tier M and Tier L phones | 20% |
| Memory and download size | 15% |
| Coverage of the languages we need | 10% |
| License allows shipping | 10% |
| Runtime maturity on Android | 10% |
| Maintainability and update path | 5% |

### 3.2 MVP decisions

| Component | MVP choice | Fallback or upgrade | Notes |
| --- | --- | --- | --- |
| Voice activity detection | Silero VAD (about 2 MB) | WebRTC VAD | Tune thresholds on learner speech |
| Speech-to-text | Whisper base, quantized (whisper.cpp); Tier H: Whisper small | Moonshine base (English); streaming Zipformer for live captions \[2\]; fine-tuned Whisper \[2\] | Highest risk: accuracy on Indian-accented beginner speech |
| Tutor LLM | Tier M: Qwen3-1.7B Q4 in non-thinking mode; Tier L: Qwen3-0.6B Q4 or scripted dialogue; Tier H: Gemma 3n E2B optional | LFM2-1.2B, Llama 3.2 1B | English conversation only. Do not rely on it to explain in Indian languages |
| Text-to-speech | Kokoro-82M English voices | Piper voices; the phone’s own TTS | Pick the clearest, slower voice and test with learners |
| Help language | Human-written Hindi explanations stored with each lesson; ML Kit on-device translation for free-form help | IndicTrans2 distilled for more Indian languages | Small LLMs are weak in Indian languages, so reviewed static text carries beginner explanations |
| Pronunciation (word) | Speech-to-text timestamps and confidence aligned to expected text | — | MVP |
| Pronunciation (phoneme) \[2\] | wav2vec2-style CTC phoneme model with GOP scoring | Fine-tune on L2-ARCTIC-style data | Verify checkpoint licenses |
| Grammar checks | Rule checks (an offline grammar checker such as Harper, to be evaluated) plus end-of-session LLM analysis | — | Measure the false-correction rate |

### 3.3 Evaluation datasets

**Public (verify licenses):** Svarah (Indian-accented English speech benchmark), Common Voice English (India accent subset), L2-ARCTIC (non-native English including Hindi speakers, with phoneme labels), speechocean762 (pronunciation-scored learner speech from Mandarin speakers, useful only for developing the scoring method).

**Our own, Learner Speech Set v1:** 150–200 consenting speakers across Hindi, Marathi, Tamil, Telugu, Bengali, Kannada, Malayalam, Gujarati and other first languages; a mix of low-end and mid-range phones, quiet and noisy rooms; three tasks (read aloud, repeat, answer questions); about 8–10 minutes per speaker; each clip labelled by two teachers (transcript, mispronounced words, CEFR band).

### 3.4 Metrics and gates (provisional)

| Metric | Method | Gate |
| --- | --- | --- |
| Word error rate | Per tier model, by level and first language | 20% or less on A2+ speech |
| Target-word recall | Share of expected words in repeat tasks transcribed correctly | 90% or more |
| Confidence calibration | Does low confidence predict errors? | A usable threshold with 80% precision |
| Latency and real-time factor | Tier L and M phones, median and 90th percentile | Document 2 budget |
| Peak RAM and temperature | 10-minute conversation | No crash; no throttling beyond one step |
| Tutor quality rubric | 100 scripted learner scenarios, 3 raters, 1–5 scale for brevity, correctness, level fit, helpfulness, safety | Mean 4.0 or more; zero unsafe replies |
| False-correction rate | Corrections of sentences that were correct, rated by teachers | Under 3% |
| TTS clarity | 20 learners rate clarity and speed | 4 of 5 or more |
| Pronunciation scoring \[2\] | Correlation with teacher scores | 0.6 or more |

**If speech recognition fails its gate on Tier L:** (1) use Whisper small on that tier if the phone can run it, (2) fine-tune Whisper base on our data, (3) restrict the tier to repeat-and-compare tasks with scripted dialogue, (4) consider an optional cloud fallback.

### 3.5 Fine-tuning roadmap \[2\]

Speech-to-text: LoRA fine-tune Whisper on Indian-accented and learner speech, then re-quantize and re-test. LLM: fine-tune a small model on reviewed synthetic tutor dialogues and on the JSON analysis format. Pronunciation: calibrate on teacher ratings. Every tuned model passes the same gates.

### 3.6 Licensing (verify before shipping)

| Model | License as I know it | Note |
| --- | --- | --- |
| Whisper | MIT | Free to redistribute |
| Qwen3 | Apache 2.0 | Free to redistribute |
| Gemma 3n | Gemma terms | Terms must be passed on to users |
| Kokoro-82M | Apache 2.0 | Check the voice files |
| Piper voices | Varies by voice | Check each voice and its dataset |
| Silero VAD | MIT | — |
| ML Kit translation | Google SDK terms | Check usage terms |
| wav2vec2 phoneme checkpoints | Varies | Some are non-commercial |

### 3.7 Governance

Every model gets a model card in the repository (version, source, license, quantization, test results). A fixed regression suite (200 prompts and 100 audio clips) runs on every model or prompt change. New models ship first to beta users through the manifest, and rollback is a manifest change.
