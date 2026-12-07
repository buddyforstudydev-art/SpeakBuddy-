import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

function collectFiles(directory, relative = '') {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const nextRelative = relative ? relative + '/' + entry.name : entry.name;
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) return collectFiles(absolute, nextRelative);
    if (entry.isFile() && /\.(?:tsx|ts)$/.test(entry.name)) {
      return [{ relative: nextRelative, absolute }];
    }
    return [];
  });
}

const appRoot = fileURLToPath(new URL('../app/', import.meta.url));
const learnerRoutes = collectFiles(appRoot).filter((file) => !file.relative.startsWith('dev/'));
const forbiddenImport = /(?:\bfrom\s*|\bimport\s*\(\s*)['"](?:@\/data\/|(?:\.\.\/)+data\/|expo-sqlite|expo-notifications)[^'"]*['"]/;

test('all learner routes stay behind application facades and avoid direct persistence/native service imports', () => {
  const violations = [];
  for (const route of learnerRoutes) {
    const source = readFileSync(route.absolute, 'utf8');
    if (forbiddenImport.test(source)) violations.push(route.relative + ' imports a data, SQLite or notification module');
    if (/\b(?:Notifications|SQLite)\./.test(source)) violations.push(route.relative + ' calls a native persistence/notification API');
    if (/Linking\.openSettings\s*\(/.test(source)) violations.push(route.relative + ' calls native app settings directly');
    if (/\b(?:openDatabase|openDatabaseAsync|openDatabaseSync)\s*\(/.test(source)) {
      violations.push(route.relative + ' opens SQLite directly');
    }
  }
  assert.deepEqual(violations, [], 'Learner route boundary violations:\n' + violations.join('\n'));
});

test('developer storage QA is isolated to a development-only route', () => {
  const source = readFileSync(new URL('../app/dev/native-storage-check.tsx', import.meta.url), 'utf8');
  assert.match(source, /@\/data\/nativeStorageSelfTest/);
  assert.match(source, /__DEV__/);
  assert.match(source, /<Redirect/);
});

test('root notification routing is delegated to the application use case', () => {
  const root = readFileSync(new URL('../app/_layout.tsx', import.meta.url), 'utf8');
  const useCase = readFileSync(new URL('../src/application/localNotificationNavigation.ts', import.meta.url), 'utf8');
  assert.match(root, /subscribeToLocalNotificationNavigation/);
  assert.doesNotMatch(root, /expo-notifications|Notifications\./);
  assert.match(useCase, /interactionId/);
  assert.match(useCase, /destination !== 'learn'/);
  assert.match(useCase, /subscription\.remove\(\)/);
});

test('reminder system-settings action is delegated to the local reminder application service', () => {
  const screen = readFileSync(new URL('../app/reminders.tsx', import.meta.url), 'utf8');
  const service = readFileSync(new URL('../src/application/localReminders.ts', import.meta.url), 'utf8');
  assert.match(screen, /openLocalReminderSettings/);
  assert.doesNotMatch(screen, /Linking\.openSettings|\bLinking\b/);
  assert.match(service, /export async function openLocalReminderSettings/);
});

test('learner routes use typed application services for persisted local features', () => {
  const requiredImports = [
    ['../app/onboarding.tsx', /saveOnboardingDraft/, /completeOnboarding/],
    ['../app/diagnostic.tsx', /deferDiagnostic/],
    ['../app/(tabs)/me.tsx', /getLearnerProfilePresentation/],
    ['../app/profile.tsx', /getLearnerProfilePresentation/],
    ['../app/profile/edit.tsx', /updateLearnerPreferences/],
    ['../app/reminders.tsx', /getLocalReminderSnapshot/, /enableDailyReminder/, /disableDailyReminder/, /updateDailyReminderTime/],
    ['../app/settings/[section].tsx', /createLocalLearnerDataExport/, /deleteLocalLearnerData/],
    ['../app/(tabs)/progress.tsx', /getPracticeStreakSnapshot/, /claimWeeklyStreakRestDay/],
    ['../app/packs/index.tsx', /getPackAvailability/],
  ];

  for (const [path, ...patterns] of requiredImports) {
    const source = readFileSync(new URL(path, import.meta.url), 'utf8');
    for (const pattern of patterns) assert.match(source, pattern, path + ' is missing ' + pattern);
  }
});
