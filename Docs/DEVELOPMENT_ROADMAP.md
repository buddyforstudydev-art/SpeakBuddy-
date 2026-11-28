# SpeakBuddy — Development Roadmap

**Status:** [PROPOSED] sequencing plan; not an approved delivery schedule.  
**Planning basis:** parent pack MVP requirements and companion specifications. No code implementation was visible in the audited default branch.

## 1. Delivery strategy

Build vertical slices with testable acceptance, beginning with architecture and device risk reduction. Do not build a conventional backend for MVP. Do not build an admin CMS until a content-operation requirement is approved.

## 2. Workstreams and dependencies

| Order | Workstream | Main outputs | Depends on | Exit criteria |
|---:|---|---|---|---|
| 0 | Product decisions | Framework choice, MVP age policy, UI/help language, auth decision, replay policy, target devices | Founder/product review | All blocking [OPEN] items resolved or explicitly deferred |
| 1 | Technical proof of concept | Mic capture, native runtime spike, SQLite, pack download, performance on Tier L | 0 | Complete local voice loop/fallback proven on representative device |
| 2 | App shell and local profile | Startup, route structure, local learner profile, migrations | 1 | Stable local bootstrap and navigation |
| 3 | Onboarding | Five answers, resume and validation | 2 | Incomplete/complete flows pass |
| 4 | Diagnostic and placement | Three-minute assessment, evidence model and placement | 3 | Valid placement and low-confidence handling verified |
| 5 | Curriculum and content pipeline | Schema, lesson/activity packs, Hindi reviewed help, validation tooling | 0, 2 | Versioned content can be installed and loaded safely |
| 6 | Four-week plan | Deterministic plan and per-card rationale | 4, 5 | Plan generated and explainable |
| 7 | Lesson engine | Six activities, attempt persistence and summaries | 5, 6 | Full lesson end-to-end offline |
| 8 | Vocabulary and review | 3,000-word catalogue, coverage and spaced review | 5, 7 | Review scheduling and coverage verified |
| 9 | Voice and AI Talk | VAD/STT/LLM/TTS orchestration, half-duplex, scripted fallback | 1, 2 | Safe local conversation on Tier L/M/H with degraded mode |
| 10 | Pronunciation feedback | Word timestamps/confidence, accepted variants, conservative feedback | 9 | False-correction evaluation gate satisfied |
| 11 | Adaptive engine | Weekly and three-consecutive-failure re-planning | 6–10 | Deterministic unit suite and explainable changes |
| 12 | Pack manager hardening | Resume, checksum, atomic install, cleanup and update | 1, 5, 9 | Failure injection passes |
| 13 | Progress, reminders, streak repair | Local aggregate views and notification scheduling | 7–11 | Offline progress and local reminders pass |
| 14 | Privacy/security/accessibility | Deletion, consent, permission, TalkBack, threat tests | Across | Release checklist passes |
| 15 | Real-device stabilization | Performance, battery, crash, memory, thermal and offline QA | All MVP workstreams | Release gates met or exceptions approved |
| 16 | Phase 2 | Debate/group discussion, streaming captions, phoneme scoring | MVP stable + separate review | Phase 2 acceptance signed |
| 17 | Phase 3 | Peer rooms, matching/signaling, moderation and trust/safety | Separate legal/security/ops design | Launch readiness approved |

## 3. Critical path

Product decisions → native/device proof → local app/data foundation → onboarding/diagnostic → curriculum/plan → lesson and voice loops → adaptation/progress → security/accessibility/device stabilization.

Content work and model evaluation should run in parallel after schemas and evaluation governance are agreed.

## 4. MVP priority

**P0:** offline data integrity, audio privacy, permission flow, diagnostic evidence, lesson completion, safe fallback, pack integrity, no data loss.

**P1:** adaptive explanation, vocabulary coverage/review, reminders/streak repair, detailed progress.

**P2:** polish, optional higher-tier model, nonessential personalization beyond source requirements.

No priority should weaken the source constraints: on-device inference, no audio upload and complete offline feature operation.

## 5. Release milestones

- **M0 — Decisions locked:** open product/architecture questions resolved.
- **M1 — Device feasibility:** voice/runtime and downloads run on Tier L.
- **M2 — First learner path:** onboarding → diagnostic → plan → first lesson.
- **M3 — Speaking loop:** AI Talk with local inference and fallback.
- **M4 — Complete learning loop:** vocabulary, adaptation, progress, reminders.
- **M5 — Production hardening:** privacy, security, accessibility, recovery, device QA.
- **M6 — MVP release candidate:** acceptance suite and legal gates signed.

Milestone dates are intentionally not assigned; team capacity and model/device measurements are not known.

## 6. Explicit non-goals and deferrals

- Mandatory signup/login, remote accounts and cloud sync: [OPEN]/not part of defined MVP.
- Cloud AI or server speech processing: excluded from MVP.
- Real-person rooms: Phase 3.
- AI debate/group discussion and phoneme-level feedback: Phase 2.
- iOS parity: after Android MVP.
- Public leaderboard: excluded.
- Admin dashboard/live CMS: [OPEN], not in parent MVP.

## 7. Change control

Any change to audio processing location, cloud data, accounts, child access, persistent recordings, model stack, or phase boundary requires:
1. Product decision record.
2. Privacy/security impact assessment.
3. Updated architecture and API/data contract.
4. Migration and recovery plan where data changes.
5. Updated tests and acceptance criteria.

## 8. Roadmap completion checklist

- [ ] Workstream owners assigned.
- [ ] Blocking open decisions signed.
- [ ] Tier L device chosen for feasibility gate.
- [ ] Content and model evaluation datasets approved.
- [ ] Acceptance criteria attached to each milestone.
- [ ] No release date inferred from this sequence.
