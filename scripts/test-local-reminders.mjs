import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

function compileModule(path, dependencies = {}) {
  const source = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  runInNewContext(compiled.outputText, {
    exports: module.exports, module,
    require: (specifier) => {
      if (Object.hasOwn(dependencies, specifier)) return dependencies[specifier];
      throw new Error('Unexpected import: ' + specifier);
    },
  });
  return module.exports;
}

const domain = compileModule('src/domain/localReminder.ts');
const repositoryModule = compileModule('src/data/localReminderRepository.ts', {
  '../domain/applicationError': { createApplicationError: (value) => ({ ...value }) },
  '../domain/localReminder': domain,
  './database': { getDatabase: async () => { throw new Error('Use injected database.'); } },
});

function createDatabase(row = null) {
  const calls = [];
  return {
    calls,
    async getFirstAsync(sql) { calls.push({ kind: 'read', sql }); return row; },
    async runAsync(sql, ...params) { calls.push({ kind: 'write', sql, params }); },
  };
}

function harness({ initial = { enabled: false, hour: 19, minute: 0, notificationId: null }, permission = { state: 'granted', canAskAgain: true }, supported = true, scheduled = [], failSave = false, failSaveCount = 0, beforeSchedule = async () => {}, beforeCancel = async () => {} } = {}) {
  let saved = { ...initial };
  let currentPermission = { ...permission };
  let saveFailuresRemaining = failSave ? Number.POSITIVE_INFINITY : failSaveCount;
  const operations = [];
  const scheduledIds = new Set(scheduled);
  let nextId = 1;
  const repository = {
    async getSettings() { operations.push('read'); return { ...saved }; },
    async saveSettings(value) {
      operations.push('save');
      if (saveFailuresRemaining > 0) {
        if (Number.isFinite(saveFailuresRemaining)) saveFailuresRemaining -= 1;
        throw new Error('synthetic database failure');
      }
      saved = { ...value };
    },
  };
  const scheduler = {
    isSupported: () => supported,
    async getPermission() { operations.push('permission-read'); return { ...currentPermission }; },
    async requestPermission() { operations.push('permission-request'); return { ...currentPermission }; },
    async schedule(hour, minute) {
      await beforeSchedule(hour, minute);
      const id = 'scheduled-' + nextId++;
      operations.push(`schedule:${hour}:${minute}:${id}`);
      scheduledIds.add(id);
      return id;
    },
    async isScheduled(id) { return scheduledIds.has(id); },
    async cancel(id) { await beforeCancel(id); operations.push('cancel:' + id); scheduledIds.delete(id); },
    async openAppSettings() { operations.push('open-app-settings'); },
  };
  const module = compileModule('src/application/localReminders.ts', {
    '@/domain/applicationError': { createApplicationError: (descriptor) => ({ ...descriptor }) },
    '@/domain/localReminder': domain,
    '@/data/localReminderRepository': {
      getLocalReminderSettings: async () => ({ ...saved }),
      saveLocalReminderSettings: async (value) => { saved = { ...value }; },
    },
    '@/data/localNotificationScheduler': { localNotificationScheduler: scheduler },
  });
  return {
    service: module.createLocalReminderService(repository, scheduler),
    openSettings: module.openLocalReminderSettings,
    operations,
    getSaved: () => ({ ...saved }), getScheduled: () => [...scheduledIds],
    allowSave: () => { saveFailuresRemaining = 0; },
  };
}

test('validates reminder time boundaries and formats local 12-hour time', () => {
  assert.equal(domain.isValidReminderTime({ hour: 0, minute: 0 }), true);
  assert.equal(domain.isValidReminderTime({ hour: 23, minute: 59 }), true);
  assert.equal(domain.isValidReminderTime({ hour: 24, minute: 0 }), false);
  assert.equal(domain.isValidReminderTime({ hour: 9, minute: 60 }), false);
  assert.equal(domain.formatReminderTime({ hour: 19, minute: 0 }), '7:00 PM');
  assert.equal(domain.formatReminderTime({ hour: 0, minute: 5 }), '12:05 AM');
});

test('defaults to reminders off and does not write on first read', async () => {
  const database = createDatabase();
  const repository = repositoryModule.createLocalReminderRepository(async () => database);
  const state = await repository.getSettings();
  assert.equal(state.enabled, false);
  assert.equal(state.hour, 19);
  assert.equal(state.notificationId, null);
  assert.equal(database.calls.filter((item) => item.kind === 'write').length, 0);
});

test('rejects malformed persisted reminder rows without modifying SQLite', async () => {
  const rows = [
    { enabled: 1, hour: 25, minute: 0, notification_id: 'id' },
    { enabled: 1, hour: 8, minute: 60, notification_id: 'id' },
    { enabled: true, hour: 8, minute: 0, notification_id: 'id' },
    { enabled: 0, hour: 8, minute: 0, notification_id: 'orphan' },
    { enabled: 1, hour: 8, minute: 0, notification_id: null },
    { enabled: 1, hour: 8, minute: 0, notification_id: 'id', extra: true },
  ];
  for (const row of rows) {
    const database = createDatabase(row);
    const repository = repositoryModule.createLocalReminderRepository(async () => database);
    await assert.rejects(repository.getSettings(), (error) => {
      assert.equal(error.code, 'DATABASE_CORRUPT');
      assert.equal(error.retryable, false);
      assert.equal(error.context.feature, 'settings');
      return true;
    });
    assert.equal(database.calls.filter((item) => item.kind === 'write').length, 0);
  }
});

test('upserts exactly the local reminder fields and timestamp', async () => {
  const database = createDatabase();
  const repository = repositoryModule.createLocalReminderRepository(async () => database);
  await repository.saveSettings({ enabled: true, hour: 8, minute: 15, notificationId: 'schedule-id' });
  const write = database.calls.find((item) => item.kind === 'write');
  assert.match(write.sql, /INSERT INTO local_reminder_settings/);
  assert.match(write.sql, /ON CONFLICT\(reminder_id\) DO UPDATE/);
  assert.equal(write.params[0], 1);
  assert.equal(write.params[1], 8);
  assert.equal(write.params[2], 15);
  assert.equal(write.params[3], 'schedule-id');
  assert.equal(typeof write.params[4], 'string');
});

test('permission denial does not save or schedule a reminder', async () => {
  const app = harness({ permission: { state: 'denied', canAskAgain: false } });
  const result = await app.service.enable();
  assert.equal(result.status, 'permission-denied');
  assert.equal(result.canAskAgain, false);
  assert.equal(app.getSaved().enabled, false);
  assert.equal(app.getScheduled().length, 0);
  assert.equal(app.operations.includes('save'), false);
});

test('enable asks permission on demand, then schedules and persists one reminder', async () => {
  const app = harness();
  const result = await app.service.enable();
  assert.equal(result.status, 'enabled');
  assert.equal(app.getSaved().enabled, true);
  assert.equal(app.getSaved().notificationId, 'scheduled-1');
  assert.equal(app.getScheduled().length, 1);
  assert.ok(app.operations.indexOf('permission-request') < app.operations.findIndex((item) => item.startsWith('schedule:')));
  assert.ok(app.operations.findIndex((item) => item.startsWith('schedule:')) < app.operations.indexOf('save'));
});

test('an already scheduled reminder is enabled idempotently', async () => {
  const app = harness({
    initial: { enabled: true, hour: 8, minute: 0, notificationId: 'present' },
    scheduled: ['present'],
  });
  await app.service.enable();
  assert.equal(app.operations.filter((item) => item.startsWith('schedule:')).length, 0);
  assert.equal(app.getScheduled().length, 1);
});

test('time changes save the replacement before cancelling the old schedule', async () => {
  const app = harness({
    initial: { enabled: true, hour: 19, minute: 0, notificationId: 'old' }, scheduled: ['old'],
  });
  const result = await app.service.updateTime({ hour: 20, minute: 15 });
  assert.equal(result.status, 'updated');
  assert.equal(app.getSaved().hour, 20);
  assert.equal(app.getSaved().minute, 15);
  assert.equal(app.getScheduled().length, 1);
  assert.ok(app.operations.findIndex((item) => item.startsWith('schedule:')) < app.operations.indexOf('save'));
  assert.ok(app.operations.indexOf('save') < app.operations.indexOf('cancel:old'));
});

test('failed persistence removes the new schedule and leaves the existing reminder unchanged', async () => {
  const app = harness({
    initial: { enabled: true, hour: 19, minute: 0, notificationId: 'old' },
    scheduled: ['old'], failSave: true,
  });
  await assert.rejects(app.service.updateTime({ hour: 20, minute: 0 }));
  assert.equal(app.getSaved().notificationId, 'old');
  assert.equal(app.getScheduled().length, 1);
  app.allowSave();
});

test('disabling cancels the scheduled local reminder before saving the off state', async () => {
  const app = harness({
    initial: { enabled: true, hour: 8, minute: 0, notificationId: 'old' }, scheduled: ['old'],
  });
  await app.service.disable();
  assert.equal(app.getSaved().enabled, false);
  assert.equal(app.getSaved().notificationId, null);
  assert.equal(app.getScheduled().length, 0);
  assert.ok(app.operations.indexOf('cancel:old') < app.operations.indexOf('save'));
});


test('failed disable persistence restores the scheduled reminder and a truthful enabled row', async () => {
  const app = harness({
    initial: { enabled: true, hour: 8, minute: 30, notificationId: 'old' },
    scheduled: ['old'],
    failSaveCount: 1,
  });

  await assert.rejects(app.service.disable(), /synthetic database failure/);

  assert.equal(app.getSaved().enabled, true);
  assert.equal(app.getSaved().hour, 8);
  assert.equal(app.getSaved().minute, 30);
  assert.equal(app.getSaved().notificationId, 'scheduled-1');
  assert.deepEqual(app.getScheduled(), ['scheduled-1']);
  assert.ok(app.operations.includes('cancel:old'));
  assert.ok(app.operations.includes('schedule:8:30:scheduled-1'));
});

test('failed reminder restoration exposes a typed reconciliation failure and cancels the unpersisted replacement', async () => {
  const app = harness({
    initial: { enabled: true, hour: 8, minute: 30, notificationId: 'old' },
    scheduled: ['old'],
    failSave: true,
  });

  await assert.rejects(app.service.disable(), (error) =>
    error.code === 'DATABASE_WRITE_FAILED' &&
    error.category === 'database' &&
    error.retryable === true &&
    error.safeMessageKey === 'storage.localReminderReconciliationFailed' &&
    error.context.feature === 'settings');

  assert.equal(app.getSaved().enabled, true);
  assert.equal(app.getSaved().notificationId, 'old');
  assert.deepEqual(app.getScheduled(), [], 'do not leave a replacement schedule that SQLite does not reference');
});

test('revoked notification permission or a missing OS schedule never appears active', async () => {
  const missing = harness({ initial: { enabled: true, hour: 7, minute: 0, notificationId: 'missing' } });
  const missingState = await missing.service.getSnapshot();
  assert.equal(missingState.active, false);
  assert.equal(missingState.scheduled, false);

  const revoked = harness({
    initial: { enabled: true, hour: 7, minute: 0, notificationId: 'present' },
    permission: { state: 'denied', canAskAgain: false }, scheduled: ['present'],
  });
  const revokedState = await revoked.service.getSnapshot();
  assert.equal(revokedState.active, false);
});

test('unsupported platforms do not request permission or schedule notifications', async () => {
  const app = harness({ supported: false });
  const result = await app.service.enable();
  assert.equal(result.status, 'unsupported');
  assert.equal(app.operations.includes('permission-request'), false);
  assert.equal(app.getScheduled().length, 0);
});

test('system notification settings open through the local reminder application use case', async () => {
  const app = harness();
  const result = await app.openSettings();
  assert.equal(result.status, 'opened');
  assert.ok(app.operations.includes('open-app-settings'));
});

test('system notification settings report unsupported platforms without invoking native settings', async () => {
  const app = harness({ supported: false });
  const result = await app.openSettings();
  assert.equal(result.status, 'unsupported');
  assert.equal(app.operations.includes('open-app-settings'), false);
});

test('database v3, application-owned route handling and CI regression registration are present', () => {
  const database = readFileSync(new URL('../src/data/database.ts', import.meta.url), 'utf8');
  const root = readFileSync(new URL('../app/_layout.tsx', import.meta.url), 'utf8');
  const navigation = readFileSync(new URL('../src/application/localNotificationNavigation.ts', import.meta.url), 'utf8');
  const reminderScreen = readFileSync(new URL('../app/reminders.tsx', import.meta.url), 'utf8');
  const scheduler = readFileSync(new URL('../src/data/localNotificationScheduler.ts', import.meta.url), 'utf8');
  const workflow = readFileSync(new URL('../.github/workflows/android-foundation.yml', import.meta.url), 'utf8');
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.match(database, /CREATE TABLE IF NOT EXISTS local_reminder_settings/);
  assert.match(database, /PRAGMA user_version = 3/);
  assert.match(root, /name="reminders"/);
  assert.match(root, /subscribeToLocalNotificationNavigation/);
  assert.doesNotMatch(root, /expo-notifications|Notifications\./);
  assert.match(navigation, /destination !== 'learn'/);
  assert.match(reminderScreen, /openLocalReminderSettings/);
  assert.doesNotMatch(reminderScreen, /Linking\.openSettings/);
  assert.match(scheduler, /SchedulableTriggerInputTypes\.DAILY/);
  assert.match(scheduler, /addNotificationResponseReceivedListener/);
  assert.doesNotMatch(scheduler, /getExpoPushTokenAsync|pushToken|FCM/);
  assert.equal(pkg.scripts['test:local-reminders'], 'node scripts/test-local-reminders.mjs');
  assert.match(workflow, /npm run test:local-reminders/);
});



test('reminder screen serializes user actions before React busy state renders', () => {
  const screen = readFileSync(new URL('../app/reminders.tsx', import.meta.url), 'utf8');
  assert.match(screen, /import \{ useCallback, useEffect, useRef, useState \} from 'react'/);
  assert.match(screen, /const actionInFlightRef = useRef\(false\)/);
  assert.match(screen, /if \(actionInFlightRef\.current\) return/);
  assert.match(screen, /actionInFlightRef\.current = true/);
  assert.match(screen, /actionInFlightRef\.current = false/);
  assert.match(screen, /disabled=\{busy \|\| !snapshot\.supported\}/);
});

test('reminder screen ignores stale snapshot reads and async callbacks after unmount', () => {
  const screen = readFileSync(new URL('../app/reminders.tsx', import.meta.url), 'utf8');
  assert.match(screen, /const mountedRef = useRef\(false\)/);
  assert.match(screen, /const snapshotRequestRef = useRef\(0\)/);
  assert.match(screen, /requestId === snapshotRequestRef\.current/);
  assert.match(screen, /snapshotRequestRef\.current \+= 1/);
  assert.match(screen, /mountedRef\.current = false/);
  assert.match(screen, /if \(!mountedRef\.current\) return/);
  assert.match(screen, /if \(mountedRef\.current\) setBusy\(false\)/);
  assert.match(screen, /if \(mountedRef\.current\) \{/);
});

test('serializes overlapping reminder time changes and leaves the last requested time active', async () => {
  let releaseFirstSchedule;
  let firstScheduleStarted;
  const firstStarted = new Promise((resolve) => { firstScheduleStarted = resolve; });
  const app = harness({
    initial: { enabled: true, hour: 19, minute: 0, notificationId: 'old' },
    scheduled: ['old'],
    beforeSchedule: async (hour, minute) => {
      if (hour === 20) {
        firstScheduleStarted();
        await new Promise((resolve) => { releaseFirstSchedule = resolve; });
      }
    },
  });

  const first = app.service.updateTime({ hour: 20, minute: 0 });
  await firstStarted;
  const second = app.service.updateTime({ hour: 21, minute: 30 });
  await Promise.resolve();
  assert.equal(app.operations.filter((item) => item.startsWith('schedule:')).length, 0,
    'the second mutation must wait while the first scheduler operation is pending');

  releaseFirstSchedule();
  await Promise.all([first, second]);

  assert.equal(app.getSaved().hour, 21);
  assert.equal(app.getSaved().minute, 30);
  assert.equal(app.getScheduled().length, 1);
  assert.equal(app.getScheduled()[0], app.getSaved().notificationId);
  assert.ok(app.operations.indexOf('cancel:old') < app.operations.indexOf('save', app.operations.indexOf('cancel:old') + 1) || app.operations.includes('cancel:scheduled-2'));
});

test('a failed reminder mutation does not poison the queue for the next user action', async () => {
  const app = harness({
    initial: { enabled: true, hour: 19, minute: 0, notificationId: 'old' },
    scheduled: ['old'],
    failSaveCount: 1,
  });
  await assert.rejects(app.service.updateTime({ hour: 20, minute: 0 }), /synthetic database failure/);
  const result = await app.service.updateTime({ hour: 21, minute: 0 });
  assert.equal(result.status, 'updated');
  assert.equal(app.getSaved().hour, 21);
  assert.equal(app.getScheduled().length, 1);
});


test('snapshot waits for an in-flight disable and observes the committed disabled state', async () => {
  let releaseCancel;
  let cancelStarted;
  const started = new Promise((resolve) => { cancelStarted = resolve; });
  const app = harness({
    initial: { enabled: true, hour: 8, minute: 0, notificationId: 'old' },
    scheduled: ['old'],
    beforeCancel: async () => {
      cancelStarted();
      await new Promise((resolve) => { releaseCancel = resolve; });
    },
  });

  const disabling = app.service.disable();
  await started;
  let snapshotResolved = false;
  const snapshotPromise = app.service.getSnapshot().then((snapshot) => {
    snapshotResolved = true;
    return snapshot;
  });
  await Promise.resolve();
  assert.equal(snapshotResolved, false, 'snapshot must not report the transient cancelled-but-still-enabled state');

  releaseCancel();
  await disabling;
  const snapshot = await snapshotPromise;
  assert.equal(snapshot.settings.enabled, false);
  assert.equal(snapshot.settings.notificationId, null);
  assert.equal(snapshot.active, false);
});
