import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function read(path) {
  return readFileSync(new URL(path, import.meta.url), 'utf8');
}

const words = read('../app/(tabs)/words.tsx');
const wordDetail = read('../app/word/[wordId].tsx');
const review = read('../app/words/review.tsx');
const progress = read('../app/(tabs)/progress.tsx');
const skillDetail = read('../app/progress/skill/[skillId].tsx');
const me = read('../app/(tabs)/me.tsx');
const profile = read('../app/profile.tsx');
const settingsHome = read('../app/settings/index.tsx');
const settingsSection = read('../app/settings/[section].tsx');
const reminders = read('../app/reminders.tsx');
const packs = read('../app/packs/index.tsx');
const weeklyReview = read('../app/weekly-review.tsx');

test('Words screen uses the sample vocabulary facade and labels the catalogue boundary', () => {
  assert.match(words, /searchVocabularyPreview/);
  assert.match(words, /SAMPLE WORD BANK/);
  assert.match(words, /not the Core-3000/);
  assert.match(words, /Search sample words or meanings/);
  assert.match(words, /Clear vocabulary search/);
  assert.match(words, /SAMPLE WORD/);
  assert.doesNotMatch(words, /coverage percentage|words mastered|due today/i);
});

test('Word detail uses the application facade and does not imply unavailable audio or review', () => {
  assert.match(wordDetail, /getVocabularyWordPreview/);
  assert.match(wordDetail, /ScreenHeader/);
  assert.match(wordDetail, /MEANING/);
  assert.match(wordDetail, /EXAMPLE/);
  assert.match(wordDetail, /learningHint/);
  assert.match(wordDetail, /choice stays in the temporary preview only/);
  assert.match(wordDetail, /No word is added to a persistent learner queue/);
  assert.doesNotMatch(wordDetail, /playAudio|startRecording|pronunciationScore/i);
});

test('Sample vocabulary review remains temporary and does not write mastery or due dates', () => {
  assert.match(review, /getSampleVocabularyReviewSet/);
  assert.match(review, /ScreenHeader/);
  assert.match(review, /setRevealed/);
  assert.match(review, /setFinished/);
  assert.match(review, /No learning record was saved/);
  assert.match(review, /do not update mastery, vocabulary coverage, review dates, reminders or a spaced-repetition schedule/);
  assert.doesNotMatch(review, /saveReview|updateMastery|nextReviewAt|persistReview/i);
});

test('Progress overview shows source-backed skill areas as not yet measured without synthetic metrics', () => {
  assert.match(progress, /getProgressOverviewPreview/);
  assert.match(progress, /overview\.note/);
  assert.match(progress, /NOT YET MEASURED/);
  assert.match(progress, /Evidence before scores/);
  assert.doesNotMatch(progress, /ProgressBar|\b\d+%|streakCount|cefrLevel/i);
});

test('Skill detail keeps the insufficient-evidence state and avoids estimated scores', () => {
  assert.match(skillDetail, /getSkillEvidenceStatusPreview/);
  assert.match(skillDetail, /ScreenHeader/);
  assert.match(skillDetail, /NOT YET MEASURED/);
  assert.match(skillDetail, /insight is not ready yet/);
  assert.match(skillDetail, /No skill percentage, level or mastery estimate has been calculated/);
  assert.match(skillDetail, /NOT YET MEASURED/);
});

test('Me and Profile read the local learner profile and remain read-only', () => {
  for (const [name, source] of [['Me', me], ['Profile', profile]]) {
    assert.match(source, /getLearnerProfilePresentation/, `${name} uses the learner-profile application facade`);
    assert.match(source, /DEVICE-LOCAL|device|local/i, `${name} explains local storage`);
    assert.doesNotMatch(source, /TextInput|saveLearnerProfile|updateLearnerProfile|deleteLearnerProfile|cloudSync/i);
  }
  assert.match(me, /View full profile/);
  assert.match(profile, /Open Settings/);
  assert.match(profile, /does not assign a proficiency level/);
  assert.match(profile, /Edit learning preferences/);
});

test('Settings sections preserve real Android accessibility preferences and informational-only unavailable features', () => {
  assert.match(settingsHome, /ScreenHeader/);
  for (const id of ['learning', 'audio', 'accessibility', 'privacy', 'storage', 'about']) {
    assert.ok(settingsHome.includes(`id: '${id}'`), `missing settings section ${id}`);
  }
  assert.match(settingsSection, /ScreenHeader/);
  assert.match(settingsSection, /useWindowDimensions/);
  assert.match(settingsSection, /fontScale/);
  assert.match(settingsSection, /AccessibilityInfo\.isReduceMotionEnabled/);
  assert.match(settingsSection, /reduceMotionChanged/);
  assert.match(settingsSection, /motionError \? 'Unavailable'/);
  assert.match(settingsSection, /not connected|not implemented|unavailable/i);
  assert.doesNotMatch(settingsSection, /<Switch\b|Switch\s*\(/);
  assert.doesNotMatch(settingsSection, /fetch\(|axios\.|https?:\/\//);
});


test('native privacy controls require a review step and explicit confirmation before sharing or deletion', () => {
  assert.match(settingsSection, /Platform\.OS === 'web'/);
  assert.match(settingsSection, /createLocalLearnerDataExport\(\)/);
  assert.match(settingsSection, /setExportDialogVisible\(true\)/);
  assert.match(settingsSection, /confirmLabel="Open share sheet"/);
  assert.match(settingsSection, /cancelLabel="Cancel"/);
  assert.match(settingsSection, /onCancel=\{\(\) => \{ setExportDialogVisible\(false\); setExportJson\(null\); \}\}/);
  assert.match(settingsSection, /Share\.share\(\{/);
  assert.match(settingsSection, /The JSON excludes microphone audio, transcripts, typed answers and secrets\./);
  assert.match(settingsSection, /The share sheet could not be opened\. Your local data was not changed\./);

  const deleteHandler = settingsSection.match(/const confirmDeleteLocalData = useCallback\(\(\) => \{([\s\S]*?)\n  \}, \[\]\);/);
  assert.ok(deleteHandler, 'deletion must have a dedicated confirmation handler');
  assert.match(deleteHandler[1], /deleteLocalLearnerData\(\)/);
  assert.match(settingsSection, /confirmLabel="Delete local data"/);
  assert.match(settingsSection, /cancelLabel="Keep my data"/);
  assert.match(settingsSection, /onCancel=\{\(\) => setDeleteDialogVisible\(false\)\}/);
  assert.match(settingsSection, /Deletion did not complete\. Your learner records were not intentionally cleared\./);
  assert.match(settingsSection, /router\.replace\('\/welcome'\)/);
});


test('Me exposes every learner feature in a discoverable directory with honest availability labels', () => {
  const featureBlock = me.match(/const featureLinks = \[([\s\S]*?)\] as const;/);
  assert.ok(featureBlock, 'Me must declare the feature directory');
  for (const id of [
    'worlds', 'path', 'plan', 'world-01-mission', 'contextual-grammar',
    'lesson', 'free-talk', 'role-play', 'grammar', 'listening',
    'pronunciation', 'vocabulary', 'weekly-review', 'debate', 'group-discussion',
  ]) {
    assert.ok(featureBlock[1].includes(`id: '${id}'`), `missing feature directory entry: ${id}`);
  }
  for (const route of [
    '/language', '/path', '/plan', '/language/mission/meet-someone-new',
    '/language/mission/meet-someone-new/grammar', '/lesson/intro-basics',
    '/practice/free-talk', '/practice/role-play', '/practice/grammar',
    '/practice/listening', '/practice/pronunciation', '/words/review',
    '/weekly-review', '/practice/debate', '/practice/group-discussion',
  ]) {
    assert.ok(featureBlock[1].includes(`route: '${route}'`), `missing route: ${route}`);
  }
  assert.match(me, /Explore all features/);
  assert.match(me, /onPress=\{\(\) => router\.push\(item\.route\)\}/);
  assert.match(featureBlock[1], /NOT CONNECTED/);
  assert.match(featureBlock[1], /PHASE 2 PREVIEW/);
  assert.match(featureBlock[1], /SCRIPTED PREVIEW/);
});


test('Words and Progress use the same clear feature hierarchy without inventing learner metrics', () => {
  assert.match(words, /Learn words\. Notice patterns\. Speak with purpose\./);
  assert.match(words, /ONE CONNECTED LEARNING LOOP/);
  assert.match(words, /CORE-3000 COVERAGE/);
  assert.match(words, /Not measured yet/);
  assert.match(words, /backgroundColor: colors\.violet, borderColor: colors\.violet/);
  assert.match(progress, /Evidence before scores/);
  assert.match(progress, /activityCompletionPercentage/);
  assert.match(progress, /does not estimate English ability/);
  assert.match(progress, /backgroundColor: colors\.violet, borderColor: colors\.violet/);
});


test('Words featured mission action keeps accessible theme-aware contrast for the contextual grammar route', () => {
  assert.match(words, /accessibilityLabel="Open Grammar in Use in context"/);
  assert.match(words, /color: heroTextColor, fontWeight: '700'/);
  assert.match(words, /loopSecondaryAction/);
  assert.doesNotMatch(words, /variant="secondary"\s+label="Open Grammar in Use in context"/);
});


test('Me quick links expose profile editing, progress, reminders, review, packs, privacy and settings', () => {
  const quickBlock = me.match(/const quickLinks = \[([\s\S]*?)\] as const;/);
  assert.ok(quickBlock, 'Me must declare quick links');
  for (const [id, route] of [
    ['progress', '/(tabs)/progress'],
    ['reminders', '/reminders'],
    ['vocabulary', '/words/review'],
    ['packs', '/packs'],
    ['privacy', '/settings/privacy'],
    ['settings', '/settings'],
  ]) {
    assert.ok(quickBlock[1].includes(`id: '${id}'`), `missing Me quick link: ${id}`);
    assert.ok(quickBlock[1].includes(`route: '${route}'`), `missing Me quick-link route: ${route}`);
  }
  assert.match(me, /router\.push\('\/profile'\)/);
  assert.match(me, /router\.push\('\/profile\/edit'\)/);
  assert.match(me, /Sign out on this device/);
  assert.match(me, /Your profile, preferences and device-local learning settings/);
});


test('Settings, reminders and Pack Manager expose complete navigation and truthful device capability states', () => {
  const groups = settingsHome.match(/const groups = \[([\s\S]*?)\] as const;/);
  assert.ok(groups, 'Settings must declare its navigable groups');
  for (const id of ['appearance', 'learning', 'audio', 'accessibility', 'privacy', 'storage', 'about']) {
    assert.ok(groups[1].includes("id: '" + id + "'"), 'missing Settings group: ' + id);
    assert.ok(settingsSection.includes("section === '" + id + "'"), 'missing Settings section renderer: ' + id);
  }
  assert.match(settingsHome, /router\.push/);
  assert.match(settingsSection, /accessibilityLabel="Go back to Settings"/);
  assert.match(settingsSection, /Return to Settings/);
  assert.match(settingsSection, /router\.push\('\/reminders'\)/);
  assert.match(settingsSection, /router\.push\('\/packs'\)/);

  assert.match(reminders, /getLocalReminderSnapshot/);
  assert.match(reminders, /enableDailyReminder\(\)/);
  assert.match(reminders, /disableDailyReminder\(\)/);
  assert.match(reminders, /accessibilityRole="switch"/);
  assert.match(reminders, /permission/);
  assert.match(reminders, /Back to Settings/);

  assert.match(packs, /getPackAvailability/);
  assert.match(packs, /Search packs/);
  assert.match(packs, /VISUAL DEMO ONLY/);
  assert.match(packs, /NO FILES OR NETWORK/);
  assert.match(packs, /Return to Settings/);
});


test('Vocabulary search and both filter dimensions compose accessibly and recover from empty results', () => {
  const partFilters = words.match(/const wordFilters = \[([\s\S]*?)\] as const;/);
  const topicFilters = words.match(/const topicFilters = \[([\s\S]*?)\] as const;/);
  assert.ok(partFilters, 'part-of-speech filters must be declared');
  assert.ok(topicFilters, 'topic filters must be declared');
  for (const id of ['all', 'noun', 'verb', 'adjective']) {
    assert.ok(partFilters[1].includes("id: '" + id + "'"), 'missing part-of-speech filter: ' + id);
  }
  for (const topic of ['Everyday communication', 'Learning and growth', 'Confidence and comfort']) {
    assert.ok(topicFilters[1].includes("id: '" + topic + "'"), 'missing topic filter: ' + topic);
  }
  assert.match(words, /function matchesPartOfSpeech/);
  assert.match(words, /matchesPartOfSpeech\(entry\.partOfSpeech, activeFilter\)/);
  assert.match(words, /entry\.topic === activeTopic/);
  assert.match(words, /\[activeFilter, activeTopic, query\]/);
  assert.match(words, /accessibilityRole="radiogroup"/);
  assert.match(words, /accessibilityRole="radio"/);
  assert.match(words, /accessibilityState=\{\{ checked: selected \}\}/);
  assert.match(words, /No matching sample words/);
  assert.match(words, /setQuery\(''\)/);
  assert.match(words, /setActiveFilter\('all'\)/);
  assert.match(words, /setActiveTopic\('all'\)/);
  assert.ok(words.includes("router.push(`/word/${selectedWord.id}`)"));
  assert.match(words, /router\.push\('\/words\/review'\)/);
  assert.match(wordDetail, /Review this word/);
  assert.match(wordDetail, /See the grammar pattern using this word/);
  assert.match(wordDetail, /Review the five-word sample queue/);
});


test('Weekly Review handles loading, failure, empty evidence and temporary focus selection', () => {
  assert.match(weeklyReview, /useAsyncResource\(loadReview\)/);
  assert.match(weeklyReview, /state="loading"/);
  assert.match(weeklyReview, /state="error"/);
  assert.match(weeklyReview, /onAction=\{retry\}/);
  assert.match(weeklyReview, /There is no approved lesson evidence yet/);
  assert.match(weeklyReview, /Sample lessons and preview interactions are kept separate/);
  assert.match(weeklyReview, /accessibilityRole="button"/);
  assert.match(weeklyReview, /accessibilityState=\{\{ selected \}\}/);
  assert.match(weeklyReview, /Your choice is temporary in this frontend preview/);
  assert.match(weeklyReview, /adaptive planning service is not connected/);
  assert.match(weeklyReview, /Explore my learning path/);
  assert.match(weeklyReview, /Back to Today/);
  assert.doesNotMatch(weeklyReview, /saveLearningPlan|persistWeeklyFocus|fetch\s*\(/i);
});


test('Settings recovery, saved appearance choices and learning-preference routes remain explicit', () => {
  assert.match(settingsSection, /Settings section unavailable/);
  assert.match(settingsSection, /router\.replace\('\/settings'\)/);
  assert.match(settingsSection, /appearance\.status === 'loading'/);
  assert.match(settingsSection, /appearance\.status === 'error'/);
  assert.match(settingsSection, /appearance\.reload\(\)/);
  for (const preference of ["'system'", "'dark'", "'light'"]) {
    assert.ok(settingsSection.includes('value: ' + preference), 'missing appearance choice ' + preference);
  }
  assert.match(settingsSection, /accessibilityRole="radio"/);
  assert.match(settingsSection, /appearance\.updatePreference\(option\.value\)/);
  assert.match(settingsSection, /profileLoading/);
  assert.match(settingsSection, /profileError/);
  assert.match(settingsSection, /No completed learner profile/);
  assert.match(settingsSection, /Edit learning preferences/);
  assert.match(settingsSection, /Manage daily reminder/);
});

test('Daily reminder exposes bounded time adjustments and recoverable permission or scheduling failures', () => {
  assert.match(reminders, /shiftTime\(snapshot\.settings\.hour, snapshot\.settings\.minute, delta\)/);
  assert.match(reminders, /updateDailyReminderTime\(time\)/);
  assert.match(reminders, /permission-denied/);
  assert.match(reminders, /cleanupWarning/);
  assert.match(reminders, /Open app settings/);
  assert.match(reminders, /Turn reminder on/);
  assert.match(reminders, /onAction=\{\(\) => \{ setError\(false\); setLoading\(true\)/);
  assert.match(reminders, /Reminder and practice streaks are separate/);
});

test('Pack Manager filters, search and transfer/removal previews cannot claim real downloads', () => {
  assert.match(packs, /type PackFilter = 'all' \| 'included' \| 'unavailable'/);
  assert.match(packs, /const visiblePacks = useMemo/);
  assert.match(packs, /matchesFilter && matchesQuery/);
  assert.match(packs, /setSelectedPack\(pack\)/);
  assert.match(packs, /setTransferDemoState\('queued'\)/);
  assert.match(packs, /setRemovalDemoState\('confirming'\)/);
  assert.match(packs, /This is a scripted success screen only/);
  assert.match(packs, /No pack was downloaded, verified or installed/);
  assert.match(packs, /No network request/);
  assert.match(packs, /No files or network/i);
});
