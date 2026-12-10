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
    exports: module.exports,
    module,
    require: (specifier) => {
      if (Object.hasOwn(dependencies, specifier)) return dependencies[specifier];
      throw new Error('Unexpected import: ' + specifier);
    },
    Intl,
    Date,
    Map,
    Set,
    Array,
    Object,
    Number,
    String,
    RegExp,
    Error,
    RangeError,
  });
  return module.exports;
}

const domain = compile('src/domain/streaks.ts');

function activity(eventId, localDate, sourceId = 'lesson-1') {
  return {
    eventId,
    localDate,
    timeZone: 'Asia/Kolkata',
    kind: 'lesson_activity',
    sourceId,
  };
}

function restDay(localDate) {
  return {
    localDate,
    isoWeek: domain.getIsoWeekKey(localDate),
    timeZone: 'Asia/Kolkata',
    claimedAt: '2026-12-06T10:00:00.000Z',
  };
}

test('approved lesson versions are explicitly distinguished from sample previews', () => {
  assert.equal(domain.isApprovedLessonVersion('preview-v1'), false);
  assert.equal(domain.isApprovedLessonVersion('approved:lesson-a1-v1'), true);
  assert.equal(domain.isApprovedLessonVersion('approved:'), false);
  assert.equal(domain.isApprovedLessonVersion('approved:lesson a1'), false);
});

test('converts an event timestamp using the time zone captured at completion', () => {
  const timestamp = '2026-12-06T20:30:00.000Z';
  assert.equal(domain.getLocalDateKey(timestamp, 'Asia/Kolkata'), '2026-12-07');
  assert.equal(domain.getLocalDateKey(timestamp, 'America/Los_Angeles'), '2026-12-06');
  assert.equal(domain.getLocalDateKey(timestamp, 'UTC'), '2026-12-06');
  assert.throws(() => domain.getLocalDateKey(timestamp, 'Not/A-Time-Zone'));
});

test('validates calendar dates and ISO week boundaries', () => {
  assert.equal(domain.isValidDateKey('2024-02-29'), true);
  assert.equal(domain.isValidDateKey('2025-02-29'), false);
  assert.equal(domain.isValidDateKey('2026-13-01'), false);
  assert.equal(domain.getIsoWeekKey('2026-12-07'), '2026-W50');
  assert.equal(domain.getIsoWeekKey('2026-01-01'), '2026-W01');
  assert.equal(domain.getIsoWeekKey('2021-01-01'), '2020-W53');
});


test('strict ISO timestamp validation rejects ambiguous and impossible date/time values', () => {
  for (const valid of [
    '2024-02-29T23:59:59Z',
    '2026-12-06T10:00:00.000Z',
    '2026-12-06T15:30:00+05:30',
    '2026-12-06T10:00:00-14:00',
  ]) {
    assert.equal(domain.isValidIsoTimestamp(valid), true, valid);
  }

  for (const invalid of [
    '2025-02-29T10:00:00Z',
    '2026-02-31T10:00:00Z',
    '2026-12-06T25:00:00Z',
    '2026-12-06T10:60:00Z',
    '2026-12-06T10:00:60Z',
    '2026-12-06T10:00:00',
    '2026-12-06',
    '2026-12-06T10:00:00+15:00',
    '2026-12-06T10:00:00+14:01',
    '2026-12-06T10:00:00+05:99',
    'not-a-date',
    null,
    123,
  ]) {
    assert.equal(domain.isValidIsoTimestamp(invalid), false, String(invalid));
  }
});

test('does not start a streak or award days when there is no approved learning activity', () => {
  const summary = domain.buildStreakSummary({
    activities: [],
    restDays: [],
    today: '2026-12-06',
  });
  assert.equal(summary.hasAnyActivity, false);
  assert.equal(summary.currentStreakDays, 0);
  assert.equal(summary.longestStreakDays, 0);
  assert.equal(summary.totalPracticeDays, 0);
  assert.equal(summary.recoveryDate, null);
});

test('counts distinct consecutive active dates without treating an app open as activity', () => {
  const summary = domain.buildStreakSummary({
    activities: [
      activity('event-1', '2026-12-04'),
      activity('event-2', '2026-12-05'),
      activity('event-3', '2026-12-05', 'lesson-2'),
    ],
    restDays: [],
    today: '2026-12-06',
  });
  assert.equal(summary.currentStreakDays, 2);
  assert.equal(summary.currentPracticeDays, 2);
  assert.equal(summary.currentRestDays, 0);
  assert.equal(summary.totalPracticeDays, 2);
  assert.equal(summary.longestStreakDays, 2);
});

test('counts a protected rest day separately and never as a practice day', () => {
  const summary = domain.buildStreakSummary({
    activities: [activity('event-1', '2026-12-04')],
    restDays: [restDay('2026-12-05')],
    today: '2026-12-06',
  });
  assert.equal(summary.currentStreakDays, 2);
  assert.equal(summary.currentPracticeDays, 1);
  assert.equal(summary.currentRestDays, 1);
  assert.equal(summary.totalPracticeDays, 1);
});

test('offers one recovery only for yesterday after a preceding practice day', () => {
  const summary = domain.buildStreakSummary({
    activities: [activity('event-1', '2026-12-04')],
    restDays: [],
    today: '2026-12-06',
  });
  assert.equal(summary.recoveryDate, '2026-12-05');
  const unavailable = domain.buildStreakSummary({
    activities: [activity('event-1', '2026-12-03')],
    restDays: [],
    today: '2026-12-06',
  });
  assert.equal(unavailable.recoveryDate, null);
});

test('uses ISO week allowance and permits Sunday recovery on Monday', () => {
  const summary = domain.buildStreakSummary({
    activities: [activity('event-1', '2026-12-05')],
    restDays: [],
    today: '2026-12-07',
  });
  assert.equal(summary.recoveryDate, '2026-12-06');
  assert.equal(domain.getIsoWeekKey(summary.recoveryDate), '2026-W49');
});

test('does not allow a protected rest day to anchor another recovery', () => {
  const summary = domain.buildStreakSummary({
    activities: [activity('event-1', '2026-12-04')],
    restDays: [restDay('2026-12-05')],
    today: '2026-12-07',
  });
  assert.equal(summary.recoveryDate, null);
});

test('does not offer a second recovery in the same ISO week', () => {
  const summary = domain.buildStreakSummary({
    activities: [activity('event-1', '2026-12-03'), activity('event-2', '2026-12-05')],
    restDays: [restDay('2026-12-04')],
    today: '2026-12-07',
  });
  assert.equal(summary.recoveryDate, null);
  assert.equal(summary.restDaysUsedThisWeek, 0);
});

test('rejects a rest-day record on a date that already has qualifying practice', () => {
  assert.throws(() => domain.buildStreakSummary({
    activities: [activity('event-1', '2026-12-04'), activity('event-2', '2026-12-05')],
    restDays: [restDay('2026-12-05')],
    today: '2026-12-06',
  }));
});

test('rejects duplicate events, duplicate weekly recovery and malformed records', () => {
  assert.throws(() => domain.buildStreakSummary({
    activities: [activity('event-1', '2026-12-04'), activity('event-1', '2026-12-05')],
    restDays: [],
    today: '2026-12-06',
  }));
  assert.throws(() => domain.buildStreakSummary({
    activities: [activity('event-1', '2026-12-03'), activity('event-2', '2026-12-05')],
    restDays: [restDay('2026-12-04'), restDay('2026-12-06')],
    today: '2026-12-06',
  }));
  assert.throws(() => domain.buildStreakSummary({
    activities: [{ ...activity('event-1', '2026-12-04'), timeZone: 'Invalid/Zone' }],
    restDays: [],
    today: '2026-12-06',
  }));
});

test('records only completed required activities from approved lessons', async () => {
  const repository = compile('src/data/streakRepository.ts', {
    './database': { getDatabase: async () => { throw new Error('Unexpected database open.'); } },
    '../domain/applicationError': { createApplicationError: (value) => Object.assign(new Error(value.safeMessageKey), value) },
    '../domain/streaks': domain,
  });
  const writes = [];
  const db = { async runAsync(sql, ...params) { writes.push({ sql, params }); } };
  const baseAttempt = {
    attemptId: 'attempt-1',
    lessonVersion: 'approved:lesson-a1-v1',
    activities: [{ activityId: 'activity-1', required: true, status: 'completed' }],
  };
  const event = {
    type: 'activity_completed',
    eventId: 'event-approved',
    occurredAt: '2026-12-06T20:30:00.000Z',
    activityId: 'activity-1',
  };
  await repository.recordApprovedLessonActivity(db, baseAttempt, event);
  assert.equal(writes.length, 1);
  assert.match(writes[0].sql, /INSERT OR IGNORE INTO streak_activity_events/);
  assert.equal(writes[0].params[0], 'event-approved');
  assert.equal(writes[0].params[1], domain.getLocalDateKey(event.occurredAt, writes[0].params[2]));

  await repository.recordApprovedLessonActivity(db, { ...baseAttempt, lessonVersion: 'preview-v1' }, { ...event, eventId: 'event-preview' });
  await repository.recordApprovedLessonActivity(db, {
    ...baseAttempt,
    activities: [{ activityId: 'activity-1', required: false, status: 'completed' }],
  }, { ...event, eventId: 'event-optional' });
  await repository.recordApprovedLessonActivity(db, {
    ...baseAttempt,
    activities: [{ activityId: 'activity-1', required: true, status: 'in_progress' }],
  }, { ...event, eventId: 'event-incomplete' });
  await repository.recordApprovedLessonActivity(db, baseAttempt, { ...event, type: 'activity_started', eventId: 'event-started' });
  assert.equal(writes.length, 1);
});

test('validates locally persisted event and rest-day records before use', async () => {
  const repository = compile('src/data/streakRepository.ts', {
    './database': { getDatabase: async () => { throw new Error('Unexpected database open.'); } },
    '../domain/applicationError': { createApplicationError: (value) => Object.assign(new Error(value.safeMessageKey), value) },
    '../domain/streaks': domain,
  });
  const database = {
    async getAllAsync(sql) {
      if (sql.includes('streak_activity_events')) {
        return [{ event_id: 'event-1', activity_date: '2026-12-04', time_zone: 'Asia/Kolkata', activity_kind: 'lesson_activity', source_id: 'attempt-1' }];
      }
      return [{ local_date: '2026-12-05', iso_week: '2026-W49', time_zone: 'Asia/Kolkata', claimed_at: '2026-12-06T10:00:00.000Z' }];
    },
  };
  const service = repository.createStreakRepository(async () => database);
  const records = await service.getRecords();
  assert.equal(records.activities.length, 1);
  assert.equal(records.restDays.length, 1);
  const corrupt = repository.createStreakRepository(async () => ({
    async getAllAsync(sql) {
      return sql.includes('streak_activity_events')
        ? [{ event_id: 'event-1', activity_date: 'not-a-date', time_zone: 'Asia/Kolkata', activity_kind: 'lesson_activity', source_id: 'attempt-1' }]
        : [];
    },
  }));
  await assert.rejects(corrupt.getRecords(), (error) => error.code === 'DATABASE_CORRUPT');

  const corruptClaimedAt = repository.createStreakRepository(async () => ({
    async getAllAsync(sql) {
      return sql.includes('streak_activity_events')
        ? []
        : [{ local_date: '2026-12-05', iso_week: '2026-W49', time_zone: 'Asia/Kolkata', claimed_at: '2026-02-31T10:00:00Z' }];
    },
  }));
  await assert.rejects(corruptClaimedAt.getRecords(), (error) =>
    error.code === 'DATABASE_CORRUPT' &&
    error.safeMessageKey === 'storage.streakRecordCorrupt');
});

test('streak history reads fail closed instead of silently truncating oversized tables', async () => {
  const repository = compile('src/data/streakRepository.ts', {
    './database': { getDatabase: async () => { throw new Error('Unexpected database open.'); } },
    '../domain/applicationError': { createApplicationError: (descriptor) => Object.assign(new Error(descriptor.safeMessageKey), descriptor) },
    '../domain/streaks': domain,
  });
  let calls = 0;
  const oversizedActivities = repository.createStreakRepository(async () => ({
    async getAllAsync(sql, limit) {
      calls += 1;
      assert.match(sql, /LIMIT \?/);
      assert.equal(limit, 20001);
      return Array.from({ length: 20001 }, () => ({}));
    },
  }));
  await assert.rejects(oversizedActivities.getRecords(), (error) =>
    error.code === 'DATABASE_READ_FAILED' &&
    error.safeMessageKey === 'storage.streakHistoryLimitExceeded');
  assert.equal(calls, 1);

  const oversizedRestDays = repository.createStreakRepository(async () => ({
    async getAllAsync(sql, limit) {
      if (sql.includes('streak_activity_events')) return [];
      assert.match(sql, /LIMIT \?/);
      assert.equal(limit, 5201);
      return Array.from({ length: 5201 }, () => ({}));
    },
  }));
  await assert.rejects(oversizedRestDays.getRecords(), (error) =>
    error.code === 'DATABASE_READ_FAILED' &&
    error.safeMessageKey === 'storage.streakHistoryLimitExceeded');
});

test('invalid rest-day claim timestamps are rejected before opening SQLite', async () => {
  const repository = compile('src/data/streakRepository.ts', {
    './database': { getDatabase: async () => { throw new Error('Unexpected database open.'); } },
    '../domain/applicationError': { createApplicationError: (descriptor) => Object.assign(new Error(descriptor.safeMessageKey), descriptor) },
    '../domain/streaks': domain,
  });
  let connections = 0;
  const service = repository.createStreakRepository(async () => {
    connections += 1;
    throw new Error('Database should not open for invalid input.');
  });

  for (const claimedAt of [
    '2026-02-31T10:00:00Z',
    '2026-12-06T10:00:00',
    '2026-12-06T10:00:00+15:00',
  ]) {
    await assert.rejects(
      service.claimRestDay({
        localDate: '2026-12-05',
        isoWeek: '2026-W49',
        timeZone: 'Asia/Kolkata',
        claimedAt,
      }),
      (error) => error.code === 'VALIDATION_FAILED' &&
        error.safeMessageKey === 'validation.streakRestDayClaimInvalid' &&
        error.context.feature === 'progress',
    );
  }
  assert.equal(connections, 0);
});

test('claims a rest day transactionally and does not duplicate a weekly allowance', async () => {
  const repository = compile('src/data/streakRepository.ts', {
    './database': { getDatabase: async () => { throw new Error('Unexpected database open.'); } },
    '../domain/applicationError': { createApplicationError: (value) => Object.assign(new Error(value.safeMessageKey), value) },
    '../domain/streaks': domain,
  });
  const writes = [];
  let hasRest = false;
  let inTransaction = false;
  const database = {
    async getFirstAsync(sql) {
      assert.equal(inTransaction, true, 'claim checks must be inside the SQLite transaction');
      if (sql.includes('streak_activity_events')) return null;
      return hasRest ? { local_date: '2026-12-03' } : null;
    },
    async runAsync(sql, ...params) {
      assert.equal(inTransaction, true, 'the claim write must be inside the SQLite transaction');
      writes.push({ sql, params });
      hasRest = true;
    },
    async withTransactionAsync(callback) {
      const before = hasRest;
      inTransaction = true;
      try {
        return await callback();
      } catch (error) {
        hasRest = before;
        throw error;
      } finally {
        inTransaction = false;
      }
    },
  };
  const service = repository.createStreakRepository(async () => database);
  const input = {
    localDate: '2026-12-05',
    isoWeek: '2026-W49',
    timeZone: 'Asia/Kolkata',
    claimedAt: '2026-12-06T10:00:00.000Z',
  };
  assert.equal(await service.claimRestDay(input), 'claimed');
  assert.equal(await service.claimRestDay(input), 'already-used');
  assert.equal(writes.length, 1);
  assert.match(writes[0].sql, /INSERT INTO streak_rest_days/);

  let rollbackHasRest = false;
  let failAfterInsert = true;
  const rollbackDatabase = {
    async getFirstAsync(sql) {
      if (sql.includes('streak_activity_events')) return null;
      return rollbackHasRest ? { local_date: '2026-12-03' } : null;
    },
    async runAsync() {
      // Simulate an insert with a side effect that fails before the enclosing
      // transaction can commit. The transaction wrapper must restore the state.
      rollbackHasRest = true;
      if (failAfterInsert) throw new Error('Injected rest-day persistence failure');
    },
    async withTransactionAsync(callback) {
      const before = rollbackHasRest;
      try {
        return await callback();
      } catch (error) {
        rollbackHasRest = before;
        throw error;
      }
    },
  };
  const rollbackService = repository.createStreakRepository(async () => rollbackDatabase);
  await assert.rejects(rollbackService.claimRestDay(input), /Injected rest-day persistence failure/);
  assert.equal(rollbackHasRest, false, 'failed rest-day claim must roll back local state');

  failAfterInsert = false;
  assert.equal(await rollbackService.claimRestDay(input), 'claimed');
  assert.equal(rollbackHasRest, true, 'the weekly allowance remains available after rollback');
});


test('real SQLite transaction rolls back a rest-day insert when a later repository operation fails', async () => {
  const database = new DatabaseSync(':memory:');
  try {
    database.exec(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE streak_activity_events (
        event_id TEXT PRIMARY KEY,
        activity_date TEXT NOT NULL
      );
      CREATE TABLE streak_rest_days (
        local_date TEXT PRIMARY KEY,
        iso_week TEXT NOT NULL UNIQUE,
        time_zone TEXT NOT NULL,
        claimed_at TEXT NOT NULL
      );
    `);

    let failAfterInsert = true;
    const adapter = {
      async getFirstAsync(sql, ...params) {
        return database.prepare(sql).get(...params) ?? null;
      },
      async runAsync(sql, ...params) {
        const result = database.prepare(sql).run(...params);
        if (sql.startsWith('INSERT INTO streak_rest_days') && failAfterInsert) {
          failAfterInsert = false;
          throw new Error('Injected failure after SQLite insert');
        }
        return result;
      },
      async withTransactionAsync(callback) {
        database.exec('BEGIN IMMEDIATE');
        try {
          const result = await callback();
          database.exec('COMMIT');
          return result;
        } catch (error) {
          database.exec('ROLLBACK');
          throw error;
        }
      },
    };
    const repository = compile('src/data/streakRepository.ts', {
      './database': { getDatabase: async () => adapter },
      '../domain/applicationError': {
        createApplicationError: (descriptor) => Object.assign(new Error(descriptor.safeMessageKey), descriptor),
      },
      '../domain/streaks': domain,
    });
    const service = repository.createStreakRepository(async () => adapter);
    const input = {
      localDate: '2026-12-05',
      isoWeek: '2026-W49',
      timeZone: 'Asia/Kolkata',
      claimedAt: '2026-12-06T10:00:00.000Z',
    };

    await assert.rejects(service.claimRestDay(input), /Injected failure after SQLite insert/);
    assert.equal(
      database.prepare('SELECT COUNT(*) AS count FROM streak_rest_days').get().count,
      0,
      'the successful SQL insert must be rolled back with the enclosing transaction',
    );

    assert.equal(await service.claimRestDay(input), 'claimed');
    assert.equal(
      database.prepare('SELECT COUNT(*) AS count FROM streak_rest_days').get().count,
      1,
      'a failed claim must not consume the learner weekly recovery allowance',
    );
  } finally {
    database.close();
  }
});

test('application service applies recovery only after the domain policy allows it', async () => {
  const records = {
    activities: [activity('event-1', '2026-12-04')],
    restDays: [],
  };
  const calls = [];
  const serviceModule = compile('src/application/streaks.ts', {
    '../domain/streaks': domain,
    '../data/streakRepository': {
      getStreakRecords: async () => records,
      claimStreakRestDay: async (input) => { calls.push(input); records.restDays.push(restDay(input.localDate)); return 'claimed'; },
    },
  });
  const service = serviceModule.createStreakService({
    async getRecords() { return records; },
    async claimRestDay(input) { calls.push(input); records.restDays.push(restDay(input.localDate)); return 'claimed'; },
  }, () => new Date('2026-12-06T10:00:00.000Z'), () => 'Asia/Kolkata');
  assert.equal((await service.getSnapshot()).recoveryDate, '2026-12-05');
  const restDayResult = await service.claimWeeklyRestDay();
  assert.equal(restDayResult.status, 'claimed');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].localDate, '2026-12-05');
});


test('concurrent weekly rest-day claims share one application operation', async () => {
  let releaseRead;
  const readGate = new Promise((resolve) => { releaseRead = resolve; });
  const records = {
    activities: [activity('event-1', '2026-12-04')],
    restDays: [],
  };
  let reads = 0;
  let claims = 0;
  const serviceModule = compile('src/application/streaks.ts', {
    '../domain/streaks': domain,
    '../data/streakRepository': {
      getStreakRecords: async () => records,
      claimStreakRestDay: async () => 'claimed',
    },
  });
  const service = serviceModule.createStreakService({
    async getRecords() {
      reads += 1;
      await readGate;
      return records;
    },
    async claimRestDay(input) {
      claims += 1;
      records.restDays.push(restDay(input.localDate));
      return 'claimed';
    },
  }, () => new Date('2026-12-06T10:00:00.000Z'), () => 'Asia/Kolkata');

  const first = service.claimWeeklyRestDay();
  const second = service.claimWeeklyRestDay();
  assert.equal(first, second, 'both callers should observe the same in-flight promise');
  assert.equal(reads, 1, 'the repository should be read once for simultaneous taps');
  releaseRead();
  const results = await Promise.all([first, second]);
  assert.deepEqual(
    results.map((result) => result.status),
    ['claimed', 'claimed'],
    'both callers should observe the successful shared result',
  );
  assert.equal(results[0], results[1], 'both callers should receive the same coalesced result object');
  assert.equal(claims, 1, 'only one weekly claim should be attempted');
});

test('a failed weekly rest-day claim releases the single-flight guard for retry', async () => {
  let reads = 0;
  const records = {
    activities: [activity('event-1', '2026-12-04')],
    restDays: [],
  };
  const serviceModule = compile('src/application/streaks.ts', {
    '../domain/streaks': domain,
    '../data/streakRepository': {
      getStreakRecords: async () => records,
      claimStreakRestDay: async () => 'claimed',
    },
  });
  const service = serviceModule.createStreakService({
    async getRecords() {
      reads += 1;
      if (reads === 1) throw new Error('temporary streak read failure');
      return records;
    },
    async claimRestDay(input) {
      records.restDays.push(restDay(input.localDate));
      return 'claimed';
    },
  }, () => new Date('2026-12-06T10:00:00.000Z'), () => 'Asia/Kolkata');

  await assert.rejects(service.claimWeeklyRestDay(), /temporary streak read failure/);
  const retryResult = await service.claimWeeklyRestDay();
  assert.equal(retryResult.status, 'claimed');
  assert.equal(reads, 2);
});

test('Progress rest-day action guards rapid taps and suppresses state updates after unmount', () => {
  const progress = readFileSync(new URL('../app/(tabs)/progress.tsx', import.meta.url), 'utf8');
  assert.match(progress, /const restDayInFlightRef = useRef\(false\)/);
  assert.match(progress, /if \(restDayInFlightRef\.current\) return/);
  assert.match(progress, /restDayInFlightRef\.current = true/);
  assert.match(progress, /restDayInFlightRef\.current = false/);
  assert.match(progress, /mountedRef\.current = false/);
  assert.match(progress, /if \(!mountedRef\.current\) return/);
  assert.match(progress, /if \(mountedRef\.current\) setRestDayBusy\(false\)/);
});

test('streak schema, application boundary and learner UI are registered', () => {
  const database = readFileSync(new URL('../src/data/database.ts', import.meta.url), 'utf8');
  const attemptRepository = readFileSync(new URL('../src/data/lessonAttemptRepository.ts', import.meta.url), 'utf8');
  const application = readFileSync(new URL('../src/application/streaks.ts', import.meta.url), 'utf8');
  const progress = readFileSync(new URL('../app/(tabs)/progress.tsx', import.meta.url), 'utf8');
  const workflow = readFileSync(new URL('../.github/workflows/android-foundation.yml', import.meta.url), 'utf8');
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.match(database, /PRAGMA user_version = 4/);
  assert.match(database, /CREATE TABLE IF NOT EXISTS streak_activity_events/);
  assert.match(database, /CREATE TABLE IF NOT EXISTS streak_rest_days/);
  assert.match(attemptRepository, /recordApprovedLessonActivity/);
  assert.match(application, /buildStreakSummary/);
  assert.match(progress, /getPracticeStreakSnapshot/);
  assert.match(progress, /streakError\?\.safeMessageKey === 'storage\.streakHistoryLimitExceeded'/);
  assert.match(progress, /complete practice history exceeds the supported summary window/);
  assert.match(progress, /shouldOfferAsyncResourceRetry\(streakError\)/);
  assert.match(progress, /Sample previews, app opens and reminders are not counted/);
  assert.equal(pkg.scripts['test:streaks'], 'node scripts/test-streaks.mjs');
  assert.match(workflow, /npm run test:streaks/);
});
