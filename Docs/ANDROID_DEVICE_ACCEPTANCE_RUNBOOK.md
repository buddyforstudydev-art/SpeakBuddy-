# SpeakBuddy — Android Device Acceptance Runbook

**Branch:** `feat/android-frontend-foundation`  
**Current code head:** `5630fd8ddbdfc78e91bf92e4a079a199ed7b5d38`  
**Latest automated workflow:** [47543376464](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47543376464)  
**Status:** Manual/device acceptance not yet performed.

This runbook is the execution record for FE-11 release readiness and the remaining FE-UX visual gates. Do not mark a check as passed from a source inspection, JavaScript export or CI compile. Record the actual Android device, OS version and observed outcome.

## 1. Get and install the debug APK

The latest workflow completed SUCCESS, including source checks, configured regressions, Android/web JavaScript exports, Expo Prebuild, native module autolinking, Gradle debug APK assembly and artifact upload. Artifact `speakbuddy-android-debug` (ID `15943411074`, 58,903,660 bytes) is available until 12 December 2026 at 16:53:51 UTC. Artifact archive SHA-256: `b44e801943a06d2e35cb8a144c59d3afe2506644e48067f53d5e554389779a25`. This is CI packaging evidence, not device acceptance.

1. Open [workflow 47543376464](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47543376464).
2. Confirm the workflow conclusion is SUCCESS and the `speakbuddy-android-debug` artifact (ID `15943411074`) is listed.
3. Download the artifact ZIP from the Actions run and extract `app-debug.apk`.
4. On Windows, connect an Android device with USB debugging enabled, accept its authorization prompt, and open PowerShell in the directory containing the APK.

```powershell
adb devices
$apk = ".\app-debug.apk"
adb install -r $apk
adb logcat -c
adb shell monkey -p com.speakbuddy.app 1
```

The Android application ID is `com.speakbuddy.app`. Use a development build with the native module; Expo Go is not the target runtime for these checks.

To capture crash-level logs immediately after a reproduction:

```powershell
adb logcat -d -s AndroidRuntime:E ReactNativeJS:E
```

Remove personal information, device identifiers and any unrelated application logs before sharing a log excerpt.

## 2. Record the device under test

Use at least one emulator for repeatable layout smoke checks and a physical Android device for runtime/accessibility acceptance. The release test matrix requires both a Tier L device (4 GB RAM or less) and a Tier M device (around 6 GB RAM) for the relevant low-end and mid-range runtime gates.

| Field | Record |
|---|---|
| Device model | |
| Physical device or emulator | |
| Android version / API | |
| RAM tier (L / M / H) | |
| App version / tested commit | |
| System theme | Light / Dark |
| Display and font scale | |
| TalkBack | Enabled / Disabled |
| Test date | |
| Tester | |

Do not infer the approved device support matrix from these sample tiers; that remains a product decision.

## 3. Core route and visual smoke checks

For each route, verify the page opens, the main heading is announced/readable, the primary action is reachable, Back returns to the expected screen, long content scrolls, and there is no clipped text or overlapping control.

| Area | Routes / actions | Expected result |
|---|---|---|
| First launch | Welcome, Privacy, Onboarding | Existing onboarding remains usable; saved drafts resume after navigation |
| Direct route access | Open a lesson, practice, profile, progress or settings link before setup is complete | Welcome → Privacy → resume onboarding → Diagnostic briefing; after deferral, return to the requested safe in-app destination |
| Diagnostic gate | Open a protected learner link after onboarding completion but before diagnostic deferral | Diagnostic briefing opens; after deferral, the original safe route is resumed |
| Unsafe return path | Attempt external URL, scheme-relative URL, traversal or encoded-path destination as a return parameter | Destination is rejected; app never navigates outside its allowlisted learner routes |
| Learn | Today, Path, Plan | Sample content is labelled; no fabricated completion or personalized plan |
| Lessons | Lesson detail, Player, Summary | Text-only preview is clear; no learner score or persisted attempt is claimed |
| Practice | Practice, Free Talk, Role-play, Session, Summary | Scripted prompts/replies are clearly labelled; typed text is temporary |
| Grammar | Grammar sample | Answer explanation is readable; no real assessment claim |
| Readiness | Listening and Pronunciation | Informational/unavailable state; no fake play or recording control |
| Vocabulary | Words, word detail, sample review | Sample catalogue is identified; no mastery or due-date claim |
| Progress | Progress, each skill detail | Insufficient evidence remains “NOT YET MEASURED”; no zero-score placeholder |
| Learner profile | Me, Profile | Values reflect local onboarding data and remain read-only |
| Settings | Home and all six sections | Device/platform values are truthful; unavailable capabilities are informational |
| Packs | Pack Manager | Availability is described honestly; no unapproved model download is implied |

Repeat route smoke checks after a cold launch, not only through Fast Refresh.

## 4. Theme, text scaling, keyboard and interaction

- [ ] Check Learn, Practice, Words, Progress and Me in Android light mode.
- [ ] Check the same tabs and pushed routes in Android dark mode.
- [ ] Check long headings, multi-line descriptions, cards and buttons at default font scale.
- [ ] Increase Android font scale through system Settings up to 200%; check every route above for clipped, hidden or unreachable content.
- [ ] Check small-screen layout and vertical scrolling at large font scale.
- [ ] Open the keyboard in onboarding, vocabulary search and the scripted Session text field; verify the active field and primary action remain usable.
- [ ] Dismiss the keyboard and verify the Android Back action does not unexpectedly exit the screen.
- [ ] From Practice, Words, Progress and Me tab roots, verify hardware Back returns to Learn.
- [ ] From Learn, verify first Back shows “Press back again to exit”; verify a second press within two seconds exits.
- [ ] From nested lesson detail, word detail, profile and Settings routes, verify hardware Back returns to the previous screen.
- [ ] During an active lesson, press hardware Back and verify Keep learning dismisses the alert, Save and exit preserves the active attempt/activity position, and End attempt explicitly abandons the attempt.
- [ ] Verify Back listener cleanup after leaving the lesson and after returning to a tab root.
- [ ] Verify top/bottom safe areas and tab bar visibility when the keyboard is shown and hidden.
- [ ] Verify interactive controls meet the 48dp touch-target baseline where applicable.
- [ ] Enable Android reduced motion and confirm the UI respects the system preference.
- [ ] Check that pressed, selected, loading, error and disabled states are not communicated by colour alone.

Restore any system font/display settings changed for testing before handing the device back.

## 5. TalkBack acceptance

Enable TalkBack from Android Settings → Accessibility → TalkBack. Navigate the core routes using TalkBack gestures rather than visually tapping each control.

- [ ] Screen title/heading is announced before the body content.
- [ ] Each action has a meaningful accessible name and button role.
- [ ] Search, clear-search, scenario selection and navigation actions have distinct labels.
- [ ] Skill status, loading, error, empty and informational states are understandable when read aloud.
- [ ] No decorative icon is announced as meaningless duplicate content.
- [ ] Focus order follows the visual reading order and does not jump behind modal/keyboard content.
- [ ] Focus remains visible/logical after route transitions and returning from pushed screens.
- [ ] No essential status is conveyed by colour alone.

Record the route and exact control for every issue; include a screen recording only when it contains no personal learner information.

## 6. Local persistence and privacy checks

### Synthetic SQLite restart check

The development-only path `Me → Open local storage checks` uses the separate `speakbuddy-native-qa.db` database and synthetic data. It must not mutate or be confused with the learner's normal `speakbuddy.db`.

1. Open the local storage checks route from Me in a development build.
2. Run the synthetic persistence check and record its generated checkpoint/status.
3. Force-stop and relaunch the app without Fast Refresh:

```powershell
adb shell am force-stop com.speakbuddy.app
adb shell monkey -p com.speakbuddy.app 1
```

4. Reopen the QA route and verify the persisted synthetic profile/checkpoint is present and that the runtime checkpoint changed as expected.
5. Record the result and any database/migration error. Do not copy or share the database file.

### Learner privacy smoke check

- [ ] Typed Free Talk/Role-play preview text is not shown after leaving the Session.
- [ ] Scripted example responses do not change according to the typed text.
- [ ] Normal learner routes do not request microphone permission or initiate recording/playback.
- [ ] Profile and Settings describe local storage and unavailable cloud sync accurately.
- [ ] No audio, transcript or typed preview content is observed leaving the app during the tested normal learner flow.

Do not use real personal speech or personal profile data in QA. Use synthetic inputs only.

## 7. Separate microphone feasibility gate

The development-only speech capture route is not part of normal learner practice. Run it only as the separately approved native feasibility test, after explicit user action and Android permission, on representative physical Tier L and Tier M devices. Capture numeric metadata only; do not record, transcribe or share spoken content. An emulator can check permission/module UI, but cannot prove real-device microphone performance.

This gate does not establish VAD, STT, LLM, TTS, pronunciation scoring or diagnostic placement readiness.

## 8. Defect recording template

For each failed check, record:

| Field | Value |
|---|---|
| Test ID / section | |
| Route | |
| Device / Android version | |
| Theme / font scale / TalkBack | |
| Steps to reproduce | |
| Expected | |
| Actual | |
| Severity (Blocker / Major / Minor) | |
| Screenshot or redacted log reference | |
| Fix commit / retest result | |

Do not include learner speech, transcripts, real names, phone numbers, accounts or the local SQLite database in evidence.

## 9. Sign-off

| Acceptance gate | Status | Evidence / defect reference |
|---|---|---|
| Debug APK builds and artifact is downloadable | Pending | |
| Physical install and cold launch | Pending | |
| Light/dark visual QA | Pending | |
| 200% font scaling | Pending | |
| Keyboard, safe area and Back behaviour | Pending | |
| TalkBack route acceptance | Pending | |
| Reduced-motion preference | Pending | |
| Synthetic SQLite restart/recovery | Pending | |
| Offline / low-storage / lifecycle smoke tests | Pending | |
| Tier L / Tier M audio feasibility (separate gate) | Blocked pending test devices | |
| Privacy/network inspection | Pending | |

**Release rule:** do not report Android release readiness until required automated CI, native packaging, physical device and accessibility gates have evidence. A successful APK build alone is not release acceptance.


## FE-UX-07 / FE-UX-08 / FE-UX-09 device acceptance notes

The source and native build passed workflow 47543376464 on commit 5630fd8ddbdfc78e91bf92e4a079a199ed7b5d38. Use the APK artifact ID 15943411074 for later device execution. In addition to the route checks above, explicitly verify: the Welcome → Privacy → five-step Onboarding → Diagnostic deferral sequence; return to a requested safe learner deep link after setup; rejection of unsafe/external destinations; hardware Back from each tab root; double-Back exit hint on Learn; active lesson Keep learning / Save and exit / End attempt choices; persistence of attempt position after Save and exit; TalkBack announcement and focus order; 200% text scale; and keyboard/safe-area layout. Record device/API, commit, date and observed results. These checks remain unperformed until executed on a real Android environment.
