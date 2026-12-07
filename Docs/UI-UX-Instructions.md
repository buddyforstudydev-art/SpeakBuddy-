# Speak Buddy — Page-by-Page & Component-Level Specification + Build Prompt Document

Version 1.0 · 26 November 2026 · Scope: Learner mobile app (Android first, iOS next) and Admin web console

## 0. Input Context and Working Assumptions

This document expands the rough Speak Buddy brief into a build-ready specification. Where the brief left a blank, a default was chosen and is marked **\[Assumed\]**. Change an assumption in one place and every page stays consistent, because pages point to the shared rules in Section 1 and the shared components in Section 2.

**Product / App Name:** Speak Buddy

**Product in one paragraph:** A mobile app that teaches a complete beginner to speak English (other languages later) through live voice practice with an AI ‘Buddy’ that runs entirely on the learner’s own phone. The app downloads the AI model packs by itself (like map packs in a game), uses the learner’s native language (L1) as a bridge, and lets the AI decide the next lesson and keep rewriting the learner’s roadmap from performance.

**Target users:** Indians who want to learn English. Personas: school or college student, job seeker and interview candidate, working professional, traveller, public speaker or anchor, debater, IELTS/TOEFL candidate, small-business owner, homemaker.

**Roles and permissions:**

- **Guest** — no account yet. Can finish onboarding, download model packs, take the placement conversation and play the first 5 lessons. Progress lives on the device only and is merged into the account at sign-up.
- **Free Learner** — signed in. Full roadmap, Live Talk, Scenarios, AI debate, AI group discussion, Word Bank, Review. Human rooms limited to 3 sessions per week. **\[Assumed\]**
- **Pro Learner** — everything in Free plus unlimited human rooms, exam-prep packs (IELTS/TOEFL speaking), shareable fluency certificate, cross-device cloud backup and advanced insights. **\[Assumed\]** Because the AI runs on the phone there is no per-minute inference cost, so core speaking practice stays free and only things that cost you money or are premium content are gated. All gates are driven by remote config, so this can change without an app release.
- **Moderator** — reviews reported human-room sessions and users (web console only).
- **Content Editor** — manages word lists, lessons, scenarios and debate topics (web console only).
- **Admin** — everything above plus model packs, remote config, user management and billing views (web console only).

**Core tech stack and UI library \[Assumed\]:**

- App: React Native with Expo (development build, TypeScript), Expo Router, NativeWind (Tailwind classes), Reanimated and Skia for the voice orb and waveforms, Zustand for UI state, TanStack Query for network data.
- On-device AI through native modules: speech recognition (Whisper-class), a small language model (roughly 1B–4B parameters, 4-bit quantised) for Buddy replies and next-lesson suggestions, text-to-speech (Piper-class or system TTS) and phoneme-level pronunciation scoring. The exact models are chosen in the Model Pack Manager (A06) and are swappable.
- Local data: SQLite as the source of truth; encrypted key-value store for tokens.
- Thin cloud, no AI inference: Firebase Auth (phone OTP and Google), Firestore for profile backup, referrals and room metadata, a static file host or CDN for model-pack downloads, FCM for push, and a WebRTC service (for example LiveKit) for human debate and group-discussion audio.
- Admin console: React with Vite or Next.js, Tailwind, shadcn/ui, TanStack Table, Recharts.

**Pillars carried over from the brief:**

1. AI models run on the learner’s phone; nothing is hosted for inference.
2. A complete beginner can start using only their native language as support.
3. The AI chooses the next lesson to fix weak areas and changes the roadmap dynamically.
4. Many activity types: real-time conversation, sentence completion, debate (with people and with AI), group discussion, and more.
5. A Core-3000 word approach per language so a learner can follow roughly 90% of everyday conversation, personalised by purpose and profession.
6. Retention and word-of-mouth as the growth engine (invite loop, shareable results).

**Glossary used throughout:**

- **Buddy** — the AI speaking partner. **Path** — the learner’s personal roadmap. **Unit** — a themed group of lessons. **Lesson** — 5–12 minutes made of Activities. **Activity** — one interaction type inside a lesson. **Session** — any timed practice (lesson, Live Talk, debate, GD, review).
- **L1** — the learner’s native language. **L1 Support Level 0–3** — 0 English only, 1 tap-to-gloss key words, 2 instructions and hints in L1, 3 every Buddy line shown with L1 translation.
- **Pack** — a downloadable model bundle (ASR pack, Buddy language-model pack, Voice pack, Pronunciation pack).
- **Core-3000** — the 3,000 most useful words per language, in three tiers. **Domain Pack** — 300–500 extra words for a profession. **Purpose Pack** — phrase sets for a goal such as interviews or travel.
- **Word states** — New, Seen, Learning, Review, Mastered (plus Leech after 4 failed reviews).
- **Skill axes** — Pronunciation, Fluency, Vocabulary, Grammar, Listening, Confidence.
- **Levels** — A0 (absolute beginner), A1, A2, B1, B2, shown to users as Level 0 to Level 4 with friendly names: Starter, Explorer, Talker, Speaker, Pro.

---

## 1. System-Wide Rules and Shared Behaviour

Everything below applies on every screen unless a page spec explicitly overrides it.

### 1.1 Design Tokens and Layout

Direction: dark-first ‘Midnight Luxe’ — deep ink backgrounds, frosted-glass cards, champagne-gold primary actions and a violet identity colour for Buddy. A light ‘Ivory’ theme mirrors it.

**Colour tokens (dark / light):**

- `bg/base` #0A0C12 / #F7F4EE. `bg/raised` #11141C / #FFFFFF.
- `surface/glass` rgba(255,255,255,0.06) with 24px background blur and 1px border rgba(255,255,255,0.10) / rgba(20,22,28,0.04) with border rgba(20,22,28,0.10). `surface/glass-strong` rgba(255,255,255,0.10) / rgba(20,22,28,0.07).
- `text/primary` #F4F1EA / #14161C. `text/secondary` #B8B4AA / #4A4D57. `text/tertiary` #7F7C74 / #7A7D87. `text/inverse` #0A0C12 / #FFFFFF.
- `accent/gold` #E6C77A / #B8902F (primary buttons, active tab, streak). `accent/gold-pressed` #CFAE5F / #9C7822. `accent/violet` #8B7BFF / #6A58E0 (Buddy, orb, links, AI badges).
- Status: `success` #3DDC97 / #178A5B, `warning` #FFB547 / #B26B00, `error` #FF6B7A / #C93445, `info` #5BB8FF / #1F73B7.
- Skill colours (always paired with an icon and label, never colour alone): Pronunciation #FF8FA3, Fluency #6FD3FF, Vocabulary #E6C77A, Grammar #8B7BFF, Listening #7CE3A6, Confidence #FFB86B.
- Contrast: body text at least 4.5:1, large text and icons at least 3:1 against their surface in both themes.

**Typography:**

- Headings: Plus Jakarta Sans 700/600. Body and UI: Inter 400/500/600. Indic scripts fall back per script to Noto Sans Devanagari, Bengali, Tamil, Telugu, Kannada, Malayalam, Gujarati, Gurmukhi and Oriya. IPA symbols use Noto Sans.
- Scale (sp / line height): Display 34/42, H1 28/36, H2 22/30, H3 18/26, Body-L 17/26, Body 16/24, Body-S 14/20, Caption 12/16, Overline 11/14 uppercase with +0.8 tracking.
- English text the learner must read or say is never smaller than Body-L. Indic-script lines use line height 1.45× because the scripts need more vertical room.
- Text scales with the system font size up to 200%; layouts reflow instead of truncating.

**Spacing, radius, elevation:**

- 4-point grid: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Screen horizontal padding 20 on phones, 32 on tablets. Card inner padding 16. Gap between stacked cards 12. Section gap 24.
- Radius: xs 6, sm 10, md 14, lg 20, xl 28, pill 999. Buttons md, cards lg, bottom sheets xl on top corners, chips pill.
- Elevation is expressed with glass levels, not heavy shadows: card shadow rgba(0,0,0,0.35) 0 8 24; primary-button glow rgba(230,199,122,0.35) 0 0 20 shown only on the single main CTA per screen.

**Motion:** micro 120ms, standard 220ms, emphasis 360ms, celebration 600ms; easing cubic-bezier(0.2, 0, 0, 1); orb and card-press use spring (damping 14, stiffness 120). With ‘Reduce motion’ on (system or in-app): replace motion with fades of at most 120ms, stop orb pulsing (static ring plus state label), disable confetti, parallax and shimmer.

**Breakpoints:**

- Compact (under 600dp): phones in portrait, single column, bottom tab bar.
- Medium (600–839dp): small tablets and foldables, 80dp left rail, two-column grids.
- Expanded (840–1199dp): rail plus master-detail (list left, detail right) on Words, Progress and Settings.
- Large (1200dp and up): admin console and tablet landscape; 264dp sidebar, content max width 1200.
- Session screens (lessons, Live Talk, rooms) are portrait-locked on phones; tablets may rotate.

**Safe areas:** respect status-bar, notch, gesture-bar and keyboard insets. Tab bar height 64 plus bottom inset. Sticky footers add the bottom inset. Sticky CTAs sit above the keyboard when a text field is focused.

**Themes:** default ‘System’; Settings → Appearance offers System, Dark, Light. The choice persists locally and applies instantly without restart.

**Iconography and character:** 24dp icons, 1.75 stroke, rounded caps (Lucide set). Buddy has eight poses used across empty states and sessions: idle, listening, thinking, speaking, celebrating, encouraging (wrong answer), concerned (mic or model problem) and sleeping (offline or pack not loaded).

### 1.2 Global Navigation and Shell

- **Bottom tab bar (compact), 5 tabs:** Learn (`/learn`), Practice (`/practice`), Words (`/words`), Progress (`/progress`), Me (`/me`). Labels always visible. Active tab: filled icon, gold label, glass pill behind the icon. Re-tapping the active tab scrolls to top; a second re-tap pops to the tab root.
- **Tab badges:** Words shows the number of reviews due (capped ‘99+’); Me shows a dot when an action is pending (sign in to back up progress, pack update available, unclaimed reward); Learn shows a dot after the learner’s reminder time if today’s goal is not complete.
- **Tablet:** the tab bar becomes an 80dp left rail with the same five destinations plus a ‘Settings’ item at the bottom.
- **Tab bar hidden** on: onboarding, setup, placement, Lesson Player, Live Talk, debate and GD rooms, Review session, paywall. On long lists it hides when scrolling down and returns when scrolling up (opt-in per page).
- **Screen header:** tab roots use a large title that collapses to a small title on scroll. Pushed screens show back button (chevron-left, 48dp target), centred title, up to two trailing icon buttons. The Learn header is special: greeting, streak flame with count, XP counter and the daily-goal ring.
- **Android back button:** pops one screen; on a tab root other than Learn it goes to Learn; on Learn it shows the toast ‘Press back again to exit’ and exits on a second press within 2 seconds. On session screens it opens the ‘Pause session?’ sheet instead of leaving.
- **Deep links:** `speakbuddy://lesson/{id}`, `speakbuddy://practice/{type}`, `speakbuddy://word/{id}`, `speakbuddy://room/{code}`, and invite links `https://speakbuddy.app/i/{code}` (**\[Assumed\]** placeholder domain). A deep link to a screen that needs a pack that is not installed first routes through Setup (P06), then continues to the target.
- **Admin console shell:** left sidebar (Dashboard, Words, Content, Model Packs, Users and Support, Moderation, Analytics), top bar with breadcrumbs, command palette (Ctrl/Cmd + K) that searches pages, users, words and lessons, environment badge (Staging / Production) and avatar menu. Active route has a gold left bar and bold label.

### 1.3 Universal States

**Loading:**

- Lists, cards and charts use skeletons that match the final layout. Skeletons appear only after 150ms (to avoid flashes) and stay at least 300ms (to avoid flicker). Shimmer cycle 1.2s; static when Reduce motion is on.
- Spinners are only for button-level actions and waits under 400ms of unknown length. Model-pack work always uses a determinate progress bar with bytes and percentage.
- Optimistic UI: local writes (mark a word known, favourite, reaction, setting change) update immediately and roll back with an error toast if they fail. Confirmed UI (wait for the result): payments, account deletion, referral claim, joining a human room, submitting a report.

**Empty states** come in two kinds and always use the same structure: Buddy pose, title, one-line explanation, one primary button, optional secondary link.

- *No data yet* — e.g. Words ‘Your word bank is empty’ / ‘Finish your first lesson and your first words will appear here.’ / button ‘Start a lesson’.
- *No results from search or filters* — ‘No results for “{query}”’ / ‘Try a shorter word or clear your filters.’ / buttons ‘Clear search’ and ‘Clear filters’. The filter strip stays visible so the learner can undo.

**Error states:**

- *Network:* persistent banner under the header ‘You’re offline — lessons and AI practice still work’ (appears after 2s without connection). Features that need internet show a lock chip ‘Needs internet’ and are disabled with the reason visible beneath them. Retries use backoff 2s, 4s, 8s, 16s then every 60s, plus a manual ‘Try again’ button.
- *404:* Buddy concerned, ‘This page wandered off’, button ‘Go to Learn’.
- *403:* Pro-only content opens the paywall sheet (P10); role-only content shows ‘You don’t have access to this page’ with ‘Go back’.
- *500 / unknown:* ‘We hit a snag’, button ‘Try again’, link ‘Report a problem’ (attaches a log with no audio or personal text).
- *Validation:* red text with icon directly under the field, first invalid field receives focus and is announced to screen readers, the submit button stays enabled but explains the problem rather than silently failing.
- *Voice and model errors* are in section 1.6.

### 1.4 Micro-Copy and Feedback

- **Voice of the app:** warm, short, encouraging, plain English at about 8th-grade reading level. No jargon (‘latency’, ‘inference’, ‘quantised’ never appear in the learner app; use ‘Buddy is thinking’, ‘AI pack’). Never shame an error: ‘Almost! Try this…’ not ‘Wrong’.
- **Show in {L1}:** any instruction, hint or error string can be shown in the learner’s native language through a small ‘अ/A’ toggle in the header (Level 1–3 support). Strings are keyed so translations can be edited from the console.
- **Toasts:** bottom, above the tab bar. Auto-dismiss 3s (4s with an action, 6s for errors). Only one visible; up to 3 queued. Swipe to dismiss. Each has an icon and text; success and info are announced politely, errors assertively.
- **Confirmation modals are required for:** deleting a model pack, resetting the Path, resetting progress, signing out, cancelling a subscription, leaving a human room, deleting data, deleting the account (user must type DELETE). Everything reversible uses a 5-second ‘Undo’ snackbar instead: hide a word, remove a favourite, skip a lesson, dismiss a reminder, remove a saved topic.
- **Button labels are verb plus object:** ‘Start lesson’, ‘Download AI pack’, ‘Save changes’, ‘Join debate’, ‘Send feedback’. Never ‘OK’, ‘Submit’, ‘Yes’. One primary (gold) button per screen; secondary is glass with border; destructive is error colour.
- **Disabled states always explain themselves:** helper text under the control or on long-press, e.g. ‘Connect to Wi-Fi to download (Wi-Fi only is on)’, ‘Needs 1.8 GB free space’, ‘Pro feature’, ‘Complete Unit 2 to unlock’.
- **Haptics:** light tap on selection, success pulse on correct answer, soft double-tap on mistake, heavy on streak milestone. Setting ‘Haptic feedback’ turns all off.
- **Sound effects:** short chimes for correct, level-up and streak; never overlap Buddy’s voice; off when Buddy is speaking or mic is open; setting ‘Sound effects’.

### 1.5 Accessibility and Input

- **Touch targets:** at least 48×48dp with 8dp spacing. Icon-only buttons have an accessibility label and a long-press tooltip.
- **Screen readers:** every control has a label, role and state; progress bars announce percentage; the voice orb announces its state (‘Listening’, ‘Buddy is thinking’, ‘Buddy is speaking’) and each new transcript line is announced politely. Lesson cards read as ‘Lesson 3 of 8, Ordering food, 6 minutes, locked’.
- **Captions everywhere:** every audio prompt has on-screen text; every learner utterance is transcribed on screen. Deaf and hard-of-hearing learners can use text-reply mode in Live Talk (type instead of speak) with pronunciation scoring disabled and clearly labelled.
- **Focus management:** opening a sheet moves focus to its title; closing returns focus to the trigger; errors move focus to the first invalid field; admin web has a visible 2px gold focus ring and full Tab / Shift+Tab / Enter / Space / Esc support; Esc closes modals and drawers; arrow keys move through tabs, menus and tables.
- **Admin keyboard shortcuts:** Ctrl/Cmd+K command palette, `g` then `d` Dashboard, `g` then `w` Words, `g` then `c` Content, `g` then `m` Model Packs, `g` then `u` Users, `/` focus search, `n` new item on list pages, Esc close.
- **Input handling:** search fields debounce 250ms with a 2-character minimum (admin tables 300ms); autosave on settings toggles is immediate; text fields trim spaces and keep keyboard type correct (phone, email, number); submit buttons ignore a second tap for 600ms; the mic button ignores taps for 300ms after a state change to prevent double-toggling; scroll and slider events are throttled to 16ms.
- **Motion and flashing:** nothing flashes more than 3 times per second; confetti and streak animations respect Reduce motion.
- **Colour independence:** correct and incorrect are shown with icon, label and colour; skill axes have distinct icons.

### 1.6 Speak Buddy–Specific Global Behaviour

**A. Voice pipeline and turn-taking**

- States: Idle → Listening → Processing → Speaking → Listening. The Voice Orb (C-08) and Buddy avatar mirror the state on every session screen.
- Mic mode: default ‘tap to start, auto-stop’; alternative ‘hold to talk’ (Settings → Audio and Speech). Tapping the orb while listening stops the turn manually.
- End-of-speech silence threshold by level: A0–A1 1,200ms, A2–B1 900ms, B2 700ms, adapted by ±300ms from the learner’s own average pause over their last 10 turns. Longest single turn 30s: at 25s a ring countdown appears; at 30s the mic stops and Buddy says ‘Take your time — tap the mic to continue’.
- No speech detected for 8s: Buddy says ‘I’m listening — try saying it slowly’. At 20s two buttons appear: ‘Skip this one’ and ‘Type instead’.
- Barge-in (learner speaks while Buddy is talking): Buddy stops within 200ms. Default off for A0–A1 (Buddy finishes the sentence), on for A2 and above. Setting: ‘Let me interrupt Buddy’.
- Thinking delay: if Buddy’s reply is not ready after 800ms show ‘Buddy is thinking…’ with orb shimmer; after 6s show ‘Still thinking… tap to retry’; hard timeout 15s plays a pre-recorded fallback (‘Let me say that again’) and retries once. Targets (to be validated on devices): first Buddy audio within 1.5s on Tier A phones and 2.5s on Tier B.
- Live transcript: partial words in secondary colour, final words in primary; words with low recognition confidence get a dotted underline; in non-assessed activities the learner can tap a word to correct what was heard.
- Buddy audio: default speed 0.85× for A0–A1 and 1.0× above; tap any Buddy line to replay it; long-press replays at 0.6×; tap a word for its L1 gloss.
- Audio focus: other media pauses or ducks; an incoming call, alarm or unplugging headphones pauses the session and opens ‘Session paused’ with ‘Resume’; headset and Bluetooth routing follows the system; a speaker/earpiece switch lives in each session’s overflow menu.
- Backgrounding: leaving the app for more than 60s pauses and saves the session; coming back within 30 minutes offers ‘Resume’; later it offers ‘Start over’ or ‘Save and exit’.

**B. L1 Support Levels:** Level 0 English only; Level 1 tap-to-gloss on key words; Level 2 instructions, hints and feedback in L1 and Buddy explains in L1 when stuck; Level 3 every Buddy line shown with its L1 translation. Defaults: A0 → 3, A1 → 2, A2 → 1, B1 and above → 0. Auto fade-out: after 3 consecutive lessons with at least 85% comprehension and no L1 taps, lower the level by one and tell the learner (‘You’re doing great — I’ll use less {L1} now’) with an Undo. The learner can override anytime in Settings → Learning.

**C. Correction policy:** corrections never interrupt mid-sentence. A0–A1: at most 1 correction per turn, given after the turn: Buddy says ‘Say it like this…’, speaks the corrected sentence, and the learner repeats it. A2 and above: up to 3 corrections per turn appear as inline chips in the transcript and only the top-ranked one is spoken. Types, in priority order: meaning-blocking grammar, pronunciation of a target sound or target word, word choice, fluency (long pauses, fillers). ‘Corrections: Off’ is allowed only in Free Talk and always shows ‘Not scored’ on the session report.

**D. Adaptive Path engine rules:**

- Inputs: skill vector (six axes), word mastery states, accuracy on the last 5 attempts per skill, days since each skill was practised, the learner’s purpose and domain, fatigue signals (accuracy dropping 20% within a session, skips, early exits).
- Outputs: insert a remedial lesson, mark lessons as ‘Test out’ (3-question check that can skip them), reorder lessons inside the current level band, and set today’s plan (3–5 items).
- Guardrails: the learner never moves more than one level band per week; no more than 2 planned lessons are removed at once; every change is explained in ‘Why my Path changed’ (P15) and flagged on the Path with a gold ‘Updated’ chip for 48 hours; the learner can undo any change within 24 hours; the language model may suggest but the final decision is validated by rules so a bad model output can never break the Path.

**E. Core-3000 and word handling:**

- Tier 1 = words 1–500 (A0–A1), Tier 2 = 501–1,500 (A2), Tier 3 = 1,501–3,000 (B1). Every word record holds: headword, part of speech, IPA, audio, L1 meaning per supported language, example sentences by difficulty, frequency rank, domain tags.
- Personalisation: the learner’s word queue is Core-3000 re-ranked by purpose and domain (for example a nurse sees ‘patient’, ‘dose’ and ‘appointment’ earlier) plus one Domain Pack and optional Purpose Packs.
- States: New → Seen (heard or read once) → Learning (practised, not yet recalled) → Review (scheduled) → Mastered (spoken correctly in 3 different contexts across at least 2 separate days) → Leech (4 failed reviews; gets a special memory-aid lesson). Review intervals: 1, 3, 7, 14, 30, 60 days; a failed review resets to 1 day.
- Coverage meter: ‘You know 412 of 3,000 words — enough to follow about 38% of everyday talk’ is computed from frequency-weighted coverage and shown on Progress; the 90% figure is the Tier 3 goal.

**F. Model packs and device tiers:**

- Packs: ASR (listening), Buddy (language model), Voice (speech output), Pronounce (sound scoring). Each ships in Mini, Lite and Standard builds. **\[Assumed thresholds to tune on real devices\]**: Tier A phones (8 GB RAM or more) get Standard, Tier B (6 GB) Lite, Tier C (4 GB) Mini; below 4 GB or an unsupported CPU shows Device Not Supported (P41).
- Download rules: starts automatically after the permissions step; Wi-Fi only is on by default; resumable (range requests) after app kill or network loss; background download through the OS; every file is checksum-verified; free space required is pack size plus 20%; a new pack version downloads beside the old one and replaces it only after it verifies; packs are never deleted without confirmation.
- Runtime: packs load when a session starts (‘Waking Buddy up…’, 4s target), unload after 2 minutes idle or on a memory warning. Out-of-memory falls back to a lighter build for that session with the toast ‘Using Lite voice to keep things smooth’.
- Thermal and battery: if the device reports serious heat, or battery is under 15% and not charging, show ‘Your phone is warm — switching to Lite voice’ and use the lighter build and shorter Buddy replies until it recovers.
- Missing pack → sheet ‘Buddy needs his AI pack’ with ‘Download AI pack’. Damaged pack (checksum failure) → ‘This pack is damaged’ with ‘Download again’. Not enough space → ‘Needs {X} GB free’ with ‘Manage storage’.

**G. Offline-first and sync:** SQLite on the device is the source of truth; lessons, Live Talk, debate and GD with AI, Words and Review all work with no internet. Progress events are appended to a local queue and uploaded when online (profile: last-write-wins by server timestamp; progress: append-only merge by event id). Sync indicator in Me: ‘Backed up just now’ or ‘Waiting for internet (12 changes)’.

**H. Permissions and privacy:** microphone is required (primer P05 explains why before the OS prompt); notifications are optional; no contacts, camera, location or storage permissions (invites use the system share sheet). Audio stays on the device by default. ‘Save my recordings’ is off by default; transcripts are kept locally. Human rooms send live audio to the other participants through WebRTC and need a one-time consent sheet before the first join. Anonymous usage analytics are opt-in with a clear toggle in onboarding and in Settings → Privacy.

**I. Gating and remote config:** free versus Pro limits, level thresholds, silence thresholds, notification limits, pack manifests and feature flags are remote config values with safe local defaults, so an offline first launch still works.

**J. Retention mechanics baseline \[Assumed, all tunable\]:**

- Daily goal choices 5, 10, 15 or 20 minutes (default 10). A day counts for the streak when the goal is met. Two free streak freezes per month are applied automatically (a missed day uses one and shows ‘Streak saved by a freeze’).
- XP: lesson complete 20, perfect lesson +10, Live Talk 1 per minute (max 20 a day), review session 10, debate or GD 30. XP drives the weekly leaderboard among friends only (no strangers) in Rewards (P30).
- Reminders: one daily reminder at the learner’s chosen time plus one ‘streak at risk’ reminder 3 hours before midnight; quiet hours 10 PM–7 AM; at most 7 pushes a week unless the learner opts into more.
- Word-of-mouth loops: shareable ‘My fluency card’ after each level-up and each 7-day streak (C-40), and an invite code that gives both people a Pro week when the friend completes 3 lessons.

**K. Analytics event naming:** snake\_case, past tense for outcomes: `screen_viewed`, `pack_download_started`, `pack_download_completed`, `activity_started`, `activity_completed`, `mic_turn_finished`, `correction_shown`, `path_changed`, `word_state_changed`, `paywall_viewed`, `invite_shared`. Every event carries level, L1 Support Level, pack tier and a session id, and never carries audio or free text.

---

## 2. Shared and Reusable Component Registry

**Base State Model (BSM)** — used by every interactive component unless a component lists an exception:

- `default` normal. `hover` pointer devices only: +4% white overlay. `active/pressed` scale 0.97 and +8% overlay with light haptic. `focus` 2px gold ring with 2px offset. `disabled` 40% opacity, no haptic, reason text available. `loading` label replaced by spinner, width locked, taps ignored. `selected` gold border plus check icon or gold fill. `error` error-colour border, icon and message beneath.

In the entries below, ‘States’ lists only what is added to or removed from the BSM.

**C-01 Button**

- Purpose: all actions. Variants: primary (gold fill, inverse text, glow), secondary (glass with border), ghost (text only), destructive (error fill or outline). Sizes: L 56dp (full-width bottom CTAs), M 48dp, S 36dp (only inside cards and admin tables).
- Slots: leading icon, label (verb + object), trailing icon, trailing badge (for example the ‘Pro’ badge).
- States: BSM complete. In `loading` the label becomes ‘Please wait’ for screen readers.
- Reuse: every page. Admin web uses M and S only with pointer hover.

**C-02 IconButton**

- Purpose: icon-only actions (back, close, overflow, replay, favourite). Sizes 40 visible with a 48dp hit area, 32 on admin tables. Variants: plain, glass-circle, filled.
- Props: icon, accessibility label (required), toggled (for favourite, mute), badge dot.
- States: BSM; `selected` for toggles shows filled icon.

**C-03 GlassCard**

- Purpose: container for most content. Variants: static, pressable, outlined (selected), highlight (gold left border for ‘Today’s focus’), locked (dimmed with lock chip).
- Slots: header (title and trailing action), body, footer. Padding 16, radius lg.
- States: pressable cards follow BSM; locked cards ignore taps and show the unlock reason.

**C-04 ScreenHeader**

- Variants: large-title (tab roots, collapses on scroll), standard (pushed screens), session (progress bar, pause button, overflow), learn-home (greeting, streak, XP, goal ring), modal (close button on the right, drag handle for sheets).
- Slots: leading back or close, title, subtitle, up to 2 trailing IconButtons, optional L1 toggle (‘अ/A’), optional connectivity pill.
- Behaviour: title truncates to 1 line with ellipsis in standard mode; the L1 toggle appears only when L1 Support Level is 1 or higher.

**C-05 TabBar and NavRail**

- Items: Learn, Practice, Words, Progress, Me, each with icon, label and optional badge (number or dot).
- States: item `selected` (filled icon, gold label, glass pill); `disabled` is never used. Hides on scroll when the page opts in.
- Reuse: all tab roots; the rail form appears at Medium width and above and adds a Settings item.

**C-06 BottomSheet**

- Purpose: secondary flows (filters, word detail, why-my-path-changed, pause session, share). Variants: auto-height, half (50%), full (92%). Drag handle, close icon, scrim 60% black.
- Behaviour: swipe down or tap scrim or press Back closes; sheets with unsaved input ask before closing; opens with 220ms slide; focus moves to the title; on tablets and web it becomes a centred modal 480dp wide.

**C-07 ConfirmDialog**

- Props: title, body, confirm label (verb + object), cancel label, destructive flag, optional ‘type to confirm’ input.
- States: confirm is `disabled` until the typed phrase matches; `loading` after confirm for async actions. Esc and Back cancel.

**C-08 VoiceOrb**

- Purpose: the main mic control and Buddy’s visual voice. Size L 160dp (Live Talk), M 96 (activities), S 56 (docked in rooms).
- Visual states: `idle` (soft violet glow, label ‘Tap to speak’), `listening` (gold ring pulsing with live input level), `processing` (violet shimmer, label ‘Buddy is thinking…’), `speaking` (violet waves driven by Buddy’s audio), `paused`, `muted` (slashed mic), `error` (red ring, label explains), `unavailable` (grey, pack or permission missing).
- Interactions: tap toggles listening; long-press (when hold-to-talk is on) records while held; double-tap while Buddy speaks interrupts if barge-in is allowed.
- Accessibility: announces each state; ‘Reduce motion’ gives a static ring with a text label.

**C-09 WaveformBar**

- Purpose: live input level and playback scrubber. Props: mode (live, playback), colour by speaker (learner gold, Buddy violet, others neutral), height 40.
- States: `idle` flat line; `active` animated bars at 30fps; `disabled` greyed. Playback mode supports tap-to-seek and shows a 0.6× / 1× / 1.25× speed chip.

**C-10 TranscriptBubble**

- Purpose: one line of conversation. Variants: Buddy (violet-tinted, left), learner (gold-tinted, right), other participant (neutral, left with name), system note (centred caption).
- Sub-elements: text with per-word confidence underline, replay button, L1 translation line (Support Level 3 or tapped), correction chips (C-11), timestamp on long-press, overflow (copy, report, save phrase to Word Bank).
- States: `streaming` (partial text, blinking caret), `final`, `corrected` (chip count badge), `error` (could not hear — ‘Tap to retry’).

**C-11 CorrectionChip and CorrectionDetail**

- Chip: small pill under or inside a transcript line showing the problem type icon (pronunciation, grammar, word, fluency) and the short fix, for example ‘went, not goed’. Tapping opens the Detail sheet.
- Detail sheet (C-06 auto-height): what you said (problem part highlighted), better version, one-line reason (in L1 at Support Level 2+), ‘Hear it’ button, ‘Say it again’ button (opens a mini repeat loop with C-12), ‘Save to Word Bank’ and ‘Not helpful’ (feedback).
- States: `unseen` (gold dot), `seen`, `practised` (green check), `dismissed`.

**C-12 PronunciationFeedback**

- Purpose: show how well a word or sentence was said. Parts: score ring 0–100 with label (Try again under 50, Good 50–79, Great 80–100), phoneme strip (each sound as a tile: green correct, amber close, red off), target-versus-yours IPA line, mouth-position tip text, ‘Hear mine’ and ‘Hear target’ buttons.
- Variants: word (full detail), sentence (per-word coloured text with tap-to-expand), compact (ring only, inside activities).
- States: `scoring` (shimmer for up to 1.5s), `scored`, `unavailable` (Pronounce pack missing → ‘Practice without scoring’), `low-confidence` (audio too noisy → ‘Try again in a quieter place’).

**C-13 BuddyAvatar and CoachTip**

- Avatar: 8 poses (see 1.1), sizes 32, 56, 120, 200. CoachTip: avatar plus speech-bubble card with a one-sentence tip and optional ‘Got it’ link.
- Behaviour: tips show at most one per screen visit, never during an active mic turn, and are dismissible with ‘Don’t show tips like this’ (stored per tip type).

**C-14 GlossText and L1Toggle**

- GlossText renders English text where key words are tappable (dotted underline at Support Level 1+). Tap shows a small popover: L1 meaning, IPA, ‘Hear it’, ‘Add to Word Bank’. Popover closes on outside tap, scroll or Esc.
- L1Toggle (‘अ/A’) switches L1 translation lines on or off for the current screen without changing the saved Support Level; long-press opens the Support Level picker (0–3).

**C-15 WordChip and WordCard**

- WordChip: compact pill with the word, a state dot (New grey, Seen blue, Learning amber, Review violet, Mastered green) and optional speaker icon. Used in lists and lesson previews.
- WordCard (flashcard): front shows the word large, IPA and a ‘Hear it’ button; back shows L1 meaning, part of speech, 2 example sentences (easy and harder), and the ‘Say it’ mic button. Flip by tap or swipe-up; swipe left ‘Still learning’, swipe right ‘I know it’ (buttons offered as alternatives for accessibility).
- States: `flipped`, `recording`, `scored`, `suspended` (hidden from queue), `leech` (shows a memory-aid line).

**C-16 PathNode and UnitHeader**

- PathNode: circular node on the Path. Types: lesson, test-out, checkpoint (chest), live-talk milestone, review. Visual states: `locked` (lock, grey), `available` (gold pulsing ring), `in-progress` (partial ring), `completed` (check with 1–3 stars), `updated` (gold ‘Updated’ chip), `recommended` (violet ‘For you’ chip).
- UnitHeader: unit number, title, level chip, progress (‘3 of 8 lessons’), and a ‘Guide’ link to the unit preview. Sticky while its lessons scroll under it.

**C-17 LessonCard**

- Used in unit preview, search and Today’s plan. Shows title, 1-line goal, duration (‘6 min’), activity icons, new-word count, status badge (Locked, New, Continue, Done with stars) and a primary action.
- Variants: full (list), compact (carousel, 160dp wide), today (highlight with gold left border and a ‘Why this?’ link opening P15).

**C-18 ActivityShell (session chrome)**

- Slots: top bar (close/pause, segmented progress bar by activity, overflow menu), content area, Buddy zone (avatar or orb), bottom action zone (primary action plus ‘Hint’ and ‘Skip’).
- Behaviour: close or Back opens ‘Pause session?’ (Resume, Save and exit, Quit without saving — confirm); the segmented bar fills as each activity completes; ‘Hint’ costs nothing but is recorded and lowers the activity score slightly; ‘Skip’ marks the item as unanswered and the engine treats it as a weak signal.
- States: `intro`, `active`, `checking` (scoring), `correct`, `incorrect`, `completed`, `paused`.

**C-19 ProgressBar and ProgressRing**

- Props: value 0–1 (or indeterminate), size, colour token, label position, animated flag. Rings can hold a centre label (‘7 / 10 min’).
- States: `indeterminate`, `determinate`, `complete` (gold flash 360ms), `error` (red with retry). Announces ‘{n} percent’ every 10%.

**C-20 ProgressBadges (StreakFlame, XPCounter, DailyGoalRing)**

- StreakFlame: flame icon plus day count; states `active today` (lit), `at risk` (flickering, after 6 PM with goal unmet), `frozen` (ice tint), `lost` (grey with ‘Start a new streak’).
- XPCounter: star icon plus total, animates +N on gain. DailyGoalRing: ring with minutes done over goal; tapping opens the Rewards page (P30).

**C-21 FilterBar and FilterChip**

- FilterBar: horizontally scrollable row of FilterChips plus a leading ‘Filters’ button with an active-count badge (opens a C-06 sheet with the full filter set) and a trailing ‘Clear all’ link visible only when a filter is active.
- FilterChip variants: single-select, multi-select (with chevron), toggle, removable (shows ‘×’ for active filters). States: BSM with `selected` gold fill.
- Logic default: different filter groups combine with AND; values inside one multi-select group combine with OR; each page lists its own groups.

**C-22 SearchBar**

- Props: placeholder, min characters 2, debounce 250ms, recent searches (last 5, stored locally, clearable), scope chip.
- Sub-elements: leading search icon, input, clear (×) button shown when text exists, voice-search mic (optional), cancel link on mobile focus.
- States: `focused` (expands, shows recents), `typing`, `loading` (small spinner), `no-results`, `error`.

**C-23 SegmentedControl and Tabs**

- 2–4 segments for switching views (list/grid, Mine/Friends). Tabs scroll horizontally if more than 4. Selected segment has a gold underline (tabs) or glass pill (segmented). Keyboard: arrow keys switch, Enter selects.

**C-24 SettingsRow**

- Variants: navigation (chevron), toggle (switch), select (shows current value), slider (with min/max labels and live value), info (read-only), destructive (red label).
- Sub-elements: leading icon, title, helper text (one line), trailing control, optional ‘Pro’ badge.
- States: BSM; toggles apply immediately with optimistic UI; `disabled` rows show their reason in the helper text.

**C-25 TextField, PhoneInput and OTPInput**

- TextField: label above, placeholder, helper, error text, character counter (when max length is set, shows ‘{n}/{max}’), clear button, show/hide for secrets. PhoneInput: fixed ‘+91’ prefix selector (other country codes available), 10-digit mask, paste support. OTPInput: 6 boxes, auto-advance, paste fills all, SMS autofill, resend timer (‘Resend in 0:30’), error shake.
- States: BSM plus `filled`, `success` (green check on valid), `readonly`.

**C-26 OptionCard**

- Large selectable card for onboarding questions and multiple-choice activities. Props: icon or image, title, description, mode (single or multi), disabled reason.
- States: BSM; single mode shows a radio dot, multi mode shows a checkbox; selected cards get a gold border and glow; `correct` and `incorrect` (for quizzes) add green or red border with icon and label.

**C-27 ModelPackCard and DownloadProgress**

- Shows pack name (‘Listening’, ‘Buddy’s brain’, ‘Voice’, ‘Pronunciation’), build (Mini, Lite, Standard), size, status, version and an action.
- Status states: `not-downloaded`, `queued`, `downloading` (determinate bar, speed, time left), `paused`, `verifying`, `ready`, `update-available`, `failed` (reason and ‘Try again’), `damaged`.
- Actions by state: Download AI pack, Pause, Resume, Cancel, Update, Delete (confirm), Try again.

**C-28 TopicCard and ScenarioCard**

- TopicCard (debate or GD topic): topic text, category chip, difficulty (3 dots), time (‘10 min’), participants (‘You + 2 AI’), ‘Save’ bookmark. ScenarioCard (Live Talk role-play): title, scene illustration, Buddy’s role (‘Interviewer’), your role, level chip, ‘Pro’ badge if gated.
- States: BSM plus `saved`, `locked`, `completed` (check and best score), `new` (gold dot).

**C-29 ParticipantTile**

- Used in human and AI rooms. Shows avatar or Buddy-character face, name, role (Speaker, Listener, Moderator), mic state, speaking indicator (gold ring while speaking), connection quality, and an overflow (mute for me, report, block).
- States: `speaking`, `muted`, `listening`, `reconnecting`, `left`, `raised-hand`.

**C-30 TimerPill**

- Count-up or count-down pill (‘02:15’). Variants: neutral, warning (last 30s, amber), critical (last 10s, red with haptic tick). Announces every 30s and at 10s.

**C-31 InsightWidgets**

- StatTile: label, big number, delta chip (up/down vs last week), optional sparkline. SkillRadar: six-axis chart with this week versus last week. HeatmapCalendar: 12-week grid of practice minutes. TrendChart: line chart with 7/30/90-day range switch. WeakAreaBar: list of the three weakest sounds or topics with a ‘Practise’ button each.
- Every chart has a text alternative table (‘View as list’) and respects both themes. States: `loading` (skeleton), `empty` (‘Practise a few times to see this’), `error`.

**C-32 EmptyState, ErrorState and OfflineBanner**

- EmptyState and ErrorState: Buddy pose, title, explanation, primary and optional secondary action (see 1.3). OfflineBanner: 36dp strip, amber dot, text, ‘Details’ link opening a sheet that lists which features need internet.

**C-33 Toast**

- Props: type (success, info, warning, error), text (max 2 lines), action label (optional, for example ‘Undo’), duration. Position above tab bar; swipe to dismiss; one visible at a time with a queue of 3.

**C-34 Skeleton**

- Shapes: line, circle, card, list-row, chart-block. Shimmer 1.2s, static in Reduce motion. Appears after 150ms and persists at least 300ms.

**C-35 PermissionPrimer**

- Full-screen or sheet explaining a permission before the OS prompt. Parts: Buddy illustration, title (‘Buddy needs to hear you’), 3 reasons, privacy line (‘Your voice stays on your phone’), primary ‘Allow microphone’, secondary ‘Not now’.
- If the OS permission is permanently denied: primary becomes ‘Open Settings’ and a numbered 3-step guide is shown. After returning from Settings the app re-checks the permission automatically.

**C-36 PlanCard**

- Paywall plan option: name, price per month and per year, savings badge, trial text, feature bullets, radio selection. States: `selected`, `current` (‘Your plan’), `best-value` (gold ribbon), `unavailable` (store not reachable).

**C-37 Badge and Tag**

- Variants: Pro (gold), New (violet), Level (neutral, ‘Level 2 · Talker’), Live (red dot), Beta, Needs internet. Not interactive; included in the accessible name of their parent.

**C-38 AdminDataTable**

- Props: columns (sortable, resizable, hideable), row selection, bulk actions bar, pagination (25, 50, 100 per page; server-side cursor), column filters, saved views, density toggle (comfortable, compact), export CSV.
- States: `loading` (skeleton rows), `empty`, `error` (retry), `row-hover`, `row-selected`, `row-focused` (keyboard), `inline-editing`. Keyboard: arrows move cells, Enter edits, Esc cancels.

**C-39 AdminFormDrawer**

- Right-hand drawer 480dp (720dp for large editors). Sections, field-level validation, dirty-state indicator, ‘Save draft’, ‘Publish’, ‘Discard changes’ (confirm), version history link, autosave every 30s for drafts.

**C-40 ShareCard**

- Image generated on-device for sharing: Buddy, headline (‘I spoke for 12 minutes today!’), key stat, level chip, QR/invite code, app name. Variants: streak, level-up, word milestone (‘500 words’), fluency certificate (Pro). Buttons: ‘Share to WhatsApp’, ‘Share to Instagram Story’, ‘More apps’, ‘Save image’. Contains no personal data other than first name and chosen avatar.

---

## 3. Page-by-Page Exhaustive Breakdown

How to read each page: **Metadata** (route, entry points, who can see it, goal) → **Layout and zones** → **Every UI element** → **Controls, search, filters, sort, pagination** → **State transitions and edge cases** → **Component reuse map** → **AI build prompt**. Components are cited by ID from Section 2. Global rules in Section 1 apply unless overridden.

**Page index**

- **Group A — Entry and onboarding:** P01 Splash and Boot Gate · P02 Welcome · P03 Language Setup · P04 Personalisation Questions · P05 Permission Primer · P06 AI Pack Setup · P07 Placement Conversation · P08 Plan Reveal · P09 Sign In and Sign Up · P10 Paywall
- **Group B — Learn:** P11 Learn Home (Path) · P12 Unit and Lesson Preview · P13 Lesson Player (activities 13a–13g) · P14 Lesson Results · P15 Why My Path Changed
- **Group C — Practice:** P16 Practice Hub · P17 Scenario Picker · P18 Live Talk · P19 Debate Lobby · P20 AI Debate Room · P21 Human Debate Room · P22 Group Discussion Lobby · P23 Group Discussion Room · P24 Session Report
- **Group D — Words:** P25 Word Bank · P26 Word Detail · P27 Review Session
- **Group E — Progress and Me:** P28 Progress and Insights · P29 Rewards and Streak · P30 Invite Friends · P31 Profile · P32 Settings Home · P33 AI Models and Storage · P34 Notifications · P35 Audio and Speech · P36 Learning Preferences · P37 Privacy and Data · P38 Subscription · P39 Help and Feedback · P40 Device Not Supported
- **Group F — Admin web console:** A01 Admin Sign In · A02 Dashboard · A03 Word Lists · A04 Lessons and Activities · A05 Scenarios and Topics · A06 Model Pack Manager · A07 Users and Support · A08 Moderation Queue · A09 Analytics

Note: in Section 1.6 and the components above, P30 is referenced as Rewards and P41 as Device Not Supported; the final numbering in this index is authoritative (Rewards = P29, Device Not Supported = P40).

---

## Group A — Entry and Onboarding

### P01 — Splash and Boot Gate

**1. Metadata:** route `/` (no visible route after boot). Entry points: cold start, deep link, notification tap. Roles: everyone. Goal: restore state, run safety checks and route the person correctly within about 1.5 seconds of perceived time.

**2. Layout and zones:** one full-screen zone on `bg/base` with a soft radial violet glow behind the centre. Top: nothing (no header). Centre: logo and Buddy. Bottom: version caption. No tab bar. Same layout on all breakpoints; on tablets the centre block stays 320dp wide.

**3. Every UI element and micro-detail:**

- Logo mark with wordmark ‘Speak Buddy’: fades and scales in over 360ms.
- Buddy avatar (idle, 120dp) blinks once after 800ms.
- Tagline ‘Speak English with confidence’ appears at 600ms; shown in the saved L1 if one exists.
- Hairline progress bar and text ‘Getting things ready…’ appear only if boot takes more than 2s.
- Button ‘Try again’ appears if boot takes more than 6s, under the text ‘Still waiting?’.
- Caption ‘v{version} ({build})’ at the bottom in tertiary text.
- Boot checks run in this order: (1) theme and locale; (2) open and migrate SQLite; (3) read cached remote config and refresh it in the background; (4) minimum app version; (5) device tier; (6) auth or guest state; (7) onboarding-complete flag; (8) pack status; (9) route.
- Routing: unsupported device → P41; app below minimum version → Force Update screen; not onboarded → P02; onboarded but a required pack is missing → P06; otherwise → P11 or the deep-link target.

**4. Controls, search, filters, sorting, pagination:** none on this page.

**5. State transitions and edge cases:**

- Database migration fails: sheet ‘We need to fix your saved data’ with ‘Retry’, ‘Restore from backup’ (only if signed in) and ‘Reset app’ (confirm dialog).
- Force update: full-screen ‘Update Speak Buddy’ with ‘Open Play Store’; cannot be dismissed.
- First launch with no internet: continues normally; remote config uses bundled defaults.
- Three crashes within 2 minutes: next launch opens Safe Mode (packs not loaded, banner ‘Safe mode — tell us what happened’) with a ‘Send report’ button.
- Reduce motion: no scale animation, plain fade.

**6. Component reuse map:** C-13 (avatar, idle), C-19 (hairline, indeterminate), C-01 (Try again, Open Play Store), C-32 (error and force-update layouts), C-06 (database repair sheet).

**7. AI build prompt:**

> Build the Speak Buddy splash and boot-gate screen in React Native (Expo, TypeScript, NativeWind). Full-screen dark background #0A0C12 with a radial violet glow; centred logo that fades and scales in over 360ms, an idle Buddy avatar, tagline ‘Speak English with confidence’ appearing at 600ms, and a version caption at the bottom. Implement a boot sequence service that runs, in order: theme and locale restore, SQLite open and migrate, cached remote-config read with background refresh, minimum-version check, device-tier check, auth or guest restore, onboarding flag, model-pack status, then routes via Expo Router to /welcome, /setup/models, /unsupported, the force-update screen, /learn or a pending deep link. Show a hairline indeterminate progress bar with ‘Getting things ready…’ after 2s and a ‘Try again’ button after 6s. Handle migration failure with a bottom sheet offering Retry, Restore from backup and Reset app (confirm). Add crash-loop detection (3 crashes in 2 minutes) that boots into Safe Mode with a banner. Respect Reduce motion, announce ‘Speak Buddy is starting’ to screen readers, and hide the system splash only when the first frame is ready.

### P02 — Welcome

**1. Metadata:** route `/welcome`. Entry: first launch, or sign-out. Roles: Guest only. Goal: explain the promise in 10 seconds and start onboarding.

**2. Layout and zones (top to bottom):** top bar (logo left, UI-language button right) → hero carousel (about 55% of height) → page dots → headline and body → CTA stack → legal caption. On tablets the carousel moves to the left half and text and CTAs to the right half.

**3. Every UI element and micro-detail:**

- UI-language button ‘English ▾’ (shows the current UI language in its own script). Tap opens a C-06 sheet titled ‘App language’ with the 13 options: English, हिन्दी, मराठी, বাংলা, தமிழ், తెలుగు, ಕನ್ನಡ, മലയാളം, ગુજરાતી, ਪੰਜਾਬੀ, ଓଡ଼ିଆ, অসমীয়া, اردو (Urdu switches the layout to right-to-left). Selecting one applies instantly and closes the sheet.
- Carousel with 3 slides, auto-advance every 5s, pauses while touched, swipe to move, loops. Slide 1 ‘Talk to Buddy, anytime’ / ‘Practise speaking out loud with no one judging you.’ Slide 2 ‘Learn in the language you know’ / ‘Buddy explains in your own language, then slowly moves to English.’ Slide 3 ‘Works without internet’ / ‘Buddy lives on your phone, so you can practise anywhere.’
- Page dots: 3 dots, current is gold and elongated; tapping a dot jumps to that slide.
- Primary button ‘Get started’ → P03.
- Secondary button ‘I already have an account’ → P09 in Sign-in mode.
- Caption ‘By continuing you accept our Terms and Privacy Policy’ with the two phrases as links that open an in-app web view.

**4. Controls, search, filters, sorting, pagination:** none (language sheet is a short single-select list with no search).

**5. State transitions and edge cases:** changing language re-renders all copy in place without losing the carousel position. With Reduce motion on, auto-advance stops and the dots are the only way to move besides swiping. If the web view fails to load (offline), show ‘Terms are available when you’re online’ toast and offer ‘Copy link’. Back button on Android exits the app after the double-press toast.

**6. Component reuse map:** C-04 (modal variant is not used; custom top bar), C-06 (language sheet), C-26 (language rows in single mode), C-01, C-13 (avatar used in slide art), C-33.

**7. AI build prompt:**

> Build the Speak Buddy welcome screen in React Native (Expo, NativeWind). Top bar with logo and a language button that opens a bottom sheet listing 13 app languages in their own scripts (English, Hindi, Marathi, Bengali, Tamil, Telugu, Kannada, Malayalam, Gujarati, Punjabi, Odia, Assamese, Urdu), applying the choice instantly through i18n and switching to RTL for Urdu. Below, a 3-slide carousel (auto-advance 5s, pause on touch, loop, page dots tappable) with the copy: ‘Talk to Buddy, anytime’, ‘Learn in the language you know’, ‘Works without internet’ and their one-line descriptions. Bottom CTAs: primary gold ‘Get started’ (to /onboarding/language) and secondary glass ‘I already have an account’ (to /auth?mode=signin), then a caption linking Terms and Privacy to an in-app web view with an offline fallback toast. Dark glass theme, 48dp touch targets, accessible labels for every control, Reduce-motion support, tablet two-column layout.

### P03 — Language Setup

**1. Metadata:** route `/onboarding/language`. Entry: from P02. Roles: Guest. Goal: capture the learner’s native language (L1), other known languages and the language to learn; start the pack download as soon as this step is confirmed.

**2. Layout and zones:** header with back arrow and step label ‘Step 1 of 3’ (language, questions, placement) → title block → search bar → ‘Your first language’ list (single-select) → ‘Other languages you know’ chips (multi-select, optional) → ‘I want to learn’ row → sticky bottom CTA.

**3. Every UI element and micro-detail:**

- Title ‘Which language do you speak best?’ and helper ‘Buddy will use it to explain things.’
- Search bar (C-22), placeholder ‘Search language’, minimum 1 character on this page, debounce 250ms, searches native name and English name.
- First-language list with the same 13 languages as P02 plus ‘Other’. Each row shows native-script name large and English name small; the row matching the device locale is pre-highlighted but not selected.
- ‘Other’ opens a text field ‘Type your language’ (max 30 characters). Buddy will still teach, but translations show ‘Not available yet’ and Support Level 3 is hidden.
- ‘Other languages you know’: chips for the same languages plus ‘English (a little)’; multi-select; up to 5.
- ‘I want to learn’: a locked chip ‘English’ (selected) and greyed chips ‘Hindi’, ‘Spanish’, ‘French’, ‘German’, ‘Japanese’ with a ‘Soon’ badge; tapping a greyed chip opens a small sheet ‘Coming soon — want a heads-up?’ with ‘Notify me’ (stores interest locally and uploads on sign-in).
- Switch ‘Also show the app in {L1}’ (default on when the UI language is available).
- Primary button ‘Continue’; disabled until an L1 is chosen with the helper ‘Choose your language to continue’.

**4. Controls, search, filters, sorting, pagination:** Search covers the 14 rows only (no pagination). Sort order is fixed: device-locale language first, then the list order above. No filters.

**5. State transitions and edge cases:** tapping ‘Continue’ saves L1 and starts the Pack download in the background (P06 rules; a sheet appears first if the device is on mobile data with Wi-Fi only on). A small ‘Buddy: 12%’ chip then appears on the header of P04 and P05. Changing L1 later happens in P37. If the search has no match: empty state ‘No language found’ with ‘Clear search’ and a link ‘My language isn’t listed’ that selects ‘Other’.

**6. Component reuse map:** C-04 (standard), C-22, C-26 (single mode rows), C-21 (chips in multi mode), C-24 (switch row), C-06 (coming-soon sheet), C-27 (download chip).

**7. AI build prompt:**

> Build the language setup onboarding step in React Native. Include a back header with ‘Step 1 of 3’, a search bar filtering a list of 13 Indian languages plus ‘Other’ by native and English name (debounce 250ms, 1-character minimum), a single-select first-language list with native script large and English small, device-locale pre-highlight, an ‘Other’ row that reveals a 30-character text field, a multi-select chip group (max 5) for other known languages, an ‘I want to learn’ section with English locked-selected and five greyed chips labelled ‘Soon’ that open a ‘Notify me’ sheet, a switch ‘Also show the app in {L1}’, and a sticky ‘Continue’ button disabled with helper text until L1 is chosen. On Continue, persist choices to SQLite and trigger a background model-pack download service (Wi-Fi-only aware). Provide empty search state with ‘Clear search’ and ‘My language isn’t listed’. Full accessibility labels and RTL support.

### P04 — Personalisation Questions

**1. Metadata:** route `/onboarding/questions/[step]` where step is 1–8. Entry: from P03. Roles: Guest. Goal: collect the answers that build the Path, the Core-3000 ranking and the plan, in under 2 minutes.

**2. Layout and zones:** header (back arrow, segmented progress bar of 8, label ‘Step {n} of 8’, ‘Buddy: {x}%’ download chip) → question block (Buddy avatar 56 plus a speech-bubble question) → answer area (OptionCards, chips or pickers) → sticky footer with ‘Continue’ and, on skippable steps, ‘Skip for now’.

**3. Every UI element and micro-detail (by step):**

- **Step 1 — Name:** ‘What should Buddy call you?’ TextField, placeholder ‘Your first name or nickname’, 2–20 characters, counter ‘{n}/20’, letters and spaces only. Not skippable.
- **Step 2 — Purpose** (‘Why do you want to speak English?’, choose up to 3): ‘Get a job or crack interviews’, ‘Do better in studies or college’, ‘Travel or settle abroad’, ‘Talk with friends and family’, ‘Speak at work (meetings and calls)’, ‘Public speaking or anchoring’, ‘IELTS, TOEFL or PTE’, ‘Grow my business with clients’, ‘Feel confident and less shy’, ‘Debate and group discussions’, ‘Something else’ (opens a 60-character text field). A fourth tap shows the toast ‘Choose up to 3’. Not skippable.
- **Step 3 — Profession or stream** (single-select list, searchable): School student, College student (Arts or Commerce), College student (Science), College student (Engineering, IT, BCA or MCA), Medical, nursing or pharmacy, Job seeker, IT and software professional, Banking and finance, Sales and customer support, Teacher, Hospitality and travel, Government exam aspirant, Business owner, Homemaker, Other (text, 40 characters). The choice selects the Domain Pack.
- **Step 4 — Current level:** five OptionCards with examples. ‘I know almost no English’ (‘I can say: My name is Raj.’), ‘I know some words but can’t make sentences’, ‘I can make simple sentences but I hesitate’, ‘I can talk about daily things but make mistakes’, ‘I speak fairly well and want to polish’. Helper: ‘This is only a starting guess. Buddy will check in a moment.’
- **Step 5 — Biggest challenges** (up to 3): ‘I freeze when I speak’, ‘I don’t know enough words’, ‘My pronunciation’, ‘Grammar mistakes’, ‘I understand but can’t reply’, ‘I feel shy or afraid of mistakes’, ‘I don’t know where to start’. Skippable.
- **Step 6 — Daily time:** four cards ‘5 min · Light’, ‘10 min · Regular’ (default, ‘Most popular’ badge), ‘15 min · Serious’, ‘20 min · Intense’.
- **Step 7 — Reminder:** presets ‘Morning 8:00 AM’, ‘Afternoon 1:00 PM’, ‘Evening 7:00 PM’, ‘Night 9:30 PM’, ‘Custom’ (time picker), a day selector (Mon–Sun chips, all on by default) and a switch ‘Remind me’. Skippable (stores no reminder).
- **Step 8 — Deadline:** ‘Do you have a date in mind?’ options ‘No deadline’, ‘In 1 month’, ‘In 3 months’, ‘In 6 months’, ‘I have an interview or exam on a date’ (opens a date picker; past dates disabled). Skippable.
- Every step: ‘Continue’ is disabled until valid, with a visible reason (for example ‘Choose at least one reason’). Footer link ‘Skip for now’ only on steps 5, 7 and 8.

**4. Controls, search, filters, sorting, pagination:** Step 3 has a search field (placeholder ‘Search your field’, 2 characters, debounce 250ms); results keep the original order; no results shows ‘Not listed? Choose Other’. No pagination.

**5. State transitions and edge cases:** each answer is saved to SQLite on Continue, so a kill or back-press resumes at the same step with answers kept. Back keeps answers. Changing the Level answer later is allowed from P08 (‘Change my goals’). Selecting ‘Government exam aspirant’ or ‘IELTS, TOEFL or PTE’ adds the matching Purpose Pack. Choosing ‘I know almost no English’ turns L1 Support Level 3 on by default. If the download chip shows an error, tapping it opens P06.

**6. Component reuse map:** C-04 (standard with progress), C-13, C-26 (single and multi), C-25 (name field), C-22 (profession search), C-21 (day chips), C-27 (download chip), C-33.

**7. AI build prompt:**

> Build an 8-step onboarding questionnaire in React Native (Expo Router dynamic route /onboarding/questions/\[step\]). Header: back arrow, 8-segment progress bar, ‘Step n of 8’ and a download-progress chip. Body: Buddy avatar with a speech-bubble question, then the answer UI. Steps: 1 name (2–20 letters, counter), 2 purpose multi-select max 3 with 10 listed options plus ‘Something else’ text field, 3 searchable profession list of 15 options plus Other, 4 five level OptionCards with example sentences, 5 challenges multi-select max 3, 6 daily time cards (5/10/15/20, default 10 with ‘Most popular’), 7 reminder presets plus custom time picker, day chips and a Remind-me switch, 8 deadline options with date picker (no past dates). Sticky ‘Continue’ disabled with visible reason; ‘Skip for now’ only on steps 5, 7, 8. Persist each answer to SQLite so the flow resumes after app kill. Show toast ‘Choose up to 3’ on overflow. On finish route to /onboarding/permissions. Accessibility: each option has role radio or checkbox and state announced.

### P05 — Permission Primer

**1. Metadata:** route `/onboarding/permissions`. Entry: after P04. Roles: Guest. Goal: get microphone access (required) and notification access (optional) with the best chance of a ‘yes’, and record the analytics choice.

**2. Layout and zones:** three stacked screens in one route (swipe disabled): microphone primer → notification primer → privacy choices. Each uses the PermissionPrimer layout (C-35): illustration top, title, three reasons, privacy line, buttons bottom.

**3. Every UI element and micro-detail:**

- **Microphone screen:** title ‘Buddy needs to hear you’; reasons ‘Practise speaking out loud’, ‘Get pronunciation feedback’, ‘Everything stays on your phone’; primary ‘Allow microphone’ (opens the OS prompt); secondary ‘Not now’.
- Microphone result paths: granted → live waveform check ‘Say hello’ (waveform moves, text ‘I can hear you!’) then Next; denied once → sheet ‘Buddy can’t hear you yet’ with ‘Try again’ and ‘Continue without microphone’; permanently denied → primary becomes ‘Open Settings’ plus a 3-step guide.
- **Notification screen:** title ‘Want a daily nudge?’; reasons ‘A gentle reminder at {time}’, ‘Streak-saving alerts’, ‘No spam — at most one a day’; primary ‘Turn on reminders’; secondary ‘Not now’. Skipped automatically on devices that do not need the prompt.
- **Privacy choices screen:** switch ‘Share anonymous usage to improve Speak Buddy’ (default off, helper ‘Never includes your voice or what you say’), switch ‘Save my practice transcripts on this phone’ (default on), link ‘How we use data’. Button ‘Continue’.

**4. Controls, search, filters, sorting, pagination:** none.

**5. State transitions and edge cases:** ‘Continue without microphone’ turns on Text Mode (lessons that need speaking show ‘Needs microphone’ and can be done later); a banner on P11 reminds the learner to enable the mic. Returning from OS Settings re-checks the permission automatically. If the download chip finishes while on this page, it turns green ‘Buddy is ready’. If the OS never shows the prompt (already decided), the primer skips straight to the result path.

**6. Component reuse map:** C-35, C-13, C-09 (mic check), C-24 (privacy switches), C-06 (denied sheet), C-01.

**7. AI build prompt:**

> Build the permission primer flow in React Native with three internal steps: microphone, notifications, privacy choices. Microphone step uses a full-screen primer (title, 3 reasons, privacy line, ‘Allow microphone’, ‘Not now’), requests the permission via expo-av or the native audio module, then shows a live waveform ‘Say hello’ check. Handle granted, denied-once (sheet with ‘Try again’ and ‘Continue without microphone’ enabling Text Mode) and permanently denied (‘Open Settings’ with a 3-step guide and automatic re-check on app resume). Notification step explains daily reminders and requests permission only on supported OS versions. Privacy step has two switches (anonymous usage default off, save transcripts default on) and a ‘How we use data’ link. Persist all outcomes to SQLite and route to /setup/models if packs are not ready, otherwise to /placement.


---

## FE-UX-25 — Lesson Activity UI implementation note (7 December 2026)

**Status:** [IMPLEMENTED] frontend preview component; task acceptance remains IN PROGRESS. This section describes the current deterministic UI prototype, not production speech or tutoring capability.

### Shared lesson activity frame

The activity player uses one shared card frame for consistent hierarchy and spacing:
- activity icon and labelled activity category;
- short instruction, lesson title and current-step context;
- lesson progress indicator and explicit Preview state;
- previous-step / next-step navigation with earlier activities in read-only mode;
- primary action in a consistent footer and a visible preview-data boundary;
- pause/resume and confirmed exit controls outside the activity card.

The review controls are for reading authored sample content. They do not change the persisted current activity pointer and do not recover unsaved learner response text.

### Activity-specific presentation

| Activity | Main content | Learner interaction in preview | Capability boundary |
|---|---|---|---|
| Repeat | Large phrase surface with clear reading hierarchy | Continue text preview | No audio playback, microphone or repetition assessment |
| Read Aloud | Reading passage with comfortable line height | Continue text preview | No speech capture or pronunciation feedback |
| Sentence Completion | Sentence prompt, text input, optional hint | Check sample answer; neutral retry; clear response and retry | Deterministic authored-answer check only; no proficiency score |
| Quick-fire Q&A | Question prompt and multiline response field | Reveal/hide an illustrative example; submit temporary response | No tutor model or evaluation |
| Listen-and-pick | Sample transcript plus mutually exclusive answer choices | Select and check; retry wrong choice | Transcript-only; it does not test listening ability |
| Guided Dialogue | Buddy sample message and multiline learner response | Reveal/hide example reply; submit preview response | No AI reply, speech service or conversational evaluation |

### State, accessibility and response rules

- Hints and examples are opt-in disclosures. Sample wording is visually labelled as illustrative.
- Answer feedback uses a polite live announcement region; retry feedback does not expose a hidden correct answer.
- Text responses have a bounded input length and visible character count. Previous activities display read-only content instead of editable fields.
- Choice selection is grouped as a radio-style interaction with an accessible group label.
- Repeat, Read Aloud and transcript-only listening are explicitly marked not assessed in this preview.
- Sample answers live only in the current component/session state. The local lesson-attempt store persists activity position/lifecycle events, not typed answers, selected choices or an English proficiency result.
- The completion screen describes sample activities explored and explicitly states that no learner result was recorded.

The prototype intentionally does not add a skip-completes-required-activity shortcut. Skip semantics must be reconciled with the domain attempt lifecycle and required-activity rules before a real skip action is exposed.
