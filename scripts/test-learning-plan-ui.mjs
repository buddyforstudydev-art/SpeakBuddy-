import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

function read(path) {
  return readFileSync(new URL(path, import.meta.url), 'utf8');
}

const learn = read('../app/(tabs)/learn.tsx');
const pathScreen = read('../app/path.tsx');
const plan = read('../app/plan.tsx');
const weekly = read('../app/weekly-review.tsx');
const root = read('../app/_layout.tsx');
const routes = read('./test-route-registry.mjs');
const languageWorld = read('../src/data/demoLearningRepository.ts');
const languageWorldCard = read('../src/components/LanguageWorldCard.tsx');
const lessonDetail = read('../app/lesson/[lessonId].tsx');

test('Today exposes the saved daily goal, resumable lesson, sample recommendation and weekly review', () => {
  assert.match(learn, /getDailyPracticeMinutes/);
  assert.match(learn, /getResumableLessonPreview/);
  assert.match(learn, /TODAY.{0,8}S SAMPLE STEP/);
  assert.match(learn, /recommendationReason/);
  assert.match(learn, /Open weekly review/);
  assert.match(learn, /router\.push\('\/weekly-review'\)/);
});

test('learning path supports selecting all four weeks and explains each lesson recommendation', () => {
  assert.match(pathScreen, /const \[selectedWeek, setSelectedWeek\] = useState\(1\)/);
  assert.match(pathScreen, /accessibilityRole="tab"/);
  assert.match(pathScreen, /accessibilityState=\{\{ selected \}\}/);
  assert.match(pathScreen, /WHY THIS LESSON/);
  assert.match(pathScreen, /CONTENT NOT INCLUDED IN THIS PREVIEW/);
  assert.match(pathScreen, /View plan and schedule preview/);
  assert.match(pathScreen, /Weekly review/);
});

test('plan supports week navigation, saved daily-goal display and interactive schedule preview', () => {
  assert.match(plan, /getDailyPracticeMinutes/);
  assert.match(plan, /Edit goal/);
  assert.match(plan, /setSelectedWeek/);
  assert.match(plan, /accessibilityRole="button"/);
  assert.match(plan, /toggleDay/);
  assert.match(plan, /Preview a missed session/);
  assert.match(plan, /Preview reschedule to Thursday/);
  assert.match(plan, /No reminder or saved schedule has been changed/);
  assert.match(plan, /temporary UI state only/);
});

test('weekly review reads verified local progress and streaks without inventing weekly metrics', () => {
  assert.match(weekly, /getVerifiedProgressSummary/);
  assert.match(weekly, /getPracticeStreakSnapshot/);
  assert.match(weekly, /no_approved_activity/);
  assert.match(weekly, /not an English proficiency score/);
  assert.match(weekly, /setFocus/);
  assert.match(weekly, /is not saved to your learning plan yet/);
  assert.match(weekly, /adaptive planning service is not connected/);
  assert.doesNotMatch(weekly, /\b30\s*minutes\b|\b42\s*words\b|\b620\s*\/\s*3,000\b/);
});

test('weekly review route is registered and discoverable from the learner navigation', () => {
  assert.match(root, /name="weekly-review"/);
  assert.match(routes, /'\/weekly-review', 'app\/weekly-review\.tsx', 'weekly-review'/);
  assert.match(learn, /router\.push\('\/weekly-review'\)/);
});

test('plan and weekly review remain local-first and do not call remote services', () => {
  assert.doesNotMatch(weekly, /fetch\s*\(|axios|WebSocket|http:\/\//);
  assert.doesNotMatch(plan, /fetch\s*\(|axios|WebSocket|http:\/\//);
  assert.doesNotMatch(pathScreen, /fetch\s*\(|axios|WebSocket|http:\/\//);
});


test('Language Worlds connects vocabulary, grammar, phrases and speaking in one A1-targeted preview', () => {
  assert.match(learn, /getLanguageWorldPreview/);
  assert.match(learn, /<LanguageWorldCard/);
  assert.match(learn, /onStartMission=\{\(missionId\) => router\.push\(`\/language\/mission\/\$\{missionId\}`\)\}/);
  assert.match(learn, /onBrowseWorld=\{\(worldId\) => router\.push/);
  assert.match(languageWorld, /title: 'Everyday English'/);
  assert.match(languageWorld, /levelLabel: 'A1-TARGETED DESIGN PREVIEW'/);
  assert.match(languageWorld, /availability: 'preview-available'/);
  assert.match(languageWorld, /availability: 'planned-not-authored'/);
  assert.match(languageWorld, /'name'/);
  assert.match(languageWorld, /'from'/);
  assert.match(languageWorld, /pattern: 'Use/);
  assert.match(languageWorld, /usefulPhrases:/);
  assert.match(languageWorld, /speakingChallenge:/);
  assert.match(languageWorldCard, /FOUR PARTS OF EVERY MISSION/);
  assert.match(languageWorldCard, /MISSION PATH/);
  assert.match(languageWorldCard, /sample preview available/i);
  assert.match(languageWorldCard, /world\.note/);
  assert.match(lessonDetail, /VOCABULARY IN CONTEXT/);
  assert.match(lessonDetail, /GRAMMAR IN USE/);
  assert.match(lessonDetail, /USEFUL PHRASES/);
  assert.match(lessonDetail, /SPEAKING MISSION/);
  assert.match(lessonDetail, /languageFocus\.speakingChallenge/);
});

test('Language Worlds preview does not claim placement, vocabulary mastery or saved mission progress', () => {
  assert.match(languageWorld, /not an approved CEFR curriculum, an assessed learner level, or evidence of vocabulary mastery/);
  assert.match(languageWorldCard, /world\.levelLabel/);
  assert.doesNotMatch(languageWorldCard, /XP|mastery percentage|CEFR placement/);
  assert.match(lessonDetail, /No microphone, audio playback, speech scoring or AI responses are connected/);
});


test('Learn and Path give the primary learning action and four-week journey a clear visual focal point', () => {
  assert.match(learn, /heroTextColor/);
  assert.match(learn, /backgroundColor: colors\.violet, borderColor: colors\.violet/);
  assert.match(learn, /TODAY&apos;S SAMPLE STEP/);
  assert.match(pathScreen, /YOUR FOUR-WEEK STARTER JOURNEY/);
  assert.match(pathScreen, /Four weeks\. One small step at a time\./);
  assert.match(pathScreen, /pathHeroWeeks/);
  assert.match(pathScreen, /WEEK \{item\.number\}/);
});


test('Today refreshes saved profile and resumable lesson data after returning to the tab', () => {
  assert.match(learn, /useFocusEffect/);
  assert.match(learn, /hasFocusedOnce/);
  assert.match(learn, /retry\(\)/);
  assert.match(learn, /resumable\.retry\(\)/);
});

test('Plan refreshes its saved daily-goal value after returning from profile editing', () => {
  assert.match(plan, /useFocusEffect/);
  assert.match(plan, /hasFocusedOnce/);
  assert.match(plan, /dailyMinutes\.retry\(\)/);
});

test('Weekly review refreshes verified progress and streaks when revisited', () => {
  assert.match(weekly, /useFocusEffect/);
  assert.match(weekly, /hasFocusedOnce/);
  assert.match(weekly, /retry\(\)/);
});
