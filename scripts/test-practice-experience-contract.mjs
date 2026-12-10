import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function read(path) {
  return readFileSync(new URL(path, import.meta.url), 'utf8');
}

const hub = read('../app/(tabs)/practice.tsx');
const legacyGrammar = read('../app/practice/grammar.tsx');
const freeTalk = read('../app/practice/free-talk.tsx');
const rolePlay = read('../app/practice/role-play.tsx');
const phaseTwo = read('../src/components/PhaseTwoPracticePreview.tsx');
const debateRoute = read('../app/practice/debate.tsx');
const groupDiscussionRoute = read('../app/practice/group-discussion.tsx');
const session = read('../app/practice/session.tsx');
const voicePreview = read('../src/components/ConversationStatePreviewPanel.tsx');
const summary = read('../app/practice/summary.tsx');
const scenarios = read('../src/data/demoPracticeRepository.ts');
const appDialog = read('../src/components/AppDialog.tsx');
const appBottomSheet = read('../src/components/AppBottomSheet.tsx');
const appBottomSheetWeb = read('../src/components/AppBottomSheet.web.tsx');
const toastProvider = read('../src/components/ToastProvider.tsx');
const settings = read('../app/settings/[section].tsx');

test('Practice hub keeps the five approved destinations and truthful capability states', () => {
  for (const route of [
    '/practice/free-talk',
    '/practice/role-play',
    '/language/mission/meet-someone-new/grammar',
    '/practice/listening',
    '/practice/pronunciation',
  ]) {
    assert.ok(hub.includes(route), `missing practice route ${route}`);
  }
  assert.match(hub, /availability="preview"/);
  assert.match(hub, /availability="not-connected"/);
  assert.match(hub, /does not open the microphone/);
  assert.ok(!['requestRecordingPermission', 'startRecording', 'uploadAudio', 'speechToText', 'fetch('].some((token) => session.includes(token)), 'conversation preview must not call production audio or remote services');
});

test('Free Talk clearly presents a topic and keeps its existing stable scenario route', () => {
  assert.match(freeTalk, /ScreenHeader/);
  assert.match(freeTalk, /getPracticeScenarioPreviews\('free-talk'\)/);
  assert.match(freeTalk, /selectedScenario\.openingLine/);
  assert.match(freeTalk, /selectedScenario\.objective/);
  assert.match(freeTalk, /daily-reflection/);
  assert.match(freeTalk, /AppBottomSheet/);
  assert.match(freeTalk, /Start this topic/);
  assert.match(freeTalk, /authored prompts and examples/i);
});

test('Role-play scenarios preserve application data, stable IDs and contextual details', () => {
  assert.match(rolePlay, /ScreenHeader/);
  assert.match(rolePlay, /getPracticeScenarioPreviews\('role-play'\)/);
  assert.match(rolePlay, /scenario\.id/);
  assert.match(rolePlay, /scenario\.setting/);
  assert.match(rolePlay, /scenario\.objective/);
  assert.match(rolePlay, /fixed example exchange/);
});

test('Conversation mode badge uses a semantic raised surface for accent-text contrast', () => {
  assert.match(session, /styles\.modePill, \{ backgroundColor: colors\.raised \}/);
});

test('Session keeps Buddy turns scripted and learner text temporary', () => {
  assert.match(session, /getPracticeScenarioPreview/);
  assert.match(session, /FIXED SAMPLE PROMPT/);
  assert.match(session, /learnerText/);
  assert.match(session, /setLearnerText/);
  assert.match(session, /sampleLearnerReply/);
  assert.match(session, /sampleBuddyReply/);
  assert.match(session, /does not react to the text you entered/);
  assert.match(session, /No microphone, recording, audio playback, cloud sync or live AI is connected/);
  assert.ok(!['requestRecordingPermission', 'startRecording', 'uploadAudio', 'speechToText', 'fetch('].some((token) => session.includes(token)), 'conversation preview must not call production audio or remote services');
});

test('Conversation transcript title is exposed as a semantic section heading', () => {
  assert.match(session, /<AppText variant="h3">Sample transcript<\/AppText>/);
});

test('Summary does not claim a real assessment, AI response or saved transcript', () => {
  assert.match(summary, /No session result was recorded/);
  assert.match(summary, /not saved, sent to an AI service or assessed/);
  assert.match(summary, /Explore another practice/);
  assert.match(summary, /Return to Today/);
  assert.doesNotMatch(summary, /pronunciation score\s*[:=]|CEFR\s*[:=]|saved transcript/i);
});

test('scripted scenario records remain explicitly deterministic demo data', () => {
  assert.match(scenarios, /demoOnly: true/);
  assert.match(scenarios, /sampleLearnerReply/);
  assert.match(scenarios, /sampleBuddyReply/);
  for (const id of ['daily-reflection', 'order-a-drink', 'ask-for-directions', 'introduce-yourself']) {
    assert.ok(scenarios.includes(`id: '${id}'`), `missing stable scenario ID ${id}`);
  }
});


test('Conversation session provides app-like controls, a guide sheet and an exit dialog', () => {
  for (const token of [
    'AppBottomSheet',
    'AppDialog',
    'Session guide',
    'End this conversation preview?',
    'Add response to preview',
    'View sample transcript',
    'Pause preview',
    'Resume preview',
    'Suggested reply starters',
    'No microphone, recording, audio playback, cloud sync or live AI is connected',
  ]) {
    assert.ok(session.includes(token), 'missing session experience element: ' + token);
  }
  assert.match(session, /showGuide/);
  assert.match(session, /showExitDialog/);
  assert.match(session, /submittedReply/);
  assert.match(session, /learnerText/);
  assert.match(session, /not generated from your reply/i);
  assert.ok(!['requestRecordingPermission', 'startRecording', 'uploadAudio', 'speechToText', 'fetch('].some((token) => session.includes(token)), 'conversation preview must not call production audio or remote services');
});

test('Role-play library has search, category filters, scenario details and a start action', () => {
  assert.match(rolePlay, /Search role-play scenarios/);
  assert.match(rolePlay, /FILTER SCENARIOS/);
  assert.match(rolePlay, /Show all scenarios/);
  assert.match(rolePlay, /No matching scenarios/);
  assert.match(rolePlay, /AppBottomSheet/);
  assert.match(rolePlay, /YOUR PRACTICE GOAL/);
  assert.match(rolePlay, /OPENING LINE/);
  assert.match(rolePlay, /Start this scenario/);
});


test('Shared confirmation dialog exposes accessible cancel and confirm actions', () => {
  assert.match(appDialog, /Modal/);
  assert.match(appDialog, /animationType="fade"/);
  assert.match(appDialog, /accessibilityRole="alert"/);
  assert.match(appDialog, /accessibilityViewIsModal/);
  assert.match(appDialog, /onRequestClose={onCancel}/);
  assert.match(appDialog, /confirmLabel/);
  assert.match(appDialog, /cancelLabel/);
  assert.match(appDialog, /confirmVariant/);
});

test('Native bottom sheet uses the platform modal and accessible close actions', () => {
  assert.match(appBottomSheet, /Modal/);
  assert.match(appBottomSheet, /animationType="slide"/);
  assert.match(appBottomSheet, /onRequestClose={onClose}/);
  assert.match(appBottomSheet, /accessibilityViewIsModal/);
  assert.match(appBottomSheet, /accessibilityLabel={title}/);
  assert.match(appBottomSheet, /Close bottom sheet/);
  assert.match(appBottomSheet, /ScrollView/);
  assert.doesNotMatch(appBottomSheet, /aria-modal|role="dialog"/);
});

test('Web bottom sheet renders a named modal dialog outside the React Native Modal wrapper', () => {
  assert.match(appBottomSheetWeb, /createPortal/);
  assert.match(appBottomSheetWeb, /document\.body/);
  assert.match(appBottomSheetWeb, /role="dialog"/);
  assert.match(appBottomSheetWeb, /aria-modal={true}/);
  assert.match(appBottomSheetWeb, /accessibilityLabel={title}/);
  assert.match(appBottomSheetWeb, /event\.key === 'Escape'/);
  assert.match(appBottomSheetWeb, /getFocusableElements/);
  assert.match(appBottomSheetWeb, /previousFocus\.focus\(\)/);
  assert.doesNotMatch(appBottomSheetWeb, /<Modal/);
  assert.match(appBottomSheetWeb, /Close bottom sheet/);
  assert.match(appBottomSheetWeb, /ScrollView/);
});


test('Global toast host supports queued feedback, actions and accessible announcements', () => {
  assert.match(toastProvider, /ToastProvider/);
  assert.match(toastProvider, /showToast/);
  assert.match(toastProvider, /dismissToast/);
  assert.match(toastProvider, /actionLabel/);
  assert.match(toastProvider, /setTimeout/);
  assert.match(toastProvider, /accessibilityLiveRegion/);
  assert.match(toastProvider, /items.length >= 4/);
});

test('Privacy data export and deletion use the shared confirmation dialog', () => {
  assert.match(settings, /AppDialog/);
  assert.match(settings, /Review your local data export/);
  assert.match(settings, /Delete all local learner data/);
  assert.match(settings, /confirmDeleteLocalData/);
  assert.doesNotMatch(settings, /Alert\\.alert/);
});


test('Free Talk topic library provides search, filters and topic details before the session', () => {
  assert.match(freeTalk, /Search Free Talk topics/);
  assert.match(freeTalk, /Daily life/);
  assert.match(freeTalk, /Personal interests/);
  assert.match(freeTalk, /No matching topics/);
  assert.match(freeTalk, /AppBottomSheet/);
  assert.match(freeTalk, /YOUR PRACTICE GOAL/);
  assert.match(freeTalk, /OPENING QUESTION/);
  assert.match(freeTalk, /Start this topic/);
  assert.match(freeTalk, /no live microphone or AI tutor/i);
  assert.match(freeTalk, /FIXED TEXT PREVIEW/);
});


test('Free Talk and Role-play setup includes an explicit preview level without changing learner placement', () => {
  for (const screen of [freeTalk, rolePlay]) {
    assert.match(screen, /PRACTICE LEVEL/);
    assert.match(screen, /A1.*A2.*B1.*B2/s);
    assert.match(screen, /does not change your assessed level or learning plan/i);
    assert.match(screen, /&level=/);
  }
});

test('AI Talk voice workspace covers documented half-duplex turn and recovery states', () => {
  for (const phase of [
    'permission-prompt', 'permission-denied', 'no-input', 'listening',
    'endpointing', 'transcribing', 'low-confidence', 'tutor-thinking',
    'tutor-speaking', 'interrupted', 'model-unavailable', 'low-memory',
    'thermal-limit', 'scripted-fallback',
  ]) {
    assert.ok(voicePreview.includes("'" + phase + "'"), 'missing conversation state ' + phase);
  }
  assert.match(voicePreview, /Half-duplex is active/);
  assert.match(voicePreview, /headsetConnected/);
  assert.match(voicePreview, /POST-UTTERANCE CAPTION/);
  assert.match(voicePreview, /Recognition uncertainty is not a learner mistake/);
  assert.match(voicePreview, /Continue with scripted fallback/);
  assert.match(voicePreview, /never open the microphone|never open the microphone/i);
  assert.ok(!['requestRecordingPermission', 'startRecording', 'uploadAudio', 'speechToText', 'fetch('].some((token) => voicePreview.includes(token)), 'state preview must not invoke microphone, model or remote services');
});

test('Conversation session passes the selected preview level and renders the voice-state workspace', () => {
  assert.match(session, /params.level/);
  assert.match(session, /ConversationStatePreviewPanel/);
  assert.match(session, /Preview level/);
  assert.match(session, /scenario.sampleBuddyReply/);
});

test('Conversation summary retains scenario context and labels level as preview-only', () => {
  assert.match(summary, /Your session setup/);
  assert.match(summary, /PREVIEW LEVEL/);
  assert.match(summary, /not an assessed CEFR level/);
  assert.match(summary, /No session result was recorded/);
});

test('legacy Grammar in Use route links learners into the contextual mission experience', () => {
  assert.match(legacyGrammar, /Explore Grammar in Use inside a Language World/);
});


test('Practice hub prioritizes core speaking and language skills before deferred Phase 2 formats', () => {
  assert.match(hub, /START WITH A CONVERSATION/);
  assert.match(hub, /Your voice, your pace/);
  assert.match(hub, /Start Free Talk/);
  assert.match(hub, /Explore real-life role-plays/);
  assert.ok(hub.indexOf('title="Speak with confidence"') < hub.indexOf('title="Build your language skills"'));
  assert.ok(hub.indexOf('title="Build your language skills"') < hub.indexOf('title="Explore advanced speaking formats"'));
  assert.match(hub, /No microphone or live AI is connected/);
});


test('Practice hero secondary action uses explicit theme-aware text contrast on its violet surface', () => {
  assert.match(hub, /accessibilityLabel="Explore real-life role-plays"/);
  assert.match(hub, /color: heroTextColor, fontWeight: '700'/);
  assert.match(hub, /secondaryHeroAction/);
  assert.doesNotMatch(hub, /variant="secondary"\s*\n\s*label="Explore real-life role-plays"/);
});


test('Every Practice destination has a recoverable route back to Practice or Today', () => {
  assert.match(freeTalk, /Go back to Practice/);
  assert.match(freeTalk, /Return to Practice/);
  assert.match(rolePlay, /label="Back to Practice"/);
  assert.match(rolePlay, /router\.back\(\)/);
  assert.match(session, /Exit preview/);
  assert.match(session, /End this conversation preview\?/);
  assert.match(summary, /Explore another practice/);
  assert.match(summary, /Return to Today/);
  assert.match(legacyGrammar, /Return to Practice/);
  assert.match(phaseTwo, /const returnToPractice = \(\) => router\.replace\('\/\(tabs\)\/practice'\)/);
  assert.match(phaseTwo, /Exit preview/);
  assert.match(phaseTwo, /Return to Practice/);
  assert.match(debateRoute, /mode="debate"/);
  assert.match(groupDiscussionRoute, /mode="group-discussion"/);
});
