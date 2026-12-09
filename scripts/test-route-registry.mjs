import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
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
  ['/weekly-review', 'app/weekly-review.tsx', 'weekly-review'],
  ['/language', 'app/language/index.tsx', 'language/index'],
  ['/language/:worldId', 'app/language/[worldId].tsx', 'language/[worldId]'],
  ['/language/mission/:missionId', 'app/language/mission/[missionId].tsx', 'language/mission/[missionId]'],
  ['/language/mission/:missionId/words', 'app/language/mission/[missionId]/words.tsx', 'language/mission/[missionId]/words'],
  ['/language/mission/:missionId/grammar', 'app/language/mission/[missionId]/grammar.tsx', 'language/mission/[missionId]/grammar'],
  ['/language/mission/:missionId/phrases', 'app/language/mission/[missionId]/phrases.tsx', 'language/mission/[missionId]/phrases'],
  ['/language/mission/:missionId/practice', 'app/language/mission/[missionId]/practice.tsx', 'language/mission/[missionId]/practice'],
  ['/language/mission/:missionId/speak', 'app/language/mission/[missionId]/speak.tsx', 'language/mission/[missionId]/speak'],
  ['/language/mission/:missionId/retrieval', 'app/language/mission/[missionId]/retrieval.tsx', 'language/mission/[missionId]/retrieval'],
  ['/lesson/:lessonId', 'app/lesson/[lessonId].tsx', 'lesson/[lessonId]'],
  ['/lesson/player/:lessonId', 'app/lesson/player/[lessonId].tsx', 'lesson/player/[lessonId]'],
  ['/lesson/summary/:lessonId', 'app/lesson/summary/[lessonId].tsx', 'lesson/summary/[lessonId]'],
  ['/practice/free-talk', 'app/practice/free-talk.tsx', 'practice/free-talk'],
  ['/practice/role-play', 'app/practice/role-play.tsx', 'practice/role-play'],
  ['/practice/session', 'app/practice/session.tsx', 'practice/session'],
  ['/practice/summary', 'app/practice/summary.tsx', 'practice/summary'],
  ['/practice/grammar', 'app/practice/grammar.tsx', 'practice/grammar'],
  ['/practice/listening', 'app/practice/listening.tsx', 'practice/listening'],
  ['/practice/pronunciation', 'app/practice/pronunciation.tsx', 'practice/pronunciation'],
  ['/practice/debate', 'app/practice/debate.tsx', 'practice/debate'],
  ['/practice/group-discussion', 'app/practice/group-discussion.tsx', 'practice/group-discussion'],
  ['/word/:wordId', 'app/word/[wordId].tsx', 'word/[wordId]'],
  ['/words/review', 'app/words/review.tsx', 'words/review'],
  ['/progress/skill/:skillId', 'app/progress/skill/[skillId].tsx', 'progress/skill/[skillId]'],
  ['/profile', 'app/profile.tsx', 'profile'],
  ['/profile/edit', 'app/profile/edit.tsx', 'profile/edit'],
  ['/reminders', 'app/reminders.tsx', 'reminders'],
  ['/settings', 'app/settings/index.tsx', 'settings/index'],
  ['/settings/:section', 'app/settings/[section].tsx', 'settings/[section]'],
  ['/packs', 'app/packs/index.tsx', 'packs/index'],
  ['/dev/native-storage-check', 'app/dev/native-storage-check.tsx', 'dev/native-storage-check'],
  ['/dev/speech-capture-check', 'app/dev/speech-capture-check.tsx', 'dev/speech-capture-check'],
  ['/dev/diagnostic-preview', 'app/dev/diagnostic-preview.tsx', 'dev/diagnostic-preview'],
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

function collectScreenFiles(directory, prefix = '') {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const relative = prefix ? prefix + '/' + entry.name : entry.name;
    const absolute = join(directory, entry.name);

    if (entry.isDirectory()) return collectScreenFiles(absolute, relative);
    if (entry.isFile() && entry.name.endsWith('.tsx') && !entry.name.startsWith('_')) {
      return [{ relative, absolute }];
    }
    return [];
  });
}

function canonicalRoute(path) {
  const pathname = path.split(/[?#]/, 1)[0] ?? path;
  const segments = pathname
    .split('/')
    .filter(Boolean)
    .filter((segment) => !(segment.startsWith('(') && segment.endsWith(')')))
    .map((segment) => segment.startsWith(':') || /^\[.+\]$/.test(segment) ? ':id' : segment);

  return segments.length ? '/' + segments.join('/') : '/';
}

function routeFromScreenFile(relative) {
  let route = relative.replaceAll('\\', '/').replace(/\.tsx$/, '');
  if (route === 'index') return '/';
  if (route.endsWith('/index')) route = route.slice(0, -'/index'.length);
  return canonicalRoute('/' + route);
}

test('literal navigation destinations resolve to an Expo Router screen', () => {
  const appDirectory = fileURLToPath(new URL('../app/', import.meta.url));
  const screenFiles = collectScreenFiles(appDirectory);
  const availableRoutes = new Map(
    screenFiles.map((screen) => [routeFromScreenFile(screen.relative), screen.relative]),
  );
  const missing = [];

  const patterns = [
    {
      regex: /\brouter\.(?:push|replace|navigate)\(\s*(['"])(.*?)\1/g,
      target: (match) => match[2],
    },
    {
      regex: /\brouter\.(?:push|replace|navigate)\(\s*\x60([^\x60]*)\x60/g,
      target: (match) => match[1],
    },
    {
      regex: /<(?:Redirect|Link)\b[^>]*?\bhref=(['"])(.*?)\1/g,
      target: (match) => match[2],
    },
  ];

  for (const screen of screenFiles) {
    const content = readFileSync(screen.absolute, 'utf8');

    for (const pattern of patterns) {
      let match;
      while ((match = pattern.regex.exec(content)) !== null) {
        const rawTarget = pattern.target(match).replace(/\$\{[^}]+\}/g, ':id');
        if (!rawTarget.startsWith('/')) continue;

        const target = canonicalRoute(rawTarget);
        const targetSegments = target.split('/').filter(Boolean);
        const matchedRoute = [...availableRoutes.keys()].find((route) => {
          const routeSegments = route.split('/').filter(Boolean);
          return routeSegments.length === targetSegments.length &&
            routeSegments.every((segment, index) => segment === ':id' || segment === targetSegments[index]);
        });

        if (!matchedRoute) {
          missing.push(screen.relative + ': ' + pattern.target(match) + ' -> ' + target);
        }
      }
    }
  }

  assert.deepEqual(missing, [], 'Navigation targets without screen files:\n' + missing.join('\n'));
});
