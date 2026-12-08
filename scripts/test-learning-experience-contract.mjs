import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function read(path) {
  return readFileSync(new URL(path, import.meta.url), 'utf8');
}

const today = read('../app/(tabs)/learn.tsx');
const pathScreen = read('../app/path.tsx');
const plan = read('../app/plan.tsx');
const detail = read('../app/lesson/[lessonId].tsx');
const player = read('../app/lesson/player/[lessonId].tsx');
const activityPanel = read('../src/components/LessonActivityPanel.tsx');
const vocabularyReview = read('../app/words/review.tsx');
const wordsScreen = read('../app/(tabs)/words.tsx');
const skillDetail = read('../app/progress/skill/[skillId].tsx');
const profileEditor = read('../app/profile/edit.tsx');
const settings = read('../app/settings/[section].tsx');
const wordDetail = read('../app/word/[wordId].tsx');
const vocabularyRepository = read('../src/data/demoVocabularyRepository.ts');
const progressHome = read('../app/(tabs)/progress.tsx');
const verifiedProgressSummary = read('../src/application/progressSummary.ts');
const summary = read('../app/lesson/summary/[lessonId].tsx');
const progress = read('../app/(tabs)/progress.tsx');
const previewRepository = read('../src/data/demoLearningRepository.ts');
const packManager = read('../app/packs/index.tsx');

test('Today uses local goal data and a preview recommendation without fabricated learner metrics', () => {
  assert.match(today, /getDailyPracticeMinutes/);
  assert.match(today, /getTodayLearningPreview/);
  assert.match(today, /snapshot\.suggestedLesson/);
  assert.match(today, /snapshot\.note/);
  assert.match(today, /getResumableLessonPreview/);
  assert.match(today, /CONTINUE WHERE YOU LEFT OFF/);
  assert.match(today, /Continue sample lesson/);
  assert.match(today, /Saved on this device/);
  assert.match(today, /dailyMinutes/);
  assert.doesNotMatch(today, /ProgressBar/);
  assert.doesNotMatch(today, /streak|weekly minutes|words reviewed/i);
});

test('Path derives lesson availability and rationale from the preview application facade', () => {
  assert.match(pathScreen, /getLearningPathPreview/);
  assert.match(pathScreen, /const available = lesson.availability === 'preview-available'/);
  assert.match(pathScreen, /lesson\.recommendationReason/);
  assert.match(pathScreen, /CONTENT NOT INCLUDED IN THIS PREVIEW/);
  assert.match(pathScreen, /No CEFR level or lesson completion is inferred here/);
  assert.doesNotMatch(pathScreen, /CEFR placement|mastery level|completed lessons count/i);
});

test('Plan remains a fixed demonstration outline and displays its boundary note', () => {
  assert.match(plan, /getLearningPlanPreview/);
  assert.match(plan, /plan\.note/);
  assert.match(plan, /FIXED SAMPLE OUTLINE/);
  assert.match(plan, /Explore your four weeks/);
});

test('Lesson detail is driven by authored objective, skill and activity metadata', () => {
  assert.match(detail, /getLessonPreview/);
  assert.match(detail, /lesson\.objective/);
  assert.match(detail, /lesson\.skill/);
  assert.match(detail, /lesson\.activities\.map/);
  assert.match(detail, /No microphone, audio playback, speech scoring or AI responses/);
});

test('Lesson player exposes explicit pause, resume and confirmed exit states', () => {
  assert.match(player, /Pause preview/);
  assert.match(player, /setIsPaused\(true\)/);
  assert.match(player, /Preview paused/);
  assert.match(player, /Resume preview/);
  assert.match(player, /setIsPaused\(false\)/);
  assert.match(player, /Leave this sample lesson\?/);
  assert.match(player, /Keep learning/);
  assert.match(player, /Save and exit/);
  assert.match(player, /Your typed response and selected answer are not saved/);
});

test('Lesson player retains temporary deterministic interactions and no real speech controls', () => {
  assert.match(player, /openLessonPreviewAttempt/);
  assert.match(player, /completeLessonPreviewActivity/);
  assert.match(player, /skipLessonPreviewActivity/);
  assert.match(player, /Skip for now/);
  assert.match(player, /Skipping does not count as completion/);
  assert.match(player, /Restoring your sample lesson/);
  assert.match(player, /checkSampleSentenceAnswer/);
  assert.match(player, /getLessonPreviewActionLabel/);
  assert.match(player, /submitLessonPreviewActivity/);
  assert.match(player, /advanceLessonPreviewActivity/);
  assert.match(player, /actionLocked/);
  assert.match(player, /displayedActivityIndex \+ 1/);
  assert.match(player, /Preview/);
  assert.match(player, /temporary and are not saved, uploaded/);
  assert.match(activityPanel, /Transcript-only interaction/);
  assert.match(player, /End this attempt/);
  assert.match(player, /abandonLessonPreviewAttempt/);
  assert.doesNotMatch(player, /requestRecordingPermission|startRecording|uploadAudio|speechToText/);
});

test('Lesson summary reports preview exploration, not learner performance or saved progress', () => {
  assert.match(summary, /Sample activities explored/);
  assert.match(summary, /No learner result was recorded/);
  assert.match(summary, /getCompletedLessonPreviewSummary/);
  assert.match(summary, /No completed sample preview yet/);
  assert.match(summary, /completedActivityCount/);
  assert.match(summary, /completed\.activities\.map/);
  assert.match(summary, /Skipped · not counted as complete/);
  assert.match(summary, /completed\.activities\.map/);
  assert.doesNotMatch(summary, /CEFR|mastery|score\s*[:=]|\b\d+%/i);
});

test('demo learning data declares all six activity patterns and both availability states', () => {
  for (const kind of ['repeat', 'read-aloud', 'sentence-completion', 'quick-fire-qa', 'listen-and-pick', 'guided-dialogue']) {
    assert.ok(previewRepository.includes(`'${kind}'`), `missing activity type ${kind}`);
  }
  assert.match(previewRepository, /availability: 'preview-available'/);
  assert.match(previewRepository, /availability: 'content-not-in-preview'/);
  assert.match(previewRepository, /fixed demonstration outline/);
});

test('Progress exposes local sample history without turning previews into proficiency evidence', () => {
  assert.match(progress, /getLessonPreviewHistory/);
  assert.match(progress, /getVerifiedProgressSummary/);
  assert.match(progress, /Verified lesson activity/);
  assert.match(progress, /No approved lesson activity/);
  assert.match(progress, /activityCompletionPercentage/);
  assert.match(progress, /Sample activity history/);
  assert.match(progress, /Preview completion is not an English assessment/);
  assert.match(progress, /completedActivityCount/);
  assert.match(progress, /NOT YET MEASURED/);
  assert.match(progress, /PRACTICE MINUTES/);
  assert.match(progress, /Session duration tracking is not connected/);
  assert.match(progress, /VOCABULARY COVERAGE/);
  assert.match(progress, /approved Core-3000 catalogue/);
  assert.match(progress, /Learning insights/);
  assert.match(progress, /Verified activity timeline/);
  assert.match(progress, /recentApprovedAttempts/);
  assert.match(progress, /No approved lesson activity yet/);
  assert.match(progress, /Sample previews do not enter this timeline/);
  assert.match(verifiedProgressSummary, /recentApprovedAttempts/);
  assert.match(verifiedProgressSummary, /isApprovedLessonVersion\(attempt\.lessonVersion\)/);
  assert.match(verifiedProgressSummary, /recentApprovedAttempts\.length > 8/);
  assert.doesNotMatch(progress, /CEFR|mastery|proficiency score|assessment score/i);
});

test('Progress uses all seven product-defined competencies with honest not-measured states', () => {
  const registry = read('../src/data/demoProgressRepository.ts');
  for (const label of [
    'Listening comprehension',
    'Speaking fluency',
    'Pronunciation and intelligibility',
    'Grammar in use',
    'Vocabulary',
    'Interaction',
    'Discourse and coherence',
  ]) {
    assert.ok(registry.includes(label), 'missing competency card: ' + label);
  }
  assert.match(skillDetail, /interaction: \[/);
  assert.match(skillDetail, /discourse: \[/);
  assert.match(skillDetail, /NOT YET MEASURED/);
  assert.match(skillDetail, /No skill percentage, level or mastery estimate/);
});

test('Progress history refreshes on tab re-entry without duplicating the first load', () => {
  assert.match(progress, /useFocusEffect/);
  assert.match(progress, /useRef\(false\)/);
  assert.match(progress, /hasFocusedOnce\.current/);
  assert.match(progress, /retryHistory\(\)/);
  assert.match(progress, /retryStreak\(\)/);
  assert.match(progress, /if \(!hasFocusedOnce\.current\)/);
});



test('Lesson activity panel provides a dedicated interface for every activity type', () => {
  for (const kind of ['repeat', 'read-aloud', 'sentence-completion', 'quick-fire-qa', 'listen-and-pick', 'guided-dialogue']) {
    assert.ok(activityPanel.includes("activity.type === '" + kind + "'"), 'missing dedicated ' + kind + ' panel');
  }
  assert.match(activityPanel, /PHRASE TO PRACTISE/);
  assert.match(activityPanel, /READ THIS PASSAGE/);
  assert.match(activityPanel, /Show hint/);
  assert.match(activityPanel, /Clear response and try again/);
  assert.match(activityPanel, /Show example response/);
  assert.match(activityPanel, /SAMPLE TRANSCRIPT/);
  assert.match(activityPanel, /No AI reply is generated/);
  assert.match(activityPanel, /Not assessed in this preview/);
  assert.match(activityPanel, /Read-only review/);
  assert.match(activityPanel, /accessibilityLiveRegion="polite"/);
});

test('Lesson player supports safe read-only review without moving the saved activity pointer', () => {
  assert.match(player, /reviewingActivityIndex/);
  assert.match(activityPanel, /Reviewing an earlier activity/);
  assert.match(player, /reviewPreviousActivity/);
  assert.match(player, /reviewNextActivity/);
  assert.match(player, /readOnly={isReviewingPrevious}/);
  assert.match(player, /Return to current activity/);
  assert.ok(player.includes('advanceLessonPreviewActivity(activeSession, activeActivity'), 'review mode must not replace the active attempt transition');
});


test('Vocabulary review exposes the guided temporary recall flow and truthful feedback', () => {
  assert.match(vocabularyReview, /Reveal meaning and example/);
  assert.match(vocabularyReview, /Review again/);
  assert.match(vocabularyReview, /Getting there/);
  assert.match(vocabularyReview, /I know it/);
  assert.match(vocabularyReview, /RECALL FIRST/);
  assert.match(vocabularyReview, /MEANING REVEALED/);
  assert.match(vocabularyReview, /Audio and IPA are not included/);
  assert.match(vocabularyReview, /YOUR TEMPORARY RECALL CHOICES/);
  assert.match(vocabularyReview, /do not update mastery, vocabulary coverage, review dates/);
  assert.match(vocabularyReview, /recallChoices/);
  assert.match(vocabularyReview, /No learning record was saved/);
  assert.match(vocabularyReview, /View sample review queue/);
  assert.match(vocabularyReview, /Leave this sample review/);
  assert.match(vocabularyReview, /Production review states/);
  for (const status of ['New', 'Learning', 'Due', 'Provisional', 'Retained', 'Needs relearning']) {
    assert.ok(vocabularyReview.includes("label: '" + status + "'"), 'review status guide should include ' + status);
  }
  assert.match(vocabularyReview, /No status, due date or retention result is assigned to this sample queue/);
});

test('Vocabulary word detail exposes related forms, useful phrases and honest Hindi fallback', () => {
  assert.match(vocabularyRepository, /relatedForms: string\[\]/);
  assert.match(vocabularyRepository, /usefulPhrases: string\[\]/);
  assert.match(vocabularyRepository, /hindiExplanation: null/);
  assert.match(vocabularyRepository, /topic: 'Everyday communication'/);
  assert.match(vocabularyRepository, /topic: 'Learning and growth'/);
  assert.match(vocabularyRepository, /topic: 'Confidence and comfort'/);
  assert.match(vocabularyRepository, /relatedForms: \[\.\.\.entry\.relatedForms\]/);
  assert.match(vocabularyRepository, /usefulPhrases: \[\.\.\.entry\.usefulPhrases\]/);
  assert.match(wordDetail, /RELATED WORD FORMS/);
  assert.match(wordDetail, /USEFUL PHRASES/);
  assert.match(wordDetail, /Hindi learning help/);
  assert.match(wordDetail, /A reviewed Hindi explanation is not available for this sample word/);
  assert.match(wordDetail, /no unreviewed translation is shown/);
  assert.match(wordsScreen, /CORE-3000 COVERAGE/);
  assert.match(wordsScreen, /Not measured yet/);
  assert.match(wordsScreen, /EXPLORE BY TOPIC/);
  assert.match(wordsScreen, /CEFR level groupings will appear when the reviewed vocabulary curriculum is approved/);
  assert.match(wordsScreen, /activeTopic === 'all' \|\| entry.topic === activeTopic/);
});

test('Skill detail explains evidence requirements and avoids fabricated metrics', () => {
  assert.match(skillDetail, /NOT YET MEASURED/);
  assert.match(skillDetail, /SKILL SCORE/);
  assert.match(skillDetail, /WEEKLY CHANGE/);
  assert.match(skillDetail, /MASTERY/);
  assert.match(skillDetail, /Evidence needed for an insight/);
  assert.match(skillDetail, /How skill insights work/);
  assert.match(skillDetail, /Explore this practice area/);
  assert.match(skillDetail, /does not prove English proficiency/);
  assert.doesNotMatch(skillDetail, /score\s*[:=]\s*\d+|mastery\s*[:=]\s*\d+%/i);
});


test('Profile preference editor confirms before discarding unsaved changes', () => {
  assert.match(profileEditor, /discardDialogVisible/);
  assert.match(profileEditor, /Discard profile changes/);
  assert.match(profileEditor, /Continue editing/);
  assert.match(profileEditor, /Discard changes/);
  assert.match(profileEditor, /confirmDiscard/);
});


test('Pack Manager presents release metadata gaps and a complete demo-only transfer lifecycle', () => {
  for (const token of [
    'PACK METADATA', 'Pack version', 'Download size', 'Storage required', 'App compatibility',
    'Licence and redistribution', 'Attribution', 'Dependencies', 'Plan requirement',
    'Not pinned in a released pack manifest',
    'Not measured; this screen does not query device storage',
    'VISUAL DEMO ONLY · NO FILES OR NETWORK',
    'metered-confirmation', 'waiting-for-wifi', 'insufficient-storage',
    'Pause demo transfer', 'Resume demo transfer', 'Continue to verification',
    'verifying', 'installing', 'Simulate integrity failure', 'Retry demo attempt',
    'Confirm cancellation', 'Keep transfer', 'cancelled',
    'Confirming would delete temporary transfer data',
    'offline', 'Simulate offline', 'Simulate connection restored',
    'Preview pack removal', 'Remove downloaded pack?', 'Confirm sample removal',
    'Keep this pack', 'Example optional speech pack', 'Sample pack removed · demo',
    'No actual pack or file was removed',
  ]) {
    assert.ok(packManager.includes(token), 'missing Pack Manager requirement: ' + token);
  }
  assert.match(packManager, /setTransferDemoState/);
  assert.match(packManager, /setCancelReturnState/);
  assert.match(packManager, /No pack was downloaded, verified or installed/);
  assert.match(packManager, /does not create, retain, delete or install a file/);
  assert.doesNotMatch(packManager, /FileSystem\.(download|write|delete)|fetch\(/);
});
test('Me hub presents complete quick access to learner areas and device-local privacy', () => {
  const me = read('../app/(tabs)/me.tsx');
  for (const token of [
    'Your learning profile',
    'View full profile',
    'Edit learning preferences',
    'Progress',
    'Daily reminders',
    'Word review',
    'Pack Manager',
    'Privacy & Data',
    'Settings',
    'ON THIS DEVICE',
    'no remote account, cloud sync or learner-data upload',
  ]) {
    assert.ok(me.includes(token), 'missing Me hub element: ' + token);
  }
  assert.match(me, /quickLinks\.map/);
  assert.match(me, /accessibilityRole="button"/);
});


test('Word detail has a full learning card and links to both recall preview journeys', () => {
  assert.match(wordDetail, /SAMPLE WORD/);
  assert.match(wordDetail, /MEANING/);
  assert.match(wordDetail, /EXAMPLE IN CONTEXT/);
  assert.match(wordDetail, /Learning hint/);
  assert.match(wordDetail, /Review this word/);
  assert.match(wordDetail, /Review the five-word sample queue/);
  assert.match(wordDetail, /Pronunciation audio is not available/);
  assert.match(wordDetail, /AppBottomSheet/);
  assert.match(wordDetail, /No fabricated playback/);
});


test('Lesson summary distinguishes completed preview exploration from learner assessment', () => {
  assert.match(summary, /getCompletedLessonPreviewSummary/);
  assert.match(summary, /No completed sample preview yet/);
  assert.match(summary, /completedActivityCount/);
  assert.match(summary, /completed\.activities\.map/);
  assert.match(summary, /Skipped · not counted as complete/);
  assert.match(summary, /Not assessed · Text-only preview/);
  assert.match(summary, /No learner result was recorded/);
  assert.doesNotMatch(summary, /so you can resume the preview/);
});

test('Progress history cards open attempt detail and offer the correct lesson action', () => {
  assert.match(progressHome, /View sample attempt:/);
  assert.match(progressHome, /AppBottomSheet/);
  assert.match(progressHome, /PREVIEW ATTEMPT/);
  assert.match(progressHome, /Resume sample lesson/);
  assert.match(progressHome, /Open lesson details/);
  assert.match(progressHome, /Typed responses are not stored/);
  assert.match(progressHome, /status === 'interrupted'/);
});


test('Audio settings disclose disabled voice controls and link to practice previews', () => {
  assert.match(settings, /Voice and speech controls/);
  assert.match(settings, /Buddy voice/);
  assert.match(settings, /Speech speed/);
  assert.match(settings, /Why are audio controls unavailable/);
  assert.match(settings, /On-device speech pipeline/);
  assert.match(settings, /Listening player preview/);
  assert.match(settings, /Pronunciation practice preview/);
});

test('About and Licenses exposes an explicit asset attribution readiness sheet', () => {
  assert.match(settings, /Review licence and attribution status/);
  assert.match(settings, /Licence and attribution status/);
  assert.match(settings, /None bundled in this learner build/);
  assert.match(settings, /Per-asset rights, licence and attribution review/);
  assert.match(settings, /No licence is inferred/);
});
