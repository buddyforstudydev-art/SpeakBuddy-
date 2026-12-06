import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

function compile(path, injectedRequire = () => { throw new Error('Unexpected dependency'); }) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const moduleContext = { exports: {} };
  runInNewContext(compiled.outputText, {
    exports: moduleContext.exports,
    module: moduleContext,
    require: injectedRequire,
  });
  return moduleContext.exports;
}

const domain = compile('../src/domain/lessonAttemptLifecycle.ts');
const validator = compile('../src/domain/lessonAttemptSnapshotValidator.ts', (specifier) => {
  if (specifier === './lessonAttemptLifecycle') return domain;
  throw new Error('Unexpected validator dependency: ' + specifier);
});
const applicationErrors = compile('../src/domain/applicationError.ts');
const repositoryModule = compile(
  '../src/data/lessonAttemptRepository.ts',
  (specifier) => {
    if (specifier === '../domain/lessonAttemptLifecycle') return domain;
    if (specifier === '../domain/lessonAttemptSnapshotValidator') return validator;
    if (specifier === '../domain/applicationError') return applicationErrors;
    if (specifier === './database') return { getDatabase: async () => { throw new Error('The default database is not used by this isolated repository test.'); } };
    if (specifier === './streakRepository') return { recordApprovedLessonActivity: async () => undefined };
    throw new Error('Unexpected dependency: ' + specifier);
  },
);
const { createLessonAttemptRepository } = repositoryModule;
const { isLessonAttemptSnapshot } = validator;

class MemoryDatabase {
  attempts = new Map();
  events = new Map();
  writes = 0;
  deletes = 0;

  async getFirstAsync(sql, attemptId) {
    if (!sql.includes('SELECT snapshot_json FROM lesson_attempts')) throw new Error('Unexpected SELECT: ' + sql);
    const row = this.attempts.get(attemptId);
    return row ? { snapshot_json: row.snapshot_json } : null;
  }

  async getAllAsync(sql, ...params) {
    if (!sql.includes('FROM lesson_attempts')) throw new Error('Unexpected SELECT: ' + sql);
    let rows = [...this.attempts.values()];
    if (sql.includes('WHERE status IN')) {
      rows = rows.filter((row) => row.status === 'in_progress' || row.status === 'interrupted');
    }
    rows.sort((a, b) => b.last_event_at.localeCompare(a.last_event_at));
    if (sql.includes('LIMIT ?')) rows = rows.slice(0, Number(params[0]));
    return rows.map((row) => ({ snapshot_json: row.snapshot_json }));
  }

  async *getEachAsync(sql, ...params) {
    if (!sql.includes('FROM lesson_attempts')) throw new Error('Unexpected cursor SELECT: ' + sql);
    let rows = [...this.attempts.values()];
    if (sql.includes('WHERE status IN')) {
      rows = rows.filter((row) => row.status === 'in_progress' || row.status === 'interrupted');
    }
    rows.sort((a, b) => b.last_event_at.localeCompare(a.last_event_at));
    if (sql.includes('LIMIT ?')) rows = rows.slice(0, Number(params[0]));
    for (const row of rows) yield { snapshot_json: row.snapshot_json };
  }

  async runAsync(sql, ...values) {
    this.writes += 1;
    if (sql.startsWith('INSERT INTO lesson_attempts')) {
      const [attemptId, lessonId, lessonVersion, status, startedAt, lastEventAt, definitionJson, snapshotJson] = values;
      if (this.attempts.has(attemptId)) throw new Error('UNIQUE constraint failed: lesson_attempts.attempt_id');
      this.attempts.set(attemptId, { lessonId, lessonVersion, status, started_at: startedAt, last_event_at: lastEventAt, definition_json: definitionJson, snapshot_json: snapshotJson });
      return;
    }
    if (sql.startsWith('INSERT INTO lesson_attempt_events')) {
      const [attemptId, eventId, eventType, occurredAt, payloadJson] = values;
      const key = attemptId + ':' + eventId;
      if (this.events.has(key)) throw new Error('UNIQUE constraint failed: lesson_attempt_events');
      this.events.set(key, { eventType, occurredAt, payloadJson });
      return;
    }
    if (sql.startsWith('UPDATE lesson_attempts')) {
      const [status, lastEventAt, snapshotJson, attemptId] = values;
      const row = this.attempts.get(attemptId);
      if (!row) throw new Error('Missing attempt');
      this.attempts.set(attemptId, { ...row, status, last_event_at: lastEventAt, snapshot_json: snapshotJson });
      return;
    }
    throw new Error('Unexpected SQL: ' + sql);
  }

  seedSnapshot(attemptId, snapshotJson) {
    this.attempts.set(attemptId, {
      lessonId: definition.lessonId,
      lessonVersion: definition.lessonVersion,
      status: 'in_progress',
      started_at: definition.startedAt,
      last_event_at: definition.startedAt,
      definition_json: JSON.stringify(definition),
      snapshot_json: snapshotJson,
    });
  }

  async withTransactionAsync(task) {
    const attemptsBefore = new Map([...this.attempts].map(([key, value]) => [key, { ...value }]));
    const eventsBefore = new Map([...this.events].map(([key, value]) => [key, { ...value }]));
    try {
      await task();
    } catch (error) {
      this.attempts = attemptsBefore;
      this.events = eventsBefore;
      throw error;
    }
  }
}

function setup() {
  const database = new MemoryDatabase();
  const repository = createLessonAttemptRepository(async () => database);
  return { database, repository };
}

const definition = {
  attemptId: 'attempt-repository-01',
  lessonId: 'lesson-greetings',
  lessonVersion: '1.0',
  startedAt: '2026-12-05T10:00:00Z',
  activities: [{ id: 'intro', required: true }, { id: 'practice', required: true }],
};

test('creates and reloads a durable attempt snapshot', async () => {
  const { repository, database } = setup();
  const started = await repository.startAttempt(definition);
  const loaded = await repository.loadAttempt(definition.attemptId);
  assert.equal(loaded.status, 'in_progress');
  assert.deepEqual(JSON.parse(JSON.stringify(loaded)), JSON.parse(JSON.stringify(started)));
  assert.equal(database.attempts.size, 1);
});

test('appends event and snapshot atomically, then reloads updated state', async () => {
  const { repository, database } = setup();
  await repository.startAttempt(definition);
  const result = await repository.appendEvent(definition.attemptId, {
    type: 'activity_started', eventId: 'event-1',
    occurredAt: '2026-12-05T10:01:00Z', activityId: 'intro',
  });
  assert.equal(result.outcome, 'applied');
  assert.equal(result.attempt.currentActivityId, 'intro');
  assert.equal(database.events.size, 1);
  assert.equal((await repository.loadAttempt(definition.attemptId)).currentActivityId, 'intro');
});

test('exact duplicate event delivery is idempotent across repository calls', async () => {
  const { repository, database } = setup();
  await repository.startAttempt(definition);
  const event = {
    type: 'activity_started', eventId: 'event-duplicate',
    occurredAt: '2026-12-05T10:01:00Z', activityId: 'intro',
  };
  await repository.appendEvent(definition.attemptId, event);
  const duplicate = await repository.appendEvent(definition.attemptId, event);
  assert.equal(duplicate.outcome, 'duplicate');
  assert.equal(database.events.size, 1);
});

test('rejects a reused event ID with different data without mutating storage', async () => {
  const { repository, database } = setup();
  await repository.startAttempt(definition);
  const event = {
    type: 'activity_started', eventId: 'event-conflict',
    occurredAt: '2026-12-05T10:01:00Z', activityId: 'intro',
  };
  await repository.appendEvent(definition.attemptId, event);
  const before = await repository.loadAttempt(definition.attemptId);
  await assert.rejects(repository.appendEvent(definition.attemptId, { ...event, activityId: 'practice' }), /cannot be reused/);
  assert.deepEqual(JSON.parse(JSON.stringify(await repository.loadAttempt(definition.attemptId))), JSON.parse(JSON.stringify(before)));
  assert.equal(database.events.size, 1);
});

test('failed domain transition rolls back both event and snapshot writes', async () => {
  const { repository, database } = setup();
  await repository.startAttempt(definition);
  await repository.appendEvent(definition.attemptId, {
    type: 'activity_started', eventId: 'event-start',
    occurredAt: '2026-12-05T10:01:00Z', activityId: 'intro',
  });
  const before = await repository.loadAttempt(definition.attemptId);
  await assert.rejects(repository.appendEvent(definition.attemptId, {
    type: 'activity_completed', eventId: 'event-out-of-order',
    occurredAt: '2026-12-05T10:02:00Z', activityId: 'practice',
  }), /does not match|not been started|current activity/i);
  assert.deepEqual(JSON.parse(JSON.stringify(await repository.loadAttempt(definition.attemptId))), JSON.parse(JSON.stringify(before)));
  assert.equal(database.events.size, 1);
});

test('lists only resumable attempts and returns an empty result when none exist', async () => {
  const { repository } = setup();
  assert.deepEqual(await repository.listResumableAttempts(), []);
  await repository.startAttempt(definition);
  const listed = await repository.listResumableAttempts();
  assert.equal(listed.length, 1);
  assert.equal(listed[0].attemptId, definition.attemptId);
});

test('does not create a transcript, audio URI or score field in persisted snapshots', async () => {
  const { repository, database } = setup();
  await repository.startAttempt({ ...definition, transcript: 'must-not-persist', audioUri: 'file://private-audio' });
  await repository.appendEvent(definition.attemptId, {
    type: 'activity_started', eventId: 'privacy-event',
    occurredAt: '2026-12-05T10:01:00Z', activityId: 'intro',
    transcript: 'must-not-persist', audioUri: 'file://private-audio', score: 100,
  });
  const row = database.attempts.get(definition.attemptId);
  const event = [...database.events.values()][0];
  const serialized = row.snapshot_json + row.definition_json + event.payloadJson;
  assert.equal(serialized.includes('must-not-persist'), false);
  assert.equal(serialized.includes('audioUri'), false);
  assert.equal(serialized.includes('"score"'), false);
});

test('rejects missing attempts and duplicate attempt identifiers', async () => {
  const { repository } = setup();
  await assert.rejects(repository.appendEvent('missing-attempt', {
    type: 'attempt_interrupted', eventId: 'event-missing',
    occurredAt: '2026-12-05T10:01:00Z',
  }), /does not exist/);
  await repository.startAttempt(definition);
  await assert.rejects(repository.startAttempt(definition), /UNIQUE constraint/);
});

test('lists recent history across active and terminal states with a bounded limit', async () => {
  const { repository } = setup();
  const singleActivity = { ...definition, activities: [{ id: 'only', required: true }] };
  await repository.startAttempt({ ...singleActivity, attemptId: 'attempt-completed-history', startedAt: '2026-12-05T10:00:00Z' });
  await repository.appendEvent('attempt-completed-history', {
    type: 'activity_started', eventId: 'history-start', occurredAt: '2026-12-05T10:01:00Z', activityId: 'only',
  });
  await repository.appendEvent('attempt-completed-history', {
    type: 'activity_completed', eventId: 'history-activity-complete', occurredAt: '2026-12-05T10:02:00Z', activityId: 'only',
  });
  await repository.appendEvent('attempt-completed-history', {
    type: 'attempt_completed', eventId: 'history-attempt-complete', occurredAt: '2026-12-05T10:03:00Z',
  });
  await repository.startAttempt({ ...singleActivity, attemptId: 'attempt-abandoned-history', startedAt: '2026-12-05T10:04:00Z' });
  await repository.appendEvent('attempt-abandoned-history', {
    type: 'attempt_abandoned', eventId: 'history-abandon', occurredAt: '2026-12-05T10:05:00Z',
  });
  await repository.startAttempt({ ...singleActivity, attemptId: 'attempt-active-history', startedAt: '2026-12-05T10:06:00Z' });

  const recentTwo = await repository.listRecentAttempts(2);
  assert.deepEqual(recentTwo.map((item) => item.attemptId), ['attempt-active-history', 'attempt-abandoned-history']);
  const allHistory = await repository.listRecentAttempts(10);
  assert.deepEqual(allHistory.map((item) => item.status).sort(), ['abandoned', 'completed', 'in_progress'].sort());
  await assert.rejects(repository.listRecentAttempts(0), /limit must be an integer/);
});



test('streams complete lesson history from the SQLite cursor', async () => {
  const snapshotA = domain.startLessonAttempt({
    ...definition,
    attemptId: 'stream-attempt-a',
    startedAt: '2026-12-05T10:00:00Z',
  });
  const snapshotB = domain.startLessonAttempt({
    ...definition,
    attemptId: 'stream-attempt-b',
    startedAt: '2026-12-05T10:01:00Z',
  });
  const yielded = [];
  let getAllCalled = false;
  const database = {
    async getAllAsync() {
      getAllCalled = true;
      throw new Error('Streaming must not call getAllAsync.');
    },
    async *getEachAsync(sql) {
      assert.match(sql, /ORDER BY last_event_at DESC/);
      yield { snapshot_json: JSON.stringify(snapshotA) };
      yielded.push(snapshotA.attemptId);
      yield { snapshot_json: JSON.stringify(snapshotB) };
      yielded.push(snapshotB.attemptId);
    },
  };
  const repository = createLessonAttemptRepository(async () => database);
  const streamed = [];
  for await (const snapshot of repository.iterateAllAttempts()) {
    streamed.push(snapshot.attemptId);
  }
  assert.deepEqual(streamed, ['stream-attempt-a', 'stream-attempt-b']);
  assert.deepEqual(yielded, streamed);
  assert.equal(getAllCalled, false);
});

test('resumable and materialized full-history reads reject overflow rather than truncating', async () => {
  const validSnapshot = domain.startLessonAttempt(definition);
  const snapshotRow = { snapshot_json: JSON.stringify(validSnapshot) };

  const resumableDatabase = {
    async getAllAsync(sql, limit) {
      assert.match(sql, /WHERE status IN/);
      assert.match(sql, /LIMIT \?/);
      assert.equal(limit, 101);
      return Array.from({ length: 101 }, () => snapshotRow);
    },
  };
  const resumableRepository = createLessonAttemptRepository(async () => resumableDatabase);
  await assert.rejects(resumableRepository.listResumableAttempts(), (error) =>
    error.code === 'DATABASE_READ_FAILED' &&
    error.safeMessageKey === 'storage.lessonAttemptHistoryLimitExceeded');

  const allHistoryDatabase = {
    async getAllAsync(sql, limit) {
      assert.doesNotMatch(sql, /WHERE status IN/);
      assert.match(sql, /LIMIT \?/);
      assert.equal(limit, 5001);
      return Array.from({ length: 5001 }, () => snapshotRow);
    },
  };
  const allHistoryRepository = createLessonAttemptRepository(async () => allHistoryDatabase);
  await assert.rejects(allHistoryRepository.listAllAttempts(), (error) =>
    error.code === 'DATABASE_READ_FAILED' &&
    error.safeMessageKey === 'storage.lessonAttemptHistoryLimitExceeded');
});


test('streams complete attempt history through getEachAsync without materializing getAllAsync rows', async () => {
  const { repository, database } = setup();
  await repository.startAttempt({ ...definition, attemptId: 'stream-a' });
  await repository.startAttempt({ ...definition, attemptId: 'stream-b', startedAt: '2026-12-05T10:01:00Z' });

  const originalGetAll = database.getAllAsync.bind(database);
  let allReads = 0;
  database.getAllAsync = async (...args) => {
    allReads += 1;
    return originalGetAll(...args);
  };

  const streamed = [];
  for await (const snapshot of repository.iterateAllAttempts()) {
    streamed.push(snapshot.attemptId);
  }
  assert.deepEqual(streamed, ['stream-b', 'stream-a']);
  assert.equal(allReads, 0, 'streaming history must use SQLite getEachAsync directly');
});

test('resumable and full-history reads reject overflow instead of silently truncating', async () => {
  const valid = domain.startLessonAttempt(definition);
  const row = { snapshot_json: JSON.stringify(valid) };

  const resumableRepository = createLessonAttemptRepository(async () => ({
    async getAllAsync(sql, limit) {
      assert.match(sql, /WHERE status IN/);
      assert.match(sql, /LIMIT \?/);
      assert.equal(limit, 101);
      return Array.from({ length: 101 }, () => row);
    },
  }));
  await assert.rejects(resumableRepository.listResumableAttempts(), (error) =>
    error.code === 'DATABASE_READ_FAILED' &&
    error.safeMessageKey === 'storage.lessonAttemptHistoryLimitExceeded');

  const historyRepository = createLessonAttemptRepository(async () => ({
    async getAllAsync(sql, limit) {
      assert.doesNotMatch(sql, /WHERE status IN/);
      assert.match(sql, /LIMIT \?/);
      assert.equal(limit, 5001);
      return Array.from({ length: 5001 }, () => row);
    },
  }));
  await assert.rejects(historyRepository.listAllAttempts(), (error) =>
    error.code === 'DATABASE_READ_FAILED' &&
    error.safeMessageKey === 'storage.lessonAttemptHistoryLimitExceeded');
});

test('runtime snapshot validator accepts snapshots produced by the lifecycle reducer', () => {
  let snapshot = domain.startLessonAttempt(definition);
  assert.equal(isLessonAttemptSnapshot(snapshot), true);
  snapshot = domain.applyLessonAttemptEvent(snapshot, {
    type: 'activity_started', eventId: 'validator-start',
    occurredAt: '2026-12-05T10:01:00Z', activityId: 'intro',
  }).attempt;
  assert.equal(isLessonAttemptSnapshot(snapshot), true);
  snapshot = domain.applyLessonAttemptEvent(snapshot, {
    type: 'activity_checkpointed', eventId: 'validator-checkpoint',
    occurredAt: '2026-12-05T10:02:00Z', activityId: 'intro', checkpointSequence: 1,
  }).attempt;
  assert.equal(isLessonAttemptSnapshot(snapshot), true);
  snapshot = domain.applyLessonAttemptEvent(snapshot, {
    type: 'attempt_interrupted', eventId: 'validator-interrupt',
    occurredAt: '2026-12-05T10:03:00Z',
  }).attempt;
  assert.equal(isLessonAttemptSnapshot(snapshot), true);
  snapshot = domain.applyLessonAttemptEvent(snapshot, {
    type: 'attempt_resumed', eventId: 'validator-resume',
    occurredAt: '2026-12-05T10:04:00Z',
  }).attempt;
  assert.equal(isLessonAttemptSnapshot(snapshot), true);
  snapshot = domain.applyLessonAttemptEvent(snapshot, {
    type: 'activity_completed', eventId: 'validator-complete-activity',
    occurredAt: '2026-12-05T10:05:00Z', activityId: 'intro',
  }).attempt;
  assert.equal(isLessonAttemptSnapshot(snapshot), true);
});

test('runtime snapshot validator rejects unknown fields, invalid status and impossible current activity', () => {
  const snapshot = domain.startLessonAttempt(definition);
  assert.equal(isLessonAttemptSnapshot({ ...snapshot, unexpected: 'field' }), false);
  assert.equal(isLessonAttemptSnapshot({ ...snapshot, status: 'unknown' }), false);
  assert.equal(isLessonAttemptSnapshot({ ...snapshot, currentActivityId: 'intro' }), false);
  assert.equal(isLessonAttemptSnapshot({
    ...snapshot,
    activities: [
      { ...snapshot.activities[0], checkpointSequence: -1 },
      snapshot.activities[1],
    ],
  }), false);
  assert.equal(isLessonAttemptSnapshot({ ...snapshot, startedAt: '2026-02-31T10:00:00.000Z' }), false);
});

test('runtime snapshot validator rejects receipt tampering and inconsistent terminal state', () => {
  let snapshot = domain.startLessonAttempt({
    ...definition,
    activities: [{ id: 'intro', required: true }],
  });
  snapshot = domain.applyLessonAttemptEvent(snapshot, {
    type: 'attempt_abandoned', eventId: 'validator-abandon',
    occurredAt: '2026-12-05T10:01:00Z',
  }).attempt;
  assert.equal(isLessonAttemptSnapshot(snapshot), true);
  assert.equal(isLessonAttemptSnapshot({ ...snapshot, abandonedAt: null }), false);
  assert.equal(isLessonAttemptSnapshot({
    ...snapshot,
    eventReceipts: [{ ...snapshot.eventReceipts[0], fingerprint: 'not-json' }],
  }), false);
  assert.equal(isLessonAttemptSnapshot({
    ...snapshot,
    eventReceipts: [...snapshot.eventReceipts, snapshot.eventReceipts[0]],
  }), false);
});

test('repository rejects corrupt JSON with a safe DATABASE_CORRUPT error and performs no writes or deletes', async () => {
  const { repository, database } = setup();
  database.seedSnapshot('corrupt-json', '{not-json');
  const beforeWrites = database.writes;
  await assert.rejects(repository.loadAttempt('corrupt-json'), (error) => {
    assert.equal(error.code, 'DATABASE_CORRUPT');
    assert.equal(error.category, 'database');
    assert.equal(error.safeMessageKey, 'storage.lessonAttemptCorrupt');
    assert.equal(JSON.stringify(error).includes('{not-json'), false);
    return true;
  });
  assert.equal(database.writes, beforeWrites);
  assert.equal(database.deletes, 0);
  assert.equal(database.attempts.has('corrupt-json'), true);
});

test('repository rejects malformed snapshots on append and list reads without mutating storage', async () => {
  const { repository, database } = setup();
  const valid = domain.startLessonAttempt(definition);
  const invalid = { ...valid, status: 'completed' };
  database.seedSnapshot('corrupt-shape', JSON.stringify(invalid));
  const beforeWrites = database.writes;
  await assert.rejects(repository.appendEvent('corrupt-shape', {
    type: 'attempt_interrupted', eventId: 'after-corruption',
    occurredAt: '2026-12-05T10:01:00Z',
  }), (error) => error.code === 'DATABASE_CORRUPT');
  await assert.rejects(repository.listResumableAttempts(), (error) => error.code === 'DATABASE_CORRUPT');
  await assert.rejects(repository.listRecentAttempts(), (error) => error.code === 'DATABASE_CORRUPT');
  assert.equal(database.writes, beforeWrites);
  assert.equal(database.deletes, 0);
  assert.equal(database.attempts.has('corrupt-shape'), true);
});
