import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const routeFiles = [
  ['/', 'app/index.tsx', null],
  ['/welcome', 'app/welcome.tsx', 'welcome'],
  ['/privacy', 'app/privacy.tsx', 'privacy'],
  ['/onboarding', 'app/onboarding.tsx', 'onboarding'],
  ['/diagnostic', 'app/diagnostic.tsx', 'diagnostic'],
  ['/(tabs)/learn', 'app/(tabs)/learn.tsx', null],
  ['/(tabs)/practice', 'app/(tabs)/practice.tsx', null],
  ['/(tabs)/words', 'app/(tabs)/words.tsx', null],
  ['/(tabs)/progress', 'app/(tabs)/progress.tsx', null],
  ['/(tabs)/me', 'app/(tabs)/me.tsx', null],
  ['/path', 'app/path.tsx', 'path'],
  ['/plan', 'app/plan.tsx', 'plan'],
  ['/lesson/:lessonId', 'app/lesson/[lessonId].tsx', 'lesson/[lessonId]'],
  ['/lesson/player/:lessonId', 'app/lesson/player/[lessonId].tsx', 'lesson/player/[lessonId]'],
  ['/lesson/summary/:lessonId', 'app/lesson/summary/[lessonId].tsx', 'lesson/summary/[lessonId]'],
  ['/practice/free-talk', 'app/practice/free-talk.tsx', 'practice/free-talk'],
  ['/practice/role-play', 'app/practice/role-play.tsx', 'practice/role-play'],
  ['/practice/session', 'app/practice/session.tsx', 'practice/session'],
  ['/practice/summary', 'app/practice/summary.tsx', 'practice/summary'],
  ['/word/:wordId', 'app/word/[wordId].tsx', 'word/[wordId]'],
  ['/words/review', 'app/words/review.tsx', 'words/review'],
  ['/progress/skill/:skillId', 'app/progress/skill/[skillId].tsx', 'progress/skill/[skillId]'],
  ['/profile', 'app/profile.tsx', 'profile'],
  ['/settings', 'app/settings/index.tsx', 'settings/index'],
  ['/settings/:section', 'app/settings/[section].tsx', 'settings/[section]'],
  ['/packs', 'app/packs/index.tsx', 'packs/index'],
  ['/dev/native-storage-check', 'app/dev/native-storage-check.tsx', 'dev/native-storage-check'],
  ['/dev/speech-capture-check', 'app/dev/speech-capture-check.tsx', 'dev/speech-capture-check'],
];

const rootLayout = readFileSync(new URL('../app/_layout.tsx', import.meta.url), 'utf8');
const tabsLayout = readFileSync(new URL('../app/(tabs)/_layout.tsx', import.meta.url), 'utf8');

test('every route in the learner navigation map has a corresponding Expo Router file', () => {
  for (const [route, file] of routeFiles) {
    assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), `${route} is missing ${file}`);
  }
});

test('all non-tab screens in the route map are declared in the root stack', () => {
  for (const [route, , stackName] of routeFiles) {
    if (!stackName) continue;
    assert.ok(
      rootLayout.includes(`name="${stackName}"`),
      `${route} is not declared in app/_layout.tsx`,
    );
  }
});

test('all five learner tabs are registered with visible titles and accessibility labels', () => {
  const tabs = ['learn', 'practice', 'words', 'progress', 'me'];
  const labels = [
    'Learn home',
    'Practice and speaking',
    'Vocabulary and review',
    'Learning progress',
    'Profile and settings',
  ];
  for (let index = 0; index < tabs.length; index += 1) {
    assert.ok(tabsLayout.includes(`name="${tabs[index]}"`), `missing tab ${tabs[index]}`);
    assert.ok(tabsLayout.includes(labels[index]), `missing accessible tab label for ${tabs[index]}`);
  }
});

test('learner-tab access uses the shared accessible panel while checking local profile state', () => {
  assert.match(tabsLayout, /state="loading"/);
  assert.match(tabsLayout, /state="error"/);
  assert.match(tabsLayout, /actionLabel="Try again"/);
  assert.doesNotMatch(tabsLayout, /ActivityIndicator/);
});
