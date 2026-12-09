import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function read(path) {
  return readFileSync(new URL(path, import.meta.url), 'utf8');
}

const welcome = read('../app/welcome.tsx');
const privacy = read('../app/privacy.tsx');
const onboarding = read('../app/onboarding.tsx');
const diagnostic = read('../app/diagnostic.tsx');
const settings = read('../app/settings/[section].tsx');
const me = read('../app/(tabs)/me.tsx');

test('Welcome communicates the current product purpose and provides an accessible explainer', () => {
  assert.match(welcome, /Build confidence, one conversation at a time/);
  assert.match(welcome, /How SpeakBuddy works/);
  assert.match(welcome, /accessibilityState=\{\{ expanded: showHowItWorks \}\}/);
  assert.match(welcome, /setShowHowItWorks/);
  assert.match(welcome, /normalizeLearnerReturnPath/);
  assert.match(welcome, /router\.push\(privacyHref\)/);
  assert.match(welcome, /No account required/);
  assert.match(welcome, /speech assessment, live AI conversations and production lesson downloads are not active/);
  assert.doesNotMatch(welcome, /requestRecordingPermission|startRecording|sign in|password/i);
});

test('Privacy notice distinguishes shipped local behaviour from planned speech capabilities', () => {
  assert.match(privacy, /CURRENT BUILD NOTICE/);
  assert.match(privacy, /private SQLite database/);
  assert.match(privacy, /does not provide a remote account or cloud sync/);
  assert.match(privacy, /do not request microphone access or record audio/);
  assert.match(privacy, /Optional telemetry and transcript-saving controls are not implemented/);
  assert.match(privacy, /not the final reviewed legal privacy policy/);
  assert.match(privacy, /Review details/);
  assert.match(privacy, /returnTo === 'settings'/);
  assert.match(privacy, /normalizeLearnerReturnPath/);
  assert.match(privacy, /pathname: '\/onboarding'/);
  assert.match(privacy, /noticeSeen: '1'/);
  assert.doesNotMatch(privacy, /requestRecordingPermission|startRecording|uploadAudio|speechToText/);
});

test('Onboarding captures exactly the approved five answers with progress and accessible selection states', () => {
  const titleBlock = onboarding.match(/const questionTitles = \[([\s\S]*?)\];/);
  assert.ok(titleBlock, 'onboarding must define one ordered question list');
  assert.equal((titleBlock[1].match(/^\s*'.*',?$/gm) ?? []).length, 5, 'the approved onboarding contains exactly five questions');
  assert.match(onboarding, /Step \{step \+ 1\} of 5/);
  assert.match(onboarding, /ProgressBar/);
  assert.match(onboarding, /QUESTION \$\{step \+ 1\} · 5/);
  assert.match(onboarding, /accessibilityRole="radiogroup"/);
  assert.match(onboarding, /accessibilityRole="radio"/);
  assert.match(onboarding, /accessibilityState=\{\{ selected \}\}/);
  assert.match(onboarding, /Choose one option to continue/);
  assert.match(onboarding, /saveOnboardingDraft\(draft\)/);
  assert.match(onboarding, /completeOnboarding\(draft\)/);
  assert.match(onboarding, /firstIncompleteStep\(nextDraft\)/);
  assert.match(onboarding, /Reviewed Hindi help content is available/);
  assert.match(onboarding, /not a test result or CEFR placement/);
  assert.match(onboarding, /Your answers are saved on this device as you continue/);
  assert.match(onboarding, /normalizeLearnerReturnPath/);
  assert.match(onboarding, /pathname: '\/diagnostic'/);
  assert.doesNotMatch(onboarding, /requestRecordingPermission|startRecording|uploadAudio|speechToText|analytics/i);
});

test('Diagnostic introduction is informative but cannot start an inactive assessment', () => {
  assert.match(diagnostic, /About 3 minutes/);
  assert.match(diagnostic, /not an exam or certificate/);
  assert.match(diagnostic, /The speaking assessment is not active yet/);
  assert.match(diagnostic, /No microphone permission is requested/);
  assert.match(diagnostic, /no audio is recorded/i);
  assert.match(diagnostic, /deferDiagnostic\(\)/);
  assert.match(diagnostic, /Continue without speaking check/);
  assert.match(diagnostic, /normalizeLearnerReturnPath/);
  assert.match(diagnostic, /router\.replace\(next \?\? '\/\(tabs\)\/learn'\)/);
  assert.doesNotMatch(diagnostic, /requestRecordingPermission|startRecording|speechToText|placementLevel|CEFR\s*[:=]/i);
});

test('Privacy notice can be revisited from Privacy & Data without reopening onboarding', () => {
  assert.match(settings, /Review current privacy notice/);
  assert.match(settings, /returnTo: 'settings'/);
  assert.match(privacy, /router\.replace\('\/settings\/privacy'\)/);
});


test('Me exposes a development-only, non-destructive first-launch preview', () => {
  assert.match(me, /\{__DEV__ \?\s*\(/);
  assert.match(me, /Preview first-launch journey/);
  assert.match(me, /router\.push\('\/welcome\?preview=1'\)/);
  assert.match(welcome, /First-launch preview/);
  assert.match(welcome, /saved learner profile and learning history stay unchanged/);
  assert.match(privacy, /previewMode/);
  assert.match(privacy, /preview: '1'/);
  assert.match(onboarding, /if \(!previewMode\) await saveOnboardingDraft\(draft\)/);
  assert.match(onboarding, /else if \(previewMode\)/);
  assert.match(onboarding, /await completeOnboarding\(draft\)/);
  assert.match(onboarding, /will not change your saved learner profile/);
  assert.match(diagnostic, /if \(!previewMode\) await deferDiagnostic\(\)/);
  assert.match(diagnostic, /does not change the saved diagnostic state/);
});
