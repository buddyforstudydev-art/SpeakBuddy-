# SpeakBuddy — Routes and Navigation Specification

**Status:** Mixed specification with current-branch implementation notes · **Parent:** Product & Engineering Documentation Pack v0.1 (24 Nov 2026)  
**Repository audit:** The default branch currently contains documentation only. No router, screens, navigation library, app entry point or route implementation was present in the audited tree. All route IDs below are proposed logical destinations, not observed code routes.

## 1. Rules and scope

- [SOURCE] Android-first, offline-first, on-device inference. Core MVP features must work after required packs are downloaded.
- [SOURCE] MVP has no cloud sync, no real-person rooms, and no server-side AI.
- [OPEN] Authentication, account recovery, remote accounts, server API routing and admin web application are not defined. Do not build remote auth routes or claim user accounts exist without approval.
- [IMPLEMENTED — DEVICE-LOCAL ONLY] A saved learner profile can be resumed from Welcome and signed out from Me. Protected learner routes require the local session marker to be active; public Welcome/Privacy routes remain reachable. This marker is not remote authentication or a shared-device security boundary.
- [PROPOSED] Use typed navigation parameters and stable route IDs. Route names are implementation-neutral; map them to the selected React Native or Flutter navigation system after the framework decision.
- Every screen must handle loading, empty, error, offline, permission-denied and low-resource states where applicable.

## 2. Route catalogue

| Route ID | Screen | Phase | Access / guard | Main purpose |
|---|---|---:|---|---|
| `app.welcome` | Welcome | M | First launch | Explain SpeakBuddy and begin setup |
| `app.privacy-notice` | Privacy notice | M | Before applicable processing | Explain local processing, audio handling and optional diagnostics |
| `app.permissions.microphone` | Microphone pre-permission | M | Only when learner starts speaking | Explain purpose, then invoke OS permission |
| `onboarding.goal` | Learning goal | M | Setup incomplete | Capture goal |
| `onboarding.deadline` | Deadline | M | Setup incomplete | Capture target timeframe |
| `onboarding.daily-time` | Daily time | M | Setup incomplete | Capture available minutes |
| `onboarding.native-language` | Native language | M | Setup incomplete | Capture first language |
| `onboarding.comfort` | Speaking comfort | M | Setup incomplete | Capture self-reported comfort |
| `assessment.intro` | Diagnostic introduction | M | Five answers saved | Explain three-minute spoken placement |
| `assessment.task` | Diagnostic task | M | Assessment active | Capture one task at a time |
| `assessment.results` | Placement result | M | Assessment completed / fallback result | Show supported CEFR band and evidence/limitations |
| `plan.overview` | Four-week plan | M | Placement available | Show plan and “why this lesson” |
| `pack-manager` | Model and content packs | M | Any learner | Download, resume, verify and delete packs |
| `home.today` | Today | M | Local learner initialized | Daily action, progress snapshot and next lesson |
| `learning.path` | Learning path | M | Local learner initialized | Browse ordered plan and lessons |
| `lesson.detail` | Lesson overview | M | Lesson available | Objectives, duration estimate, required pack and start |
| `lesson.player` | Lesson player | M | Valid lesson/activity | Run six MVP activity types |
| `lesson.summary` | Lesson summary | M | Lesson attempt completed / partial | Show result, skills and next step |
| `vocabulary.home` | Vocabulary | M | Local learner initialized | Coverage meter and saved vocabulary |
| `vocabulary.review` | Spaced review | M | Due items exist | Review due words |
| `talk.home` | AI Talk | M | Required models available or fallback | Choose free talk or role-play |
| `talk.session` | Conversation | M | Mic permission and runtime ready | Hands-free local conversation |
| `talk.summary` | Conversation feedback | M | Session ended | Show corrections and target words |
| `progress.overview` | Progress | M | Local learner initialized | Skills, streak, coverage and speaking activity |
| `progress.skill-detail` | Skill detail | M | Skill ID valid | Show evidence-backed history |
| `reminders.settings` | Reminders and streak repair | M | Local learner initialized | Local reminder schedule and repair controls |
| `profile.home` | Me / learner profile | M | Local learner initialized | Preferences and local identity |
| `settings.home` | Settings | M | Any learner | App, audio, accessibility and privacy preferences |
| `settings.appearance` | Appearance settings | M | Any learner | Select System, Dark or Light locally |
| `settings.audio` | Audio settings | M | Any learner | Speech rate, captions and voice configuration |
| `settings.accessibility` | Accessibility | M | Any learner | Text size, reduced motion and assistive options |
| `settings.privacy` | Privacy controls | M | Any learner | Telemetry choices, data explanation and deletion |
| `settings.storage` | Storage | M | Any learner | Pack/storage status and cleanup |
| `settings.about` | About and licenses | M | Any learner | Version, model/content notices and licenses |
| `admin.*` | Admin console | [OPEN] | Proposed trusted operator only | Not part of the defined MVP; see User and Admin Experience Specification |

## 3. Navigation structure

**Proposed primary navigation:** Today, Path, Talk, Vocabulary, Progress, Me. Keep high-frequency actions reachable without exposing diagnostic/admin setup controls in the learner tab bar.

```text
Welcome → Privacy → Onboarding (5 answers) → Diagnostic → Placement
                                                ↓
                                      Four-week plan → Pack manager
                                                ↓
Today ─┬─ Path → Lesson detail → Lesson player → Lesson summary
       ├─ Talk → Free talk / role-play → Conversation → Feedback
       ├─ Vocabulary → Review
       ├─ Progress → Skill detail
       └─ Me → Settings → Privacy / Audio / Accessibility / Storage
```

## 4. Parameters and validation

| Route | Parameters | Validation |
|---|---|---|
| `lesson.detail` | `lessonId` | Must resolve in installed/current content catalogue; otherwise show unavailable-content state |
| `lesson.player` | `lessonId`, optional `activityId`, optional `attemptId` | Validate IDs and content version; restore only a compatible checkpoint |
| `lesson.summary` | `attemptId` | Must reference a locally stored attempt |
| `assessment.task` | `assessmentAttemptId`, `taskIndex` | Index in range; persist checkpoint before leaving |
| `progress.skill-detail` | `skillId` | Must match controlled skill registry |
| `talk.session` | `mode`, `scenarioId?` | Mode is `free_talk` or `role_play`; scenario must be installed and approved |
| `vocabulary.review` | `reviewQueueId?` | Resolve due queue locally; stale item is skipped safely |
| `pack-manager` | `packId?` | Pack ID must match manifest schema and allowlisted delivery origin |

Never accept arbitrary filesystem paths, model URLs, deep-link JavaScript, raw SQL or untrusted file identifiers as navigation parameters.

## 5. Deep links and external entry points

[OPEN] No external deep-link requirements are specified. [PROPOSED] MVP may support only safe internal links to a lesson or vocabulary item once content IDs and link verification are defined. Reject unknown schemes, unknown hosts, malformed IDs, expired content references and links that try to bypass onboarding/consent/permission gates. Deep links never grant admin access.

## 6. Guards and transitions

1. First launch routes to welcome; returning local learner routes to Today unless setup is incomplete.
2. A missing privacy notice acknowledgement routes to the notice before the relevant data processing.
3. Microphone permission is requested just-in-time, never at app launch.
4. Diagnostic placement requires five onboarding answers; if speech cannot be evaluated, preserve the attempt and offer retry/skip only where the diagnostic spec allows it.
5. A lesson requiring a missing content pack routes to Pack Manager with a return destination.
6. A model unavailable or memory-constrained routes to a scripted fallback, not a dead end.
7. Any screen may be left safely; active recording must stop and audio buffers must be cleaned before navigation completes.
8. Admin access is not a hidden learner route. It needs a separately approved authentication and authorization design.

## 7. Cross-route edge cases

- Process death: resume from the last durable checkpoint; do not replay audio or repeat a completed attempt.
- Back navigation during recording: stop capture, close the mic and dispose buffers.
- Offline: all downloaded lesson/talk workflows remain available. Manifest refresh failure uses cached manifest; show stale-version warning where relevant.
- Missing pack: show exact pack requirement, size where known, download/resume/delete actions.
- Corrupt content: quarantine the pack and route to retry; never parse unchecked content as trusted.
- Low memory/thermal pressure: degrade runtime tier or move to scripted dialogue.
- Permission denied: explain why a speaking feature needs it; offer typing/skip/fallback where supported; do not loop permission prompts.
- Database migration failure: preserve recoverable DB, stop writes, present recovery instructions.
- Locale/time-zone change: preserve stored timestamps consistently and render local time.
- Duplicate taps: disable or idempotently handle navigation-triggering actions.

## 8. Accessibility requirements

Every route must have a meaningful screen title, predictable focus order, accessible labels/hints, scalable text, non-colour-only status indicators, sufficient touch targets and TalkBack verification. Audio controls must announce recording/listening/speaking state. Caption and slow-speech controls must be accessible.

## 9. Route acceptance checklist

- [ ] Every route maps to one documented user goal.
- [ ] Every parameter has a typed schema and validation.
- [ ] Back, process-death and offline transitions are covered.
- [ ] Permission prompts are just-in-time.
- [ ] Audio stops on every exit path.
- [ ] Missing/corrupt packs recover without losing learner history.
- [ ] No auth or admin route is treated as implemented while [OPEN].
- [ ] Deep links cannot bypass gates or grant privileges.
- [ ] TalkBack and large-text QA completed.

## 10. Related specifications

- [USER_AND_ADMIN_EXPERIENCE_SPECIFICATION.md](USER_AND_ADMIN_EXPERIENCE_SPECIFICATION.md)
- [FEATURES_AND_USER_FLOWS.md](FEATURES_AND_USER_FLOWS.md)
- [API_AND_DATA_CONTRACTS.md](API_AND_DATA_CONTRACTS.md)
- [SECURITY_AND_PRIVACY.md](SECURITY_AND_PRIVACY.md)
- [ERROR_HANDLING_AND_RECOVERY.md](ERROR_HANDLING_AND_RECOVERY.md)
- [Product & Engineering Documentation Pack.md](Product%20%26%20Engineering%20Documentation%20Pack.md)


---

## 11. Current branch route implementation audit — 4 December 2026

**Branch:** feat/android-frontend-foundation. The earlier note that the audited tree contained documentation only referred to the default-branch baseline; this feature branch contains the current Expo Router implementation.

### Actual route map

| Route | Source file | Current state |
|---|---|---|
| / | app/index.tsx | Local-profile resolver and retryable storage failure |
| /welcome | app/welcome.tsx | Implemented |
| /privacy | app/privacy.tsx | Current-build privacy notice |
| /onboarding | app/onboarding.tsx | Five-question, SQLite-backed onboarding |
| /diagnostic | app/diagnostic.tsx | Briefing and defer flow only; assessment engine inactive |
| /(tabs)/learn | app/(tabs)/learn.tsx | Today dashboard preview |
| /(tabs)/practice | app/(tabs)/practice.tsx | Free Talk / Role-play entry |
| /(tabs)/words | app/(tabs)/words.tsx | Sample vocabulary catalogue |
| /(tabs)/progress | app/(tabs)/progress.tsx | Evidence-empty progress overview |
| /(tabs)/me | app/(tabs)/me.tsx | Local profile and Settings entry |
| /path and /plan | app/path.tsx and app/plan.tsx | Fixed four-week demonstration outline |
| /lesson/[lessonId] | app/lesson/[lessonId].tsx | Included sample lesson detail |
| /lesson/player/[lessonId] | app/lesson/player/[lessonId].tsx | Six text-only activity previews |
| /lesson/summary/[lessonId] | app/lesson/summary/[lessonId].tsx | Non-persistent preview summary |
| /practice/free-talk and /practice/role-play | app/practice/* | Scripted mode and scenario selection |
| /practice/session and /practice/summary | app/practice/* | Text-only scripted preview; no live AI |
| /word/[wordId] and /words/review | app/word/* and app/words/* | Sample word detail; review unavailable |
| /progress/skill/[skillId] | app/progress/skill/[skillId].tsx | Not-yet-measured skill detail |
| /profile | app/profile.tsx | Read-only local learner profile |
| /settings and /settings/[section] | app/settings/* | Six settings areas with unavailable capabilities stated |
| /packs | app/packs/index.tsx | Pack availability only; no install/remove controls |
| /dev/native-storage-check and /dev/speech-capture-check | app/dev/* | Development-only QA tools |

The learner tab bar is five items: Learn, Practice, Words, Progress and Me. This is the approved current Android implementation decision; web/admin routes remain out of scope.

### Guard and recovery behaviour

- New or incomplete learners are directed through Welcome/Onboarding.
- Completed learners see the diagnostic briefing until they defer it; this build does not assign a placement level.
- A deferred learner can enter Learn.
- A local database read failure in the learner-tab guard now remains on an error/retry state; it is not treated as a missing profile and does not redirect to Welcome.
- Diagnostic deferral now shows a busy state and a recoverable save error.

### Android hardware-Back behaviour

- At the five learner tab roots, Back from Practice, Words, Progress or Me returns to Learn.
- At the Learn root, the first Back press shows “Press back again to exit”; a second press within two seconds exits the app.
- Nested routes and non-tab screens delegate to Expo Router's normal stack behaviour.
- During an active sample lesson, Android Back opens a pause choice: Keep learning, Save and exit, or End attempt. Save and exit preserves the active local attempt/activity position. End attempt is explicit and invokes the existing terminal abandonment use case.
- The listener is Android-only, is registered only after local learner access is ready, and is removed when the owning screen/layout is left.

### Automated route verification

The Android foundation workflow runs npm run test:route-registry. It checks route-file existence, explicit root-stack registration and the five accessible tab labels. The focused `test:android-back-navigation` suite covers the pure tab-root decision policy, double-press timing, nested-route delegation and lesson pause/exit contract. These are source/CI checks, not physical-device Back or Alert validation.


## 6. Active frontend route additions — 4 December 2026

| Route | Purpose | Current boundary |
|---|---|---|
| `/practice/grammar` | Three-question grammar-in-use sample | Deterministic authored example; not persisted or scored as proficiency |
| `/practice/listening` | Listening feature readiness | No reviewed audio is bundled; no play control is shown |
| `/practice/pronunciation` | Word-level pronunciation feature readiness | No learner microphone/runtime/result is connected |
| `/words/review` | Five-word sample review preview | Temporary reveal/next flow; no spaced-review schedule is calculated |

All routes are registered in the root stack and route-registry regression suite. The complete screen/integration matrix is in `FRONTEND_COMPLETION_MATRIX.md`.


## 12. Protected learner-route access and deep-link continuation — 5 December 2026

- The root navigator checks the local learner profile before rendering protected learner routes.
- Public entry routes are limited to Welcome and Privacy (plus the root index resolver). First-time learners opening Onboarding directly are routed through the Privacy notice.
- Incomplete profiles remain in the existing five-step onboarding flow; completed profiles with diagnostic status `not_started` are routed through the Diagnostic briefing before protected routes.
- Diagnostic deferral enables protected learner routes. A deferred learner who opens Diagnostic directly is returned to Learn.
- A same-app return-path allowlist preserves a requested learner destination through Welcome → Privacy → Onboarding → Diagnostic. It rejects external URLs, scheme-relative URLs, traversal, encoded separators, query/hash injection, setup routes and development-only routes.
- These are source/CI route-policy checks; cold-start deep links, Android task-stack behaviour, process restart and accessibility must still be checked on a device.


## Repository implementation checkpoint — 5 December 2026

The route specification began as a proposed logical contract. The current branch now contains the corresponding Expo Router implementation and automated access guard:

- FE-UX-07 implements Welcome, current-build Privacy, the existing five-answer onboarding flow and diagnostic briefing/deferral.
- FE-UX-08 implements Android tab-root Back policy and active lesson pause/exit choices.
- FE-UX-09 implements local-profile protected-route decisions, safe same-app return destination validation and deep-link continuation through first launch.
- Source and automated CI verification: workflow [47543376464](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47543376464), SUCCESS on commit `5630fd8ddbdfc78e91bf92e4a079a199ed7b5d38`; Android debug artifact ID `15943411074`.
- [DEFERRED] Android cold-start links, physical Back/Alert, TalkBack, large font and device lifecycle acceptance are tracked separately in `Docs/ANDROID_STUDIO_DEFERRED_WORK.md`.



## 13. Current active-branch profile route implementation — 6 December 2026

The current implementation is in `feat/android-frontend-foundation`, using Expo Router 6 and the local SQLite learner profile:

| Route | File | Current status | Behaviour |
|---|---|---|---|
| `/profile` | `app/profile.tsx` | IMPLEMENTED | Read-only summary of the saved local learner preferences and diagnostic status |
| `/profile/edit` | `app/profile/edit.tsx` | IMPLEMENTED — CI pending | Five-step editor prefilled from the saved profile; save updates preferences transactionally and returns to the route that opened it |

The editor validates the selected options and preserves `onboarding_completed`, `onboarding_completed_at` and `diagnostic_status`. It does not re-run the diagnostic, infer a CEFR level or automatically rebuild the current sample plan. Those behaviours remain explicitly outside this route's contract.

Automated verification is tracked under FE-UX-14 and `test:profile-editing` / `test:profile-editing-ui`. Physical-device selection, back navigation, TalkBack and large-font checks remain AND-22.


## 14. Profile preference editor route guard and root stack — 6 December 2026

- `/profile/edit` is a protected learner route. It is not a public/setup route.
- The root Expo Router stack registers the route explicitly as `profile/edit`.
- The same-app return-path allowlist includes `/profile/edit` so the learner can resume the requested route after first-launch setup without accepting arbitrary destinations.
- The route registry and protected-route tests verify screen-file existence, root-stack registration and access guard behavior.


## 15. Responsive Words route behaviour — 6 December 2026

The current Words tab supports two layouts based on live window width:

- Below 1024dp, select a word to navigate to /word/[wordId] as on a phone.
- At 1024dp and wider, select a word in the master list to update the inline detail panel; the full /word/[wordId] route remains available from that panel.
- useWindowDimensions and shouldUseWordsMasterDetail resolve layout when a foldable, landscape or split-screen window changes width.

No content schema, review schedule or learning evidence is added by the two-pane view. Device accessibility and foldable acceptance remains AND-21d–AND-21e.



## 16. Device-local Appearance settings — 6 December 2026

- `/settings/appearance` is exposed by the grouped Settings route `/settings/[section]`.
- The three allowed choices are System, Dark and Light. The selected preference is stored in SQLite v5 in the app-level local_appearance_settings table, separate from learner profile/progress records.
- Settings applies changes immediately through NativeWind and restores the saved choice on app startup. First install defaults to System.
- The selected radio is exposed with both native checked state and an explicit web aria-checked value.
- See ADR-007, FE-UX-18 and BL-49. Android OS theme changes, app restart and TalkBack acceptance remains AND-23.


## 17. Device-local learner session — 9 December 2026

- Welcome checks for a saved learner profile. Existing learners can resume it on the current installation without re-entering onboarding answers.
- A new learner still follows Welcome → Privacy → the five-question local onboarding flow.
- Me offers a confirmation-gated **Sign out on this device** action.
- Sign-out marks the local session inactive and returns to Welcome. It does not delete the profile, preferences, reminders or lesson history.
- Root and tab navigation guards redirect a signed-out profile away from protected learner routes. Welcome and Privacy remain public.
- The marker is local app navigation state, not a credential, account identity, password lock or protection from another person using an unlocked device. Remote signup/login and shared-device isolation remain open product/security decisions.
