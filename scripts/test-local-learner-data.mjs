import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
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
        return {
          createApplicationError: (descriptor) => Object.assign(new Error(descriptor.safeMessageKey), descriptor),
        };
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
    '../data/learnerProfileRepository': { loadLearnerProfile: async () => profile },
    '../data/lessonAttemptRepository': { iterateAllLessonAttempts: async function* () {} },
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
    iterateAttempts: async function* () {
      for (let i = 0; i < 65; i += 1) yield { ...attempt, attemptId: 'a-' + i };
    },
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
    '../data/learnerProfileRepository': { loadLearnerProfile: async () => profile },
    '../data/lessonAttemptRepository': { iterateAllLessonAttempts: async function* () { yield attempt; } },
    '../data/localReminderRepository': { getLocalReminderSettings: async () => reminder },
    '../data/streakRepository': { getStreakRecords: async () => streaks },
    './localReminders': {
      disableDailyReminder: async () => undefined,
      enableDailyReminder: async () => ({ status: 'enabled' }),
    },
    '../data/localLearnerDataRepository': { deleteAllLocalLearnerRecords: async () => undefined },
  });
  const service = app.createLocalLearnerDataService({
    getProfile: async () => profile, iterateAttempts: async function* () { yield attempt; },
    getReminderSettings: async () => reminder, getStreakRecords: async () => streaks,
    disableReminder: async () => undefined,
    enableReminder: async () => ({ status: 'enabled' }),
    deleteLearnerRecords: async () => undefined,
    now: () => new Date('2026-12-06T10:00:00.000Z'),
  });
  const { json } = await service.createExport();
  for (const forbidden of ['notification-secret', 'event-secret', 'attempt-private', 'audioUri', 'transcriptText', 'responseText']) {
    assert.equal(json.includes(forbidden), false);
  }
  assert.equal(json.includes('Speech transcripts and typed practice answers'), true);
  assert.equal(json.includes('Device-local session state'), true);
});

test('cancels the local reminder before deleting learner records', async () => {
  const calls = [];
  const app = compile('src/application/localLearnerData.ts', {
    '../data/learnerProfileRepository': { loadLearnerProfile: async () => null },
    '../data/lessonAttemptRepository': { iterateAllLessonAttempts: async function* () {} },
    '../data/localReminderRepository': { getLocalReminderSettings: async () => reminder },
    '../data/streakRepository': { getStreakRecords: async () => ({ activities: [], restDays: [] }) },
    './localReminders': {
      disableDailyReminder: async () => undefined,
      enableDailyReminder: async () => ({ status: 'enabled' }),
    },
    '../data/localLearnerDataRepository': { deleteAllLocalLearnerRecords: async () => undefined },
  });
  const service = app.createLocalLearnerDataService({
    getProfile: async () => null, iterateAttempts: async function* () {},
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
    '../data/learnerProfileRepository': { loadLearnerProfile: async () => null },
    '../data/lessonAttemptRepository': { iterateAllLessonAttempts: async function* () {} },
    '../data/localReminderRepository': { getLocalReminderSettings: async () => reminder },
    '../data/streakRepository': { getStreakRecords: async () => ({ activities: [], restDays: [] }) },
    './localReminders': {
      disableDailyReminder: async () => undefined,
      enableDailyReminder: async () => ({ status: 'enabled' }),
    },
    '../data/localLearnerDataRepository': { deleteAllLocalLearnerRecords: async () => undefined },
  });
  const service = app.createLocalLearnerDataService({
    getProfile: async () => null, iterateAttempts: async function* () {},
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
    '../data/learnerProfileRepository': { loadLearnerProfile: async () => null },
    '../data/lessonAttemptRepository': { iterateAllLessonAttempts: async function* () {} },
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
    iterateAttempts: async function* () {},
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
    '../data/learnerProfileRepository': { loadLearnerProfile: async () => null },
    '../data/lessonAttemptRepository': { iterateAllLessonAttempts: async function* () {} },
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
    iterateAttempts: async function* () {},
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

test('rejects over-limit local exports without reading or returning a partial history', async () => {
  let visitedAttemptCount = 0;
  const app = compile('src/application/localLearnerData.ts', {
    '../data/learnerProfileRepository': { loadLearnerProfile: async () => null },
    '../data/lessonAttemptRepository': { iterateAllLessonAttempts: async function* () {} },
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
    iterateAttempts: async function* () {
      for (let i = 0; i < 10000; i += 1) {
        visitedAttemptCount += 1;
        yield { ...attempt, lessonId: 'x'.repeat(300) + i };
      }
    },
    getReminderSettings: async () => reminder,
    getStreakRecords: async () => ({ activities: [], restDays: [] }),
    disableReminder: async () => undefined,
    enableReminder: async () => ({ status: 'enabled' }),
    deleteLearnerRecords: async () => undefined,
    now: () => new Date('2026-12-06T10:00:00.000Z'),
  });
  await assert.rejects(service.createExport(), (error) =>
    error.code === 'DATABASE_READ_FAILED' &&
    error.safeMessageKey === 'storage.localExportTooLarge' &&
    error.retryable === false);
  assert.ok(visitedAttemptCount < 10000, 'streaming must stop at the size budget rather than read the entire history');
});


test('a cursor failure never returns a partial local export', async () => {
  const originalError = new Error('Injected cursor read failure');
  const app = compile('src/application/localLearnerData.ts', {
    '../data/learnerProfileRepository': { loadLearnerProfile: async () => null },
    '../data/lessonAttemptRepository': { iterateAllLessonAttempts: async function* () { throw originalError; } },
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
    iterateAttempts: async function* () {
      yield attempt;
      throw originalError;
    },
    getReminderSettings: async () => reminder,
    getStreakRecords: async () => ({ activities: [], restDays: [] }),
    disableReminder: async () => undefined,
    enableReminder: async () => ({ status: 'enabled' }),
    deleteLearnerRecords: async () => undefined,
    now: () => new Date('2026-12-06T10:00:00.000Z'),
  });

  await assert.rejects(service.createExport(), (error) => error === originalError);
});

test('settings UI explains the typed export-size failure and avoids raw storage errors', () => {
  const screen = readFileSync(new URL('../app/settings/[section].tsx', import.meta.url), 'utf8');
  assert.match(screen, /isApplicationError\(error\)/);
  assert.match(screen, /storage\.localExportTooLarge/);
  assert.match(screen, /No records were omitted or changed/);
  assert.match(screen, /The local export could not be prepared/);
});

test('learner-data deletion deliberately preserves the device-local session marker', () => {
  const repository = readFileSync(new URL('../src/data/localLearnerDataRepository.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(repository, /DELETE FROM local_learner_session/);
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


test('learner-data deletion rolls back every table when an intermediate delete fails', async () => {
  const database = new DatabaseSync(':memory:');
  try {
    database.exec(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE learner_profile (learner_id INTEGER PRIMARY KEY);
      CREATE TABLE lesson_attempts (attempt_id TEXT PRIMARY KEY);
      CREATE TABLE lesson_attempt_events (
        event_id TEXT PRIMARY KEY,
        attempt_id TEXT NOT NULL REFERENCES lesson_attempts(attempt_id)
      );
      CREATE TABLE streak_activity_events (event_id TEXT PRIMARY KEY);
      CREATE TABLE streak_rest_days (rest_day_id TEXT PRIMARY KEY);
      CREATE TABLE local_reminder_settings (reminder_id INTEGER PRIMARY KEY);
      CREATE TABLE local_appearance_settings (setting_id INTEGER PRIMARY KEY, color_scheme TEXT NOT NULL);
      INSERT INTO learner_profile (learner_id) VALUES (1);
      INSERT INTO lesson_attempts (attempt_id) VALUES ('attempt-1');
      INSERT INTO lesson_attempt_events (event_id, attempt_id) VALUES ('event-1', 'attempt-1');
      INSERT INTO streak_activity_events (event_id) VALUES ('streak-1');
      INSERT INTO streak_rest_days (rest_day_id) VALUES ('rest-1');
      INSERT INTO local_reminder_settings (reminder_id) VALUES (1);
      INSERT INTO local_appearance_settings (setting_id, color_scheme) VALUES (1, 'dark');
      CREATE TRIGGER fail_rest_day_delete
      BEFORE DELETE ON streak_rest_days
      BEGIN
        SELECT RAISE(ABORT, 'injected rest-day delete failure');
      END;
    `);

    const fakeDatabase = {
      async withTransactionAsync(operation) {
        database.exec('BEGIN IMMEDIATE');
        try {
          await operation();
          database.exec('COMMIT');
        } catch (error) {
          database.exec('ROLLBACK');
          throw error;
        }
      },
      async runAsync(sql) {
        database.prepare(sql).run();
      },
    };
    const repositoryModule = compile('src/data/localLearnerDataRepository.ts', {
      './database': { getDatabase: async () => fakeDatabase },
    });
    const repository = repositoryModule.createLocalLearnerDataRepository(async () => fakeDatabase);

    await assert.rejects(repository.deleteAllLearnerRecords(), /injected rest-day delete failure/);
    for (const table of [
      'learner_profile',
      'lesson_attempts',
      'lesson_attempt_events',
      'streak_activity_events',
      'streak_rest_days',
      'local_reminder_settings',
    ]) {
      assert.equal(
        database.prepare('SELECT COUNT(*) AS count FROM ' + table).get().count,
        1,
        table + ' must remain unchanged after rollback',
      );
    }
    assert.equal(
      database.prepare('SELECT color_scheme FROM local_appearance_settings WHERE setting_id = 1').get().color_scheme,
      'dark',
      'application appearance remains outside learner-data deletion',
    );

    database.exec('DROP TRIGGER fail_rest_day_delete');
    await repository.deleteAllLearnerRecords();
    for (const table of [
      'learner_profile',
      'lesson_attempts',
      'lesson_attempt_events',
      'streak_activity_events',
      'streak_rest_days',
      'local_reminder_settings',
    ]) {
      assert.equal(database.prepare('SELECT COUNT(*) AS count FROM ' + table).get().count, 0);
    }
    assert.equal(database.prepare('SELECT COUNT(*) AS count FROM local_appearance_settings').get().count, 1);
  } finally {
    database.close();
  }
});

test('privacy controls review export contents and require explicit destructive deletion', () => {
  const screen = readFileSync(new URL('../app/settings/[section].tsx', import.meta.url), 'utf8');
  assert.match(screen, /Review your local data export/);
  assert.match(screen, /Open share sheet/);
  assert.match(screen, /Delete all local learner data/);
  assert.match(screen, /confirmVariant="danger"/);
  assert.match(screen, /Keep my data/);
  assert.match(screen, /AppDialog/);
  assert.match(screen, /Share\.share/);
  assert.match(screen, /router\.replace\('\/welcome'\)/);
});


test('concurrent delete requests share one destructive operation', async () => {
  const calls = [];
  let releaseDelete;
  let signalDeleteStarted;
  const deleteGate = new Promise((resolve) => { releaseDelete = resolve; });
  const deleteStarted = new Promise((resolve) => { signalDeleteStarted = resolve; });
  const app = compile('src/application/localLearnerData.ts', {
    '../data/learnerProfileRepository': { loadLearnerProfile: async () => null },
    '../data/lessonAttemptRepository': { iterateAllLessonAttempts: async function* () {} },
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
    iterateAttempts: async function* () {},
    getReminderSettings: async () => reminder,
    getStreakRecords: async () => ({ activities: [], restDays: [] }),
    disableReminder: async () => { calls.push('disable-reminder'); },
    enableReminder: async () => ({ status: 'enabled' }),
    deleteLearnerRecords: async () => {
      calls.push('delete-records');
      signalDeleteStarted();
      await deleteGate;
    },
    now: () => new Date('2026-12-06T10:00:00.000Z'),
  });

  const first = service.deleteLearnerData();
  const second = service.deleteLearnerData();
  assert.equal(first, second, 'concurrent callers should share the same destructive operation');
  await deleteStarted;
  assert.deepEqual(calls, ['disable-reminder', 'delete-records']);
  releaseDelete();
  await Promise.all([first, second]);
  assert.deepEqual(calls, ['disable-reminder', 'delete-records']);
});

test('a rejected deletion releases the single-flight guard for a later retry', async () => {
  let deleteCalls = 0;
  const app = compile('src/application/localLearnerData.ts', {
    '../data/learnerProfileRepository': { loadLearnerProfile: async () => null },
    '../data/lessonAttemptRepository': { iterateAllLessonAttempts: async function* () {} },
    '../data/localReminderRepository': { getLocalReminderSettings: async () => ({ ...reminder, enabled: false }) },
    '../data/streakRepository': { getStreakRecords: async () => ({ activities: [], restDays: [] }) },
    './localReminders': {
      disableDailyReminder: async () => undefined,
      enableDailyReminder: async () => ({ status: 'enabled' }),
    },
    '../data/localLearnerDataRepository': { deleteAllLocalLearnerRecords: async () => undefined },
  });
  const service = app.createLocalLearnerDataService({
    getProfile: async () => null,
    iterateAttempts: async function* () {},
    getReminderSettings: async () => ({ ...reminder, enabled: false }),
    getStreakRecords: async () => ({ activities: [], restDays: [] }),
    disableReminder: async () => undefined,
    enableReminder: async () => ({ status: 'enabled' }),
    deleteLearnerRecords: async () => {
      deleteCalls += 1;
      if (deleteCalls === 1) throw new Error('temporary delete failure');
    },
    now: () => new Date('2026-12-06T10:00:00.000Z'),
  });

  await assert.rejects(service.deleteLearnerData(), /temporary delete failure/);
  await service.deleteLearnerData();
  assert.equal(deleteCalls, 2);
});


test('export executes every category read and the history cursor on one snapshot connection', async () => {
  const transaction = { marker: 'exclusive-export-transaction' };
  const events = [];
  const dependencies = {
    getProfile: async (database) => {
      assert.equal(database, transaction);
      events.push('profile');
      return profile;
    },
    getReminderSettings: async (database) => {
      assert.equal(database, transaction);
      events.push('reminder');
      return reminder;
    },
    getStreakRecords: async (database) => {
      assert.equal(database, transaction);
      events.push('streaks');
      return streaks;
    },
    iterateAttempts: async function* (database) {
      assert.equal(database, transaction);
      events.push('attempts');
      yield attempt;
    },
    withReadSnapshot: async (read) => {
      events.push('snapshot-begin');
      const value = await read(transaction);
      events.push('snapshot-commit');
      return value;
    },
    disableReminder: async () => undefined,
    enableReminder: async () => ({ status: 'enabled' }),
    deleteLearnerRecords: async () => undefined,
    now: () => new Date('2026-12-06T10:00:00.000Z'),
  };
  const module = compile('src/application/localLearnerData.ts', {
    '../data/learnerProfileRepository': { loadLearnerProfile: async () => profile },
    '../data/lessonAttemptRepository': { iterateAllLessonAttempts: async function* () {} },
    '../data/localReminderRepository': { getLocalReminderSettings: async () => reminder },
    '../data/streakRepository': { getStreakRecords: async () => streaks },
    './localReminders': {
      disableDailyReminder: async () => undefined,
      enableDailyReminder: async () => ({ status: 'enabled' }),
    },
    '../data/localLearnerDataRepository': {
      deleteAllLocalLearnerRecords: async () => undefined,
      withLocalLearnerDataReadSnapshot: async (read) => read(transaction),
    },
  });
  const service = module.createLocalLearnerDataService(dependencies);
  const exported = await service.createExport();

  assert.deepEqual(events, [
    'snapshot-begin',
    'profile',
    'reminder',
    'streaks',
    'attempts',
    'snapshot-commit',
  ]);
  assert.equal(JSON.parse(exported.json).lessonHistory.length, 1);
});

test('local learner-data repository uses Expo exclusive transaction and returns the read result', async () => {
  const transaction = { marker: 'transaction-connection' };
  let exclusiveCalls = 0;
  let normalCalls = 0;
  const database = {
    async withExclusiveTransactionAsync(operation) {
      exclusiveCalls += 1;
      await operation(transaction);
    },
    async withTransactionAsync() {
      normalCalls += 1;
      throw new Error('Non-exclusive transaction must not be used');
    },
  };
  const module = compile('src/data/localLearnerDataRepository.ts', {
    './database': { getDatabase: async () => database },
  });
  const repository = module.createLocalLearnerDataRepository(async () => database);
  const value = await repository.withReadSnapshot(async (connection) => {
    assert.equal(connection, transaction);
    return { count: 17 };
  });

  assert.deepEqual(value, { count: 17 });
  assert.equal(exclusiveCalls, 1);
  assert.equal(normalCalls, 0);
});

test('local learner-data export fails safely when an exclusive snapshot is unavailable', async () => {
  const database = {
    async withTransactionAsync() {
      throw new Error('A non-exclusive fallback must not be attempted');
    },
  };
  const module = compile('src/data/localLearnerDataRepository.ts', {
    './database': { getDatabase: async () => database },
  });
  const repository = module.createLocalLearnerDataRepository(async () => database);

  await assert.rejects(
    repository.withReadSnapshot(async () => 'must not run'),
    (error) =>
      error.code === 'DATABASE_READ_FAILED' &&
      error.safeMessageKey === 'storage.localExportSnapshotUnavailable' &&
      error.retryable === false,
  );
});

test('exclusive snapshot failures never return a partially collected export', async () => {
  const snapshotError = new Error('Injected snapshot transaction failure');
  const module = compile('src/application/localLearnerData.ts', {
    '../data/learnerProfileRepository': { loadLearnerProfile: async () => profile },
    '../data/lessonAttemptRepository': { iterateAllLessonAttempts: async function* () { yield attempt; } },
    '../data/localReminderRepository': { getLocalReminderSettings: async () => reminder },
    '../data/streakRepository': { getStreakRecords: async () => streaks },
    './localReminders': {
      disableDailyReminder: async () => undefined,
      enableDailyReminder: async () => ({ status: 'enabled' }),
    },
    '../data/localLearnerDataRepository': {
      deleteAllLocalLearnerRecords: async () => undefined,
      withLocalLearnerDataReadSnapshot: async (read) => {
        await read({ marker: 'transaction' });
        throw snapshotError;
      },
    },
  });
  const service = module.createLocalLearnerDataService({
    getProfile: async () => profile,
    getReminderSettings: async () => reminder,
    getStreakRecords: async () => streaks,
    iterateAttempts: async function* () { yield attempt; },
    withReadSnapshot: async (read) => {
      await read({ marker: 'transaction' });
      throw snapshotError;
    },
    disableReminder: async () => undefined,
    enableReminder: async () => ({ status: 'enabled' }),
    deleteLearnerRecords: async () => undefined,
    now: () => new Date('2026-12-06T10:00:00.000Z'),
  });

  await assert.rejects(service.createExport(), (error) => error === snapshotError);
});

test('exclusive export snapshots are serialized on one repository instance', async () => {
  let active = 0;
  let maximumActive = 0;
  let releaseFirst;
  let signalFirstStarted;
  const gate = new Promise((resolve) => { releaseFirst = resolve; });
  const firstStarted = new Promise((resolve) => { signalFirstStarted = resolve; });
  const database = {
    async withExclusiveTransactionAsync(operation) {
      active += 1;
      maximumActive = Math.max(maximumActive, active);
      const current = active;
      if (current === 1) signalFirstStarted();
      await operation({ current });
      if (current === 1) await gate;
      active -= 1;
    },
  };
  const module = compile('src/data/localLearnerDataRepository.ts', {
    './database': { getDatabase: async () => database },
  });
  const repository = module.createLocalLearnerDataRepository(async () => database);
  const first = repository.withReadSnapshot(async (transaction) => transaction.current);
  const second = repository.withReadSnapshot(async (transaction) => transaction.current);
  await firstStarted;
  assert.equal(maximumActive, 1);
  releaseFirst();
  assert.deepEqual(await Promise.all([first, second]), [1, 1]);
  assert.equal(maximumActive, 1);
});
