import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

function compile(path, dependencies = {}) {
  const source = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  runInNewContext(compiled.outputText, {
    exports: module.exports, module,
    require: (specifier) => {
      if (Object.hasOwn(dependencies, specifier)) return dependencies[specifier];
      if (specifier === '../domain/applicationError') {
        return { createApplicationError: (descriptor) => ({ ...descriptor }) };
      }
      throw new Error('Unexpected import: ' + specifier);
    },
    Date, Map, Set, String, JSON, Error, RangeError,
  });
  return module.exports;
}

const profile = {
  draft: {
    goal: 'conversation', goalDetail: 'Speak with customers', deadline: 'six_months',
    dailyMinutes: 15, nativeLanguage: { code: 'hi', name: 'Hindi' }, speakingComfort: 'beginner',
  },
  onboardingCompleted: true, diagnosticStatus: 'deferred',
};
const attempt = {
  attemptId: 'attempt-private', lessonId: 'lesson-greetings', lessonVersion: 'preview-v1',
  status: 'completed', startedAt: '2026-12-05T10:00:00.000Z', lastEventAt: '2026-12-05T10:10:00.000Z',
  activities: [
    { activityId: 'intro', required: true, status: 'completed' },
    { activityId: 'optional-extra', required: false, status: 'skipped' },
  ],
};
const reminder = { enabled: true, hour: 19, minute: 0, notificationId: 'notification-secret' };
const streaks = {
  activities: [
    { eventId: 'event-secret', localDate: '2026-12-05', timeZone: 'Asia/Kolkata', kind: 'lesson_activity', sourceId: 'attempt-private' },
  ],
  restDays: [
    { localDate: '2026-12-04', isoWeek: '2026-W49', timeZone: 'Asia/Kolkata', claimedAt: '2026-12-05T08:00:00.000Z' },
  ],
};

test('exports every local learner category as versioned JSON', async () => {
  const app = compile('src/application/localLearnerData.ts', {
    './learnerProfile': { getLearnerProfile: async () => profile },
    '../data/lessonAttemptRepository': { listAllLessonAttempts: async () => [] },
    '../data/localReminderRepository': { getLocalReminderSettings: async () => reminder },
    '../data/streakRepository': { getStreakRecords: async () => streaks },
    './localReminders': {
      disableDailyReminder: async () => undefined,
      enableDailyReminder: async () => ({ status: 'enabled' }),
    },
    '../data/localLearnerDataRepository': { deleteAllLocalLearnerRecords: async () => undefined },
  });
  const service = app.createLocalLearnerDataService({
    getProfile: async () => profile,
    listAttempts: async () => Array.from({ length: 65 }, (_, i) => ({ ...attempt, attemptId: 'a-' + i })),
    getReminderSettings: async () => reminder,
    getStreakRecords: async () => streaks,
    disableReminder: async () => undefined,
    enableReminder: async () => ({ status: 'enabled' }),
    deleteLearnerRecords: async () => undefined,
    now: () => new Date('2026-12-06T10:00:00.000Z'),
  });
  const result = await service.createExport();
  const json = JSON.parse(result.json);
  assert.equal(json.exportSchemaVersion, 1);
  assert.equal(json.product, 'SpeakBuddy');
  assert.equal(json.lessonHistory.length, 65);
  assert.equal(json.learnerProfile.goal, 'conversation');
  assert.equal(result.preview.lessonAttemptCount, 65);
  assert.equal(result.preview.practiceDayCount, 1);
  assert.equal(result.preview.protectedRestDayCount, 1);
  assert.equal(result.preview.reminderTime, '19:00');
});

test('export allowlists fields and excludes internal IDs, audio references and response content', async () => {
  const app = compile('src/application/localLearnerData.ts', {
    './learnerProfile': { getLearnerProfile: async () => profile },
    '../data/lessonAttemptRepository': { listAllLessonAttempts: async () => [attempt] },
    '../data/localReminderRepository': { getLocalReminderSettings: async () => reminder },
    '../data/streakRepository': { getStreakRecords: async () => streaks },
    './localReminders': {
      disableDailyReminder: async () => undefined,
      enableDailyReminder: async () => ({ status: 'enabled' }),
    },
    '../data/localLearnerDataRepository': { deleteAllLocalLearnerRecords: async () => undefined },
  });
  const service = app.createLocalLearnerDataService({
    getProfile: async () => profile, listAttempts: async () => [attempt],
    getReminderSettings: async () => reminder, getStreakRecords: async () => streaks,
    disableReminder: async () => undefined, deleteLearnerRecords: async () => undefined,
    now: () => new Date('2026-12-06T10:00:00.000Z'),
  });
  const { json } = await service.createExport();
  for (const forbidden of ['notification-secret', 'event-secret', 'attempt-private', 'audioUri', 'transcriptText', 'responseText']) {
    assert.equal(json.includes(forbidden), false);
  }
  assert.equal(json.includes('Speech transcripts and typed practice answers'), true);
});

test('cancels the local reminder before deleting learner records', async () => {
  const calls = [];
  const app = compile('src/application/localLearnerData.ts', {
    './learnerProfile': { getLearnerProfile: async () => null },
    '../data/lessonAttemptRepository': { listAllLessonAttempts: async () => [] },
    '../data/localReminderRepository': { getLocalReminderSettings: async () => reminder },
    '../data/streakRepository': { getStreakRecords: async () => ({ activities: [], restDays: [] }) },
    './localReminders': {
      disableDailyReminder: async () => undefined,
      enableDailyReminder: async () => ({ status: 'enabled' }),
    },
    '../data/localLearnerDataRepository': { deleteAllLocalLearnerRecords: async () => undefined },
  });
  const service = app.createLocalLearnerDataService({
    getProfile: async () => null, listAttempts: async () => [],
    getReminderSettings: async () => reminder, getStreakRecords: async () => ({ activities: [], restDays: [] }),
    disableReminder: async () => { calls.push('cancel-reminder'); },
    enableReminder: async () => ({ status: 'enabled' }),
    deleteLearnerRecords: async () => { calls.push('delete-records'); },
    now: () => new Date('2026-12-06T10:00:00.000Z'),
  });
  await service.deleteLearnerData();
  assert.deepEqual(calls, ['cancel-reminder', 'delete-records']);
});

test('does not clear data when notification cancellation fails', async () => {
  const calls = [];
  const app = compile('src/application/localLearnerData.ts', {
    './learnerProfile': { getLearnerProfile: async () => null },
    '../data/lessonAttemptRepository': { listAllLessonAttempts: async () => [] },
    '../data/localReminderRepository': { getLocalReminderSettings: async () => reminder },
    '../data/streakRepository': { getStreakRecords: async () => ({ activities: [], restDays: [] }) },
    './localReminders': {
      disableDailyReminder: async () => undefined,
      enableDailyReminder: async () => ({ status: 'enabled' }),
    },
    '../data/localLearnerDataRepository': { deleteAllLocalLearnerRecords: async () => undefined },
  });
  const service = app.createLocalLearnerDataService({
    getProfile: async () => null, listAttempts: async () => [],
    getReminderSettings: async () => reminder, getStreakRecords: async () => ({ activities: [], restDays: [] }),
    disableReminder: async () => { throw new Error('Notification cancellation failed'); },
    enableReminder: async () => { calls.push('restore-reminder'); return { status: 'enabled' }; },
    deleteLearnerRecords: async () => { calls.push('delete-records'); },
    now: () => new Date('2026-12-06T10:00:00.000Z'),
  });
  await assert.rejects(service.deleteLearnerData(), /Notification cancellation failed/);
  assert.deepEqual(calls, ['restore-reminder']);
});


test('restores a previously enabled reminder when the learner-data delete transaction fails', async () => {
  const calls = [];
  let savedReminder = { ...reminder };
  const app = compile('src/application/localLearnerData.ts', {
    './learnerProfile': { getLearnerProfile: async () => null },
    '../data/lessonAttemptRepository': { listAllLessonAttempts: async () => [] },
    '../data/localReminderRepository': { getLocalReminderSettings: async () => reminder },
    '../data/streakRepository': { getStreakRecords: async () => ({ activities: [], restDays: [] }) },
    './localReminders': {
      disableDailyReminder: async () => undefined,
      enableDailyReminder: async () => ({ status: 'enabled' }),
    },
    '../data/localLearnerDataRepository': { deleteAllLocalLearnerRecords: async () => undefined },
  });
  const service = app.createLocalLearnerDataService({
    getProfile: async () => null,
    listAttempts: async () => [],
    getReminderSettings: async () => ({ ...savedReminder }),
    getStreakRecords: async () => ({ activities: [], restDays: [] }),
    disableReminder: async () => {
      calls.push('disable-reminder');
      savedReminder = { ...savedReminder, enabled: false, notificationId: null };
    },
    enableReminder: async () => {
      calls.push('restore-reminder');
      savedReminder = { ...savedReminder, enabled: true, notificationId: 'restored-notification' };
      return { status: 'enabled' };
    },
    deleteLearnerRecords: async () => {
      calls.push('delete-records');
      throw new Error('Synthetic SQLite delete failure');
    },
    now: () => new Date('2026-12-06T10:00:00.000Z'),
  });

  await assert.rejects(service.deleteLearnerData(), /Synthetic SQLite delete failure/);
  assert.deepEqual(calls, ['disable-reminder', 'delete-records', 'restore-reminder']);
  assert.equal(savedReminder.enabled, true);
  assert.equal(savedReminder.notificationId, 'restored-notification');
});

test('surfaces a typed recovery error when a previously enabled reminder cannot be restored after deletion failure', async () => {
  const calls = [];
  const app = compile('src/application/localLearnerData.ts', {
    './learnerProfile': { getLearnerProfile: async () => null },
    '../data/lessonAttemptRepository': { listAllLessonAttempts: async () => [] },
    '../data/localReminderRepository': { getLocalReminderSettings: async () => reminder },
    '../data/streakRepository': { getStreakRecords: async () => ({ activities: [], restDays: [] }) },
    './localReminders': {
      disableDailyReminder: async () => undefined,
      enableDailyReminder: async () => ({ status: 'permission-denied', canAskAgain: false }),
    },
    '../data/localLearnerDataRepository': { deleteAllLocalLearnerRecords: async () => undefined },
  });
  const service = app.createLocalLearnerDataService({
    getProfile: async () => null,
    listAttempts: async () => [],
    getReminderSettings: async () => reminder,
    getStreakRecords: async () => ({ activities: [], restDays: [] }),
    disableReminder: async () => { calls.push('disable-reminder'); },
    enableReminder: async () => {
      calls.push('restore-reminder');
      return { status: 'permission-denied', canAskAgain: false };
    },
    deleteLearnerRecords: async () => {
      calls.push('delete-records');
      throw new Error('Synthetic SQLite delete failure');
    },
    now: () => new Date('2026-12-06T10:00:00.000Z'),
  });

  await assert.rejects(service.deleteLearnerData(), (error) =>
    error.code === 'DATABASE_WRITE_FAILED' &&
    error.category === 'database' &&
    error.retryable === true &&
    error.safeMessageKey === 'storage.learnerDataDeleteReminderReconciliationFailed');
  assert.deepEqual(calls, ['disable-reminder', 'delete-records', 'restore-reminder']);
});

test('rejects local exports larger than the native share-sheet payload limit', async () => {
  const app = compile('src/application/localLearnerData.ts', {
    './learnerProfile': { getLearnerProfile: async () => null },
    '../data/lessonAttemptRepository': { listAllLessonAttempts: async () => [] },
    '../data/localReminderRepository': { getLocalReminderSettings: async () => reminder },
    '../data/streakRepository': { getStreakRecords: async () => ({ activities: [], restDays: [] }) },
    './localReminders': {
      disableDailyReminder: async () => undefined,
      enableDailyReminder: async () => ({ status: 'enabled' }),
    },
    '../data/localLearnerDataRepository': { deleteAllLocalLearnerRecords: async () => undefined },
  });
  const service = app.createLocalLearnerDataService({
    getProfile: async () => null,
    listAttempts: async () => Array.from({ length: 10000 }, (_, i) => ({ ...attempt, lessonId: 'x'.repeat(300) + i })),
    getReminderSettings: async () => reminder,
    getStreakRecords: async () => ({ activities: [], restDays: [] }),
    disableReminder: async () => undefined,
    enableReminder: async () => ({ status: 'enabled' }),
    deleteLearnerRecords: async () => undefined,
    now: () => new Date('2026-12-06T10:00:00.000Z'),
  });
  await assert.rejects(service.createExport(), /too large/);
});

test('deletes only learner-owned rows in a single SQLite transaction', async () => {
  const calls = [];
  let inTransaction = false;
  const database = {
    async withTransactionAsync(callback) {
      inTransaction = true;
      try { await callback(); } finally { inTransaction = false; }
    },
    async runAsync(sql) { assert.equal(inTransaction, true); calls.push(sql); },
  };
  const repository = compile('src/data/localLearnerDataRepository.ts', {
    './database': { getDatabase: async () => database },
  });
  const service = repository.createLocalLearnerDataRepository(async () => database);
  await service.deleteAllLearnerRecords();
  assert.equal(calls.length, 6);
  for (const table of ['lesson_attempt_events', 'lesson_attempts', 'streak_activity_events', 'streak_rest_days', 'local_reminder_settings', 'learner_profile']) {
    assert.equal(calls.some((sql) => sql.includes('DELETE FROM ' + table)), true);
  }
});

test('privacy controls review export contents and require explicit destructive deletion', () => {
  const screen = readFileSync(new URL('../app/settings/[section].tsx', import.meta.url), 'utf8');
  assert.match(screen, /Review your local data export/);
  assert.match(screen, /Open share sheet/);
  assert.match(screen, /Delete all local learner data/);
  assert.match(screen, /style: 'destructive'/);
  assert.match(screen, /Share\.share/);
  assert.match(screen, /router\.replace\('\/welcome'\)/);
});
