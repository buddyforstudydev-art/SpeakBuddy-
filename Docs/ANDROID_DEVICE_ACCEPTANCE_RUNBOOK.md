# SpeakBuddy — Android Device Acceptance Runbook

**Updated:** 11 December 2026  
**Branch:** `feat/android-frontend-foundation`  
**Latest verified app/test commit:** `f41590802418a0b58022e5dbd5864af104b3faaa`  
**Latest completed Android APK workflow:** [48610073330](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330) — SUCCESS, 82/82 steps  
**APK artifact:** `speakbuddy-android-debug`, ID `16435259494`, 59,666,348 bytes  
**Archive SHA-256:** `fff3156238ec237cbf0401a03ed94d9ead5daf28f0e309fc6bed4d4c2f04343f`  
**Artifact expiry:** 17 December 2026 18:08:57 UTC  
**Backend regression:** [48610073400](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073400) — SUCCESS, 47/47 suites  
**Status:** CI debug APK verified; manual/device acceptance not yet performed.

This runbook is the execution record for FE-11 release readiness and the remaining FE-UX visual gates. Do not mark a check as passed from a source inspection, JavaScript export or CI compile. Record the actual Android device, OS version and observed outcome.

## 1. Get and install the debug APK

The current APK was built by Android foundation workflow [48610073330](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/48610073330) on app/test checkpoint `f41590802418a0b58022e5dbd5864af104b3faaa`. All 82 workflow steps passed: TypeScript, ESLint, registered learner/domain/UI regressions, Android and web bundle exports, Expo native project generation, local speech-module autolinking, Gradle debug APK assembly and artifact upload. Artifact `speakbuddy-android-debug` (ID `16435259494`, 59,666,348 bytes) expires 17 December 2026 at 18:08:57 UTC; archive SHA-256: `fff3156238ec237cbf0401a03ed94d9ead5daf28f0e309fc6bed4d4c2f04343f`.

The Android workflow is successful and the artifact is available for manual testing. Use this build rather than older APK artifacts. The package remains a CI debug build; successful packaging is not physical-device acceptance.

1. Open [workflow 47668675021](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47668675021).
2. Confirm the workflow conclusion is SUCCESS and the `speakbuddy-android-debug` artifact (ID `15996204278`) is listed.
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
| Settings | Home and all seven sections | Device/platform values are truthful; unavailable capabilities are informational |
| Packs | Pack Manager | Availability is described honestly; no unapproved model download is implied |

Repeat route smoke checks after a cold launch, not only through Fast Refresh.

## FE-UX-33 cross-tab acceptance

Use synthetic/test data only. These checks are required in addition to the general route matrix above.

- [ ] From Me, open the development-only first-launch preview and complete Welcome → Privacy → Onboarding → Diagnostic briefing; verify the preview does not overwrite the existing learner profile, saved onboarding draft, diagnostic state or active local session.
- [ ] Open each Practice destination: Free Talk, Role-play, Grammar, Listening, Pronunciation, Debate and Group Discussion. Verify correct headings, Back/return paths and truthful preview/unavailable labels; no microphone or production AI is implied.
- [ ] Complete the first Language World mission navigation loop: Words → contextual Grammar → Natural phrases → Guided sentence practice → Speaking brief → Retrieval; verify all back/return links and that temporary preview interactions do not create approved progress/mastery.
- [ ] Check Progress, skill detail and Weekly Review with existing, empty and unavailable/error states. Verify preview activity remains separate from approved evidence; skills without valid evidence remain NOT YET MEASURED.
- [ ] From Me, open Profile, Edit profile, Progress, Daily reminders, Word review, Pack Manager, Privacy & Data and Settings. Verify each destination and return route.
- [ ] Open Settings home and all seven sections: Appearance, Learning, Audio & Speech, Accessibility, Privacy & Data, Downloads & Storage, About & Licenses. Confirm unavailable capabilities remain informational and no cloud account/sync control is implied.
- [ ] In Privacy & Data, inspect export preview and share-sheet cancellation using synthetic data. Verify deletion confirmation, rollback/recovery where the approved test fixture allows it, and return/re-onboarding behavior without using real learner data.
- [ ] In Pack Manager, test search, filters, availability details and transfer/removal previews. Verify no network request, file download, installation or actual pack deletion occurs.
- [ ] In Daily reminders, test default-off state, permission allow/deny, time changes, disable/cancellation, app restart and notification tap routing to Learn.
- [ ] Capture device/API, tested commit, route, theme, font scale, TalkBack status and pass/fail for each case. Record defects with redacted logs only.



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
| Debug APK builds and artifact is downloadable | CI VERIFIED — workflow 48610073330, artifact 16435259494 | 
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

**FE-UX-33 device evidence:** Complete the dedicated cross-tab acceptance section above and track the results in AND-24. The automated source and package acceptance is complete; physical route, touch, keyboard, focus and TalkBack behavior remains unverified until observed on a device.

**Release rule:** do not report Android release readiness until required automated CI, native packaging, physical device and accessibility gates have evidence. A successful APK build alone is not release acceptance.


## FE-UX-07 / FE-UX-08 / FE-UX-09 device acceptance notes

The source and native build passed workflow 47543376464 on commit 5630fd8ddbdfc78e91bf92e4a079a199ed7b5d38. Use the APK artifact ID 15943411074 for later device execution. In addition to the route checks above, explicitly verify: the Welcome → Privacy → five-step Onboarding → Diagnostic deferral sequence; return to a requested safe learner deep link after setup; rejection of unsafe/external destinations; hardware Back from each tab root; double-Back exit hint on Learn; active lesson Keep learning / Save and exit / End attempt choices; persistence of attempt position after Save and exit; TalkBack announcement and focus order; 200% text scale; and keyboard/safe-area layout. Record device/API, commit, date and observed results. These checks remain unperformed until executed on a real Android environment.


## 10. FE-UX-10 local daily reminder acceptance (AND-18)

Use the FE-UX-10 APK from workflow [47547477986](https://github.com/buddyforstudydev-art/SpeakBuddy-/actions/runs/47547477986), artifact ID `15945285473`, built from `46a87cb46878cfdf1ef1ee240eaae1e9a775fbb6`. Keep these checks DEFERRED until directly observed on Android:

- [ ] Open Settings → Learning → Daily reminder. Confirm opening the screen does not request notification permission and the default is off.
- [ ] Enable the reminder. On Android 13+, confirm the notification permission prompt appears only after this action; test both allow and deny paths.
- [ ] With permission granted, confirm the notification channel exists and one repeating local reminder is scheduled for the selected local time.
- [ ] Change the reminder time. Confirm the old notification is replaced without a duplicate; repeat with storage failure injection where available and verify rollback.
- [ ] Disable the reminder and confirm the scheduled notification is cancelled and the persisted setting is off.
- [ ] Revoke notification permission from Android Settings; return to SpeakBuddy and confirm the UI does not claim the reminder is active.
- [ ] Verify delivery using clock/timezone control; do not infer delivery correctness from the schedule record alone.
- [ ] Force-stop, relaunch, reboot and test Doze/battery optimization; verify delivery and state restoration.
- [ ] Tap a reminder notification with the app foregrounded, backgrounded and cold-started; confirm it navigates to Learn.
- [ ] Verify TalkBack labels/focus order and large-font layout on the reminder screen.

Record device model, Android/API, timezone, selected reminder time, actual delivery observations and tested commit. Do not record personal profile data or spoken content. CI does not close AND-18.

## 11. FE-UX-18 appearance preference acceptance (AND-23)

- [ ] On first install or with the app preference row absent, confirm System is selected and the app follows the current Android OS theme.
- [ ] With System selected, change Android's system appearance Light → Dark → Light; confirm the app follows each change without another selection tap.
- [ ] Select Light. Change the Android OS setting to Dark and confirm the app remains Light. Repeat for Dark override while the OS is Light.
- [ ] Force-stop and relaunch for each of System, Light and Dark; confirm the same saved option remains selected and the expected theme is applied.
- [ ] Open Settings → Appearance using TalkBack. Verify the group and all option labels, the single checked option, announcement after selection and predictable focus order.
- [ ] Repeat the Appearance screen at 200% font scale and increased display size; verify all three options, descriptions, selected indicators and save/loading/error copy remain visible and usable.
- [ ] Inspect theme contrast and focus/selected appearance on real Android surfaces in both themes. Check for an incorrect-theme flash during cold start.
- [ ] Verify learner-data deletion does not remove the app-level appearance preference; complete this only with synthetic QA data and the approved isolated setup.
- [ ] Record device model/API, system theme, selected preference, startup/restart behavior, TalkBack result, font scale, tested commit and redacted screenshots. Do not record personal learner data.

CI and browser checks do not close AND-23; mark each item TESTED only after observed Android device/emulator evidence.
