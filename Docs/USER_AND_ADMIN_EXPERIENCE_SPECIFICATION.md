# SpeakBuddy — Complete User and Admin Experience Specification

**Status:** [PROPOSED] detailed target experience grounded in the parent pack  
**Scope:** Android-first MVP learner experience; Phase 2/3 and admin explicitly separated  
**Repository audit finding:** No application source, UI components, route implementation or backend was present in the audited default-branch tree. This document describes desired behaviour, not existing implementation.

## 1. Product experience principles

- Speak first, explain second. Reduce friction to the first spoken sentence.
- Make the learner feel safe, not judged. Feedback is actionable and limited.
- Keep the product useful on low-end Android phones and after packs are downloaded.
- Show why a lesson is recommended.
- Separate evidence-based assessment from self-reported preferences.
- Default to local processing and transparent microphone state.
- A missing model must degrade to a scripted learning experience, not block the app.
- Do not design an account system or admin CMS into the MVP without approval.

## 2. Critical open decisions before UI implementation

| ID | Decision | Current source position | Recommended handling |
|---|---|---|---|
| UX-01 | Signup/login | Not specified; cloud sync is non-goal | [OPEN] Treat local learner setup as onboarding, not remote registration |
| UX-02 | Password reset/social login | No identity provider/backend defined | [OPEN] Do not display these routes |
| UX-03 | Admin dashboard | Not in parent MVP | [OPEN] Proposed future operator experience only |
| UX-04 | Under-18 support | Parent privacy doc recommends 18+ unless consent safeguards funded | Product/legal approval required |
| UX-05 | UI language | Parent does not finalize | Proposed English UI with reviewed Hindi learning explanations |
| UX-06 | Persistent audio replay | Not approved | Keep disabled |
| UX-07 | Remote analytics | Opt-in counts/timings only | No transcript/audio events |

## 3. Roles and access model

### 3.1 Learner (MVP)
A single local learner profile is sufficient for the defined offline product. Profile is not an authenticated cloud account. Local profile access does not imply secure multi-user separation on shared devices; shared-device support is [OPEN].

### 3.2 Content publisher/operator (future)
[PROPOSED] A trusted internal role may prepare and publish static content/model manifests. This operator does not browse learner progress or speech data. Publishing authority must be isolated from learner app runtime.

### 3.3 Admin roles (future, subject to approval)
| Role | Proposed permissions | Must not do |
|---|---|---|
| Content author | Draft curriculum/lesson content | Publish without approval |
| Content reviewer | Review pedagogy, language and licensing | Change production manifest |
| Release approver | Approve versioned pack release | Access learner audio/progress |
| Release operator | Publish approved immutable artifacts and rollback | Edit approved content silently |
| Security auditor | Read release/audit history | Modify content |

This is a proposed content-release governance model, not an existing permission system or MVP dashboard.

## 4. Full first-time learner journey

### 4.1 Welcome screen — `app.welcome`

**Goal:** Communicate value and start immediately.

**Sections/components**
1. Brand header: SpeakBuddy name and approved visual identity.
2. Headline: confidence-focused promise, avoiding unverified outcome claims.
3. Supporting copy: private speaking practice; on-device processing statement only if build verifies it.
4. Primary CTA: “Get started”.
5. Secondary action: “How it works” opens a short explanatory panel.
6. Footer: Privacy, terms and version/notice links.

**Interactions**
- Get started → privacy notice.
- How it works → accessible explainer; close returns to welcome.
- Privacy/terms → local/static legal content.

**States**
- First launch: normal welcome.
- Content/notice unavailable: fail closed for required notice; do not silently skip.
- Large text: stack content and allow scroll; CTA remains reachable.

**Acceptance**
- [ ] User can identify the app's purpose in one screen.
- [ ] No microphone permission is requested here.
- [ ] No signup/password form appears unless auth decision is approved.

### 4.2 Privacy notice — `app.privacy-notice`

**Goal:** Explain what happens to data before learner proceeds.

**Elements**
- Notice title and last-updated version.
- “What stays on this device” section: profile, progress, speech processing.
- Audio statement: audio is processed locally and not uploaded in MVP.
- Optional telemetry and crash reporting explained separately.
- “Continue” and “Review details” controls.

**Rules**
- Statements must reflect actual shipping implementation.
- If any SDK/network behaviour contradicts local-only policy, release is blocked until resolved.
- Record notice version and acknowledgement locally where required.
- Consent choices are not bundled with microphone permission or telemetry.

**Acceptance**
- [ ] Clear language and accessible reading order.
- [ ] Optional data sharing is not preselected.
- [ ] User can revisit the notice in Privacy Settings.

### 4.3 Five-question onboarding

A stepper communicates 1 of 5 through 5 of 5, offers Back and Continue, and preserves answers after interruption.

#### Screen 1 — Goal
- Prompt: “What do you want to speak English for?”
- Choice set must be taken from approved product/content choices.
- Show short descriptions, single selection unless the source questionnaire says otherwise.
- Validation: one supported option required.
- Continue persists selection before next step.

#### Screen 2 — Deadline
- Prompt asks when the learner wants to reach the goal.
- Use approved bounded choices; do not invent an exact guaranteed fluency deadline.
- Explain that a deadline helps plan practice; it is not a promise.
- Validation and persistence as above.

#### Screen 3 — Daily minutes
- Ask realistic daily time available.
- Choice values align with product plan engine.
- Do not default to an aggressive target.
- Plan service must use this preference but may explain trade-offs.

#### Screen 4 — Native language
- Single selection from supported language registry.
- Hindi is the MVP help language in the source pack; unsupported language must be clearly indicated.
- Never imply all listed native languages have translated help.

#### Screen 5 — Speaking comfort
- Capture self-reported comfort using approved labels.
- This is preference evidence, not a measured proficiency level.
- Finish saves all five answers locally and opens diagnostic introduction.

**Shared component details**
- Progress indicator with accessible text (“Step 2 of 5”).
- Option cards with selected state conveyed by icon/text and semantics, not colour alone.
- Back/Continue buttons with disabled state until valid.
- Error message adjacent to invalid field; screen-reader announcement.
- Preserve all valid prior inputs after process death.

**Acceptance**
- [ ] Five answers captured exactly.
- [ ] No extra questionnaire fields added without approval.
- [ ] Median completion target under 90 seconds measured in usability testing.

### 4.4 Diagnostic introduction — `assessment.intro`

**Sections**
- “About 3 minutes” estimate from product requirement.
- Explains learner will speak short answers; it is not an exam/certification.
- Microphone purpose and audio privacy.
- “Start speaking test” CTA.
- “Why do this?” details the personalized plan benefit.

**Interaction**
- CTA opens microphone pre-permission explanation.
- Learner can exit and return; onboarding answers remain saved.

### 4.5 Microphone pre-permission and OS prompt

**UI elements**
- Microphone icon with text: “SpeakBuddy uses your microphone only while you practise speaking.”
- Explicit Start/Continue action.
- OS permission prompt only after action.

**States**
- Granted: proceed to assessment.
- Denied: explain how to enable in settings; offer retry only when OS allows.
- Permanently denied: settings deep link where supported; no repeated prompt loop.
- Revoked later: stop capture immediately and preserve completed progress.

**Acceptance**
- [ ] Permission is never requested at app install/launch.
- [ ] No background capture.
- [ ] Capture indicator is visible and accessible.

### 4.6 Diagnostic task — `assessment.task`

**Layout**
- Header: task number/progress, remaining activity guidance (avoid pressure).
- Prompt card: one instruction, optional example audio/text.
- Listening/speaking state indicator.
- Captions/instructions and replay prompt audio if included in content.
- Record/Stop control; no always-on hidden recording.
- Retry control after recognition failure.
- Exit action with checkpoint confirmation only if needed.

**Runtime**
- STT confidence below validated threshold → neutral repeat message.
- Never create a weak-area tag solely from one low-confidence utterance.
- After two failed recognition attempts, offer typing/skip where the assessment specification permits.
- Each response checkpoint stored locally; temporary audio cleared after analysis.
- No transcript/audio network event.

### 4.7 Placement results — `assessment.results`

**Sections**
1. Estimated level A1–B2 if supported.
2. Plain-language explanation of what estimate means.
3. Supported strengths/weak areas with evidence-aware language.
4. Limitations if audio quality or coverage constrained result.
5. “Build my plan” CTA.

**Fallback state**
If evidence insufficient: state that SpeakBuddy could not estimate confidently; offer retry or continue with a conservative starter path only if the diagnostic/placement specification permits. Do not invent a level.

### 4.8 Four-week plan — `plan.overview`

**Components**
- Four-week timeline.
- Week/day or sequence grouping.
- Lesson cards with title, target skill, estimated practice and “Why this lesson?” rationale.
- Completion state derived from local attempt.
- “Start first lesson” CTA.
- “Adjust availability” action returns to approved daily-time preference.

**Rules**
- Each card must include recommendation reason.
- Plan adapts weekly.
- Three consecutive failures on a skill trigger the specified re-plan path.
- User sees meaningful changes; avoid unexplained shuffling.

### 4.9 Pack manager — `pack-manager`

**Elements**
- Device tier and storage check.
- Recommended model/content packs.
- Pack name, purpose, size, version and compatibility.
- Download, Pause/Resume, Retry, Delete controls.
- Wi-Fi preference and storage warning.
- Progress percentage and accessible status announcement.

**Rules**
- Downloads optional and resumable.
- Verify SHA-256 before atomic install.
- A failed verification is never marked installed.
- Deleting model pack does not delete learner progress.
- Offline app uses cached manifest and installed packs.
- Clearly show which capabilities use scripted fallback without a model.

## 5. Returning learner experience

### 5.1 Today — `home.today`

**Top-to-bottom hierarchy**
1. Greeting without unnecessary personal data.
2. Today's next action card; one primary CTA.
3. Plan progress/weekly focus.
4. Due vocabulary count.
5. Speaking practice quick-start.
6. Compact progress insight based on completed evidence.
7. Offline/pack status indicator only when relevant.

**Interactions**
- Start lesson → lesson detail/player.
- Review words → vocabulary review.
- Talk → talk home.
- Progress → progress overview.
- Pack warning → pack manager.

**States**
- No plan: resume placement or create starter path per approved rule.
- No due vocabulary: positive empty state and suggested practice.
- Offline: show offline status without blocking local features.
- Missing pack: link to pack manager and show fallback.

### 5.2 Learning path — `learning.path`

- List plan weeks and lesson cards in deterministic order.
- Each lesson card: title, skill, reason, status and lock/availability state.
- Do not use arbitrary locks unrelated to curriculum prerequisites.
- Empty path explains next setup step.
- Stale content ID shows unavailable state and safe route to pack manager.

### 5.3 Lesson detail — `lesson.detail`

- Lesson title and learning objective.
- Skill tags and prerequisites, if defined by curriculum.
- Activities included.
- Estimated time where supplied by content.
- Pack availability.
- Start/resume CTA.
- No unsupported score/guarantee claims.

### 5.4 Lesson player — `lesson.player`

**Shared chrome**
- Close/leave control.
- Activity progress count.
- Prompt/instruction card.
- Main interaction surface.
- Audio playback and caption controls as applicable.
- Answer/record/stop/retry controls.
- Feedback region.
- Next action.

**Activity-specific micro-interactions**
- Repeat: play model phrase; replay; explicit record; stop; compare; show conservative word feedback.
- Read aloud: text presentation; optional phrase playback; record; compare against expected text and accepted variants.
- Sentence completion: sentence stem; input/choice as content defines; submit; validate; correction.
- Quick-fire Q&A: concise question; answer input/speech; next prompt after result.
- Listen-and-pick: audio play/replay; accessible answer choices; selected/incorrect state; explanation.
- Guided dialogue: role label; short tutor line; learner reply; prompt hints; script fallback.

**Universal rules**
- One correction at a time.
- Recognition uncertainty is not learner error.
- Persist completed activity before navigation.
- Interruptions return to last complete checkpoint.
- No raw audio retained by default.
- Captions, text scaling and accessible semantics are mandatory.

### 5.5 Lesson summary — `lesson.summary`

- Completed/partial status.
- Practice result and duration where valid.
- One or two actionable next steps.
- Skill evidence update.
- “Continue plan” and “Practise again” actions.
- Do not score incomplete/unheard speech as failure.

### 5.6 Vocabulary home — `vocabulary.home`

- Coverage against 3,000-word system.
- Due-review count.
- Recently learned/needs practice sections.
- Search/filter only if catalogue supports it.
- Coverage must be based on defined mastery state, not item views alone.

### 5.7 Vocabulary review — `vocabulary.review`

- One item at a time.
- Word, reviewed meaning, example and audio if included in pack.
- Learner response control.
- Feedback and next scheduling action.
- Session progress.
- Empty state when no review is due.
- Pack-unavailable state with download action.

### 5.8 AI Talk home — `talk.home`

- Two clear modes: Free Talk and Role-play.
- Scenario cards from approved installed content.
- Explain local speech processing and model availability.
- Show guided/scripted fallback when model tier cannot run LLM.
- Avoid public/social room CTA in MVP.

### 5.9 AI Talk session — `talk.session`

**Header**
- Scenario/mode.
- End session.
- Local-processing/mic state indicator.

**Conversation surface**
- Tutor and learner turn cards.
- Captions after utterance end in MVP.
- No exposed hidden system prompt or raw model trace.
- Keep previous turns concise.

**Controls**
- Start/stop listening.
- Tap to finish utterance.
- Repeat prompt.
- Speech speed.
- Captions.
- End session.

**Voice state UI**
- Idle: neutral, “Ready”.
- Listening: visible microphone state.
- Endpointing: “Listening…” transition.
- Transcribing: “Checking what you said”.
- Thinking: “Preparing a reply”.
- Speaking: waveform/text and stop control.
- Error/fallback: clear explanation; no dead-end.

**Rules**
- Default silence thresholds 800 ms A1–A2 and 600 ms B1+.
- Half-duplex without headset.
- Barge-in only with headset or confirmed echo cancellation.
- Tutor reply at A1–A2 is one or two short sentences.
- At most one correction per turn.
- Low confidence asks repeat; never overstates pronunciation.
- Scripted fallback on model failure.

### 5.10 Conversation summary — `talk.summary`

- Session completion/partial state.
- Target words used.
- One actionable correction or improvement area at a time.
- Feedback derived from local session processing.
- “Practise again” and “Back to Today”.
- Full transcript history is not persisted by default; do not create a permanent transcript timeline without approval.

### 5.11 Progress overview — `progress.overview`

**Sections**
1. Skill overview with evidence-backed state.
2. Weekly speaking activity/minutes.
3. Vocabulary coverage.
4. Streak/current consistency and repair option.
5. Recent completed sessions.
6. Weekly plan changes and reasons.

**Rules**
- Explain what metrics mean.
- No leaderboard.
- Do not equate streak with proficiency.
- Show “not enough practice evidence” where appropriate.

### 5.12 Skill detail — `progress.skill-detail`

- Skill name and short definition.
- Current evidence summary.
- Recent attempts and trend only when sample size supports it.
- Recommended next practice.
- Avoid pseudo-precise percentage scores without approved scoring semantics.

### 5.13 Reminders — `reminders.settings`

- Enable/disable local reminder.
- Time selection.
- Notification permission state.
- Streak repair explanation/action.
- No remote push requirement.
- If permission denied, keep reminder off and explain how to enable.

### 5.14 Me / profile — `profile.home`

- Local learner preferences: goal, optional goal detail, target timeline, daily minutes, native language and self-reported speaking comfort.
- A five-step, pre-populated preference editor is available from Profile and Settings → Learning.
- Saving updates the learner-owned SQLite profile in one transaction. The operation preserves onboarding completion, its original completion timestamp and diagnostic status.
- Profile edits do not rerun a diagnostic, assign a CEFR level or automatically recalculate an existing plan. The current four-week plan is an explicitly labelled sample, not a generated personalized plan.
- When a production plan engine is approved, saved preferences become inputs to a separate, explicit plan-generation/rebuild action. Saving preferences alone must not trigger a rebuild or silently change a learner's current plan.
- Cancel/back discards unsaved edits. A failed save keeps the previous local profile intact.
- App version and links to settings.
- Explicit note: local profile is not a remote account.

## 6. Settings experience

### 6.1 Settings home
Group into Learning, Audio & Speech, Accessibility, Privacy & Data, Downloads & Storage, About. Use concise row labels, descriptions and current values.

### 6.2 Audio settings
- Speech rate/slow speech.
- Selected voice only from installed/approved voices.
- Captions toggle (default should preserve accessibility; never suppress required captions without a clear alternative).
- Test voice control.
- Headset/audio route status where useful.

### 6.3 Accessibility
- Text size/system scaling.
- Reduced motion.
- Contrast and non-colour status.
- TalkBack labels are implemented in components, not merely a settings toggle.
- Touch target and focus behaviour validated.

### 6.4 Privacy and data
- Data-processing summary.
- Privacy notice.
- Microphone explanation.
- Optional telemetry and crash-reporting choices as separate controls.
- Delete learner profile/progress.
- Clear local diagnostics.
- No replay management while replay is unapproved.

### 6.5 Storage
- Used/free space where OS makes it available.
- Installed packs, version and size.
- Download queue, pause/resume/retry.
- Delete pack with impact confirmation.
- Never imply pack deletion deletes learner data.

### 6.6 About and licenses
- App version/build.
- Open-source notices.
- Model/voice/content attributions.
- Privacy contact and legal links once approved.
- License screen must reflect exact distributed artifacts, not just candidate model names.

## 7. Signup/login specification — intentionally unresolved

The user requested a signup/login journey, but the source architecture conflicts with assuming mandatory remote accounts: the MVP excludes cloud sync and does not specify an authentication backend, identity provider, account database or password recovery.

**Recommended MVP behaviour:** no remote signup/login gate. Create a local learner profile through onboarding. Make the distinction explicit in the UI and documentation.

**Current device-local session behavior:** Welcome can resume an existing profile stored on this device. Me can sign out of the local app session without deleting the profile or learning history. This is a navigation convenience, not account authentication: no password, email identity, OTP, provider token, cloud account or multi-user isolation is created. A person with access to the unlocked device can resume the saved profile. Data export and permanent learner-data deletion remain separate privacy actions.

**Future account journey [OPEN; do not implement until approved]:**
1. Welcome → optional account explanation.
2. Sign up with minimum approved fields.
3. Verify email/phone only if chosen identity provider requires it.
4. Sign in and session restore.
5. Password reset/account recovery if password-based auth selected.
6. Account deletion and data export.
7. Logout and local-data policy.
8. Offline sign-in policy and device transfer.
9. Conflict resolution if cloud sync is introduced.

Before implementing, choose identity provider, account purpose, data model, backend, session storage, recovery, deletion, child-user handling and offline semantics. Do not invent passwords, OTP, Google login or API endpoints.

## 8. Admin pages and fine-grained controls — proposed future scope

The parent pack defines static manifest/pack hosting but no admin dashboard. The minimal operational need could be served by a controlled content release pipeline rather than a general admin product. The following is a proposal requiring product/security approval.

### 8.1 Admin entry and security
- Separate operator sign-in from learner app.
- MFA recommended for privileged accounts.
- Server-side authorization for every action.
- Explicit session expiry and revocation.
- Role-specific route guard.
- Audit logging of drafts, reviews, approvals, publish and rollback.
- Never expose learner audio/progress; no such remote dataset exists in MVP.

### 8.2 Proposed admin navigation
1. Overview
2. Content Library
3. Lesson Editor
4. Assessment Editor
5. Vocabulary Management
6. Language/Translation Review
7. Model & Pack Registry
8. Validation & QA
9. Release Management
10. Roles & Permissions
11. Audit Log
12. System Settings

### 8.3 Overview page
- Draft content count, pending reviews, approved pack versions, failed validation, current production manifest.
- Each metric links to filtered relevant records.
- No learner analytics or personally identifiable information in MVP.

### 8.4 Content library page
- Search by stable ID, title, CEFR level, skill, locale, status and version.
- Filters: Draft, Review, Approved, Archived.
- View source/licensing/attribution metadata.
- Bulk actions only for non-destructive status changes and require confirmation.
- No silent in-place change to published version.

### 8.5 Lesson editor
- Editable title, objective, CEFR level, skill tags, activity sequence, instructions, target words, audio references and rationale metadata.
- Field-level validation and preview at low-end mobile viewport.
- Stable content IDs; clone creates a new version, not a new ID unless content identity changes.
- Draft save, compare versions, submit review.
- Published content immutable; correction creates new version.

### 8.6 Assessment editor
- Manage task prompt, expected answer/rubric, audio/content references and skill mapping.
- Require evidence/rubric review.
- Prevent assessment task from creating unapproved weak-area tags.
- Preview timing and accessibility instructions.

### 8.7 Vocabulary management
- Manage word, meaning, part of speech, level/band, example, accepted variants, review metadata and audio reference.
- Duplicate detection and stable ID.
- Require linguistic review for changes that affect learner evaluation.
- Do not change spaced-review algorithm from the content tool.

### 8.8 Language review
- Source text and translation side by side.
- Reviewer identity, status and notes.
- Hindi MVP explanations must be human-reviewed.
- Machine translation labelled; never auto-publish unreviewed instructional text.

### 8.9 Model and pack registry
- Pack ID/type/version, file size, SHA-256, minimum app version, RAM, languages, dependencies and license.
- Upload to quarantine first.
- Virus/file-type/size checks; validate model metadata.
- Require reproducible hash and provenance.
- No pack is publishable until license and QA gates pass.
- Release metadata must be signed [PROPOSED].

### 8.10 Validation and QA
- Schema validation.
- Dependency graph validation.
- Link/reference checks.
- License/attribution completeness.
- Required activity and accessibility checks.
- Model benchmark status.
- Fixed 200-prompt / 100-audio regression outcome where relevant.
- Block approval on P0 safety, privacy or integrity failure.

### 8.11 Release management
- Immutable release candidate.
- Reviewer and approver separation.
- Staged manifest promotion.
- Current production version and previous known-good version.
- Rollback to an approved prior manifest.
- Publish audit event with operator, version, timestamp and reason.
- Emergency disable for compromised pack; app must handle removal/update gracefully.

### 8.12 Roles and permissions
Use least privilege: Author, Reviewer, Approver, Release Operator, Auditor. No single role should author and approve its own production release where feasible. Enforce permissions server-side, not only by hiding buttons.

### 8.13 Audit log
Record operator, action, resource/version, timestamp, result and reason. Avoid storing secrets, learner speech or unnecessary personal data. Logs are append-only from the application perspective and access-controlled.

### 8.14 System settings
- Allowed pack origins.
- Manifest schema versions.
- Supported app versions.
- Minimum device tier.
- Release channels.
- Emergency release disable.
Changes require privileged approval and audit.

## 9. Shared component inventory

These are logical component responsibilities, not implemented component filenames.

| Component | Inputs | Visible states | Behaviour |
|---|---|---|---|
| PrimaryButton | Label, enabled/loading | Default, disabled, loading | Prevent duplicate submission |
| ProgressStepper | Current/total | Current/completed | Accessible progress announcement |
| OptionCard | Label, description, selection | Idle/selected/disabled | Keyboard/screen reader selection |
| LessonCard | Lesson summary, rationale, status | Planned/current/completed/unavailable | Navigate to lesson detail |
| PackCard | Pack metadata/state | Missing/downloading/installed/failed | Download, resume, delete |
| AudioStateIndicator | Voice pipeline state | Idle/listening/thinking/speaking/error | Visible and screen-reader state |
| RecordControl | Permission/state | Ready/recording/stopping/disabled | Explicit start/stop |
| CaptionPanel | Tutor/learner text | Empty/visible/unavailable | Accessible text output |
| FeedbackCard | Evidence/correction | Positive/retry/correction | One actionable correction |
| ActivityProgress | Current/total | In progress/completed | Never mark incomplete as done |
| EmptyState | Reason/action | Empty | Explain next useful step |
| ErrorState | Safe message/recovery action | Recoverable/terminal | Provide retry/fallback |
| OfflineBanner | Connectivity/pack state | Hidden/informational/blocking only when needed | Never imply network needed for local work |
| ConfirmationDialog | Action/consequence | Open/confirm/cancel | Protect destructive changes |
| ConsentToggle | Purpose/value | On/off/disabled | Purpose-specific; no bundled consent |
| MetricCard | Label/value/definition | Available/insufficient evidence | No misleading precision |
| AdminStatusBadge | Draft/review/approved/published | State-specific | Not a substitute for authorization |
| AdminAuditTable | Event metadata | Loading/empty/error | Read-only, role-limited |

## 10. Small UI details and interaction rules

- Every icon-only button has an accessible name and hint.
- Every toggle has a clear label and consequence.
- Destructive buttons use explicit verbs (“Delete downloaded pack”), not vague “Remove”.
- Disabled states explain why where the reason is not obvious.
- Loading states announce progress and allow cancellation where safe.
- Error state includes a next action; avoid “Something went wrong” alone.
- Selected options are represented with semantics and text/icon, not color only.
- Text inputs validate on submit and provide field-level guidance.
- Preserve state on back navigation unless the user explicitly discards it.
- Prevent double taps on record, submit, finish and delete.
- Confirm only destructive or irreversible actions; avoid excessive confirmations.
- Avoid surprise audio playback; learner initiates audio or can stop it.

## 11. Universal screen state matrix

| State | Required presentation |
|---|---|
| Loading | Clear action-specific progress; no indefinite spinner |
| Empty | Explain why empty and the next useful action |
| Error | Safe message, recovery action, stable internal code |
| Offline | Continue local functionality and identify only blocked network update |
| Permission denied | Explain reason and system settings path |
| Low memory | Explain reduced mode and keep non-AI learning usable |
| Missing pack | Show what is missing and how to download |
| Partial progress | Mark partial; do not falsely complete |
| No evidence | Say insufficient evidence rather than showing zero proficiency |
| Large text | Reflow/scroll without clipped primary actions |
| Screen reader | Logical heading order and announced state changes |

## 12. Phase 2 and Phase 3 experience

### Phase 2
- AI debate/group discussion unlocks around B1 as specified by parent pack.
- Phoneme-level pronunciation uses separate scoring and calibration.
- Live captions can be considered with streaming STT.
- Each feature requires its own safety, accuracy and device-performance acceptance.

### Phase 3
- Real-person rooms require matching, signaling, relay/managed voice SDK, moderation, report/block, identity/trust and legal review.
- Do not expose room entry in MVP navigation.

## 13. UX analytics events (privacy-minimized)

[PROPOSED] If opted-in telemetry is enabled, use event names and numeric counts/timings only:
- onboarding_started/completed
- diagnostic_started/completed
- plan_created
- lesson_started/completed
- talk_session_started/completed
- pack_download_started/completed/failed
- permission_result
- model_fallback_used
- app_crash

Do not include audio, transcripts, free-text answers, personal identifiers or sensitive goal details. Keep local diagnostic events distinct from opt-in remote telemetry.

## 14. Page-level release checklist

- [ ] Welcome/privacy notices accurate to actual build.
- [ ] Five onboarding questions match approved set.
- [ ] Diagnostic estimates are evidence-aware.
- [ ] Plan rationale appears on each lesson.
- [ ] All six activity types have complete interaction/state coverage.
- [ ] AI Talk handles all voice pipeline states and fallbacks.
- [ ] Vocabulary coverage/review semantics match content spec.
- [ ] Progress is grounded in completed evidence.
- [ ] Settings include privacy, accessibility, audio and storage controls.
- [ ] Local data deletion and pack deletion are clearly distinct.
- [ ] No mandatory signup/login until approved.
- [ ] Admin console remains unbuilt until separately approved.
- [ ] Every critical screen passes TalkBack and large text.
- [ ] Audio lifecycle is correct on all route/app lifecycle exits.
- [ ] All offline and low-resource states tested.
