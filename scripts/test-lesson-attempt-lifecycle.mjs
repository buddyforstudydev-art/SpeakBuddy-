import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/lessonAttemptLifecycle.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { startLessonAttempt, applyLessonAttemptEvent, canCompleteLessonAttempt } = moduleContext.exports;

function createAttempt() {
  return startLessonAttempt({
    attemptId: 'attempt-001',
    lessonId: 'lesson-greetings',
    lessonVersion: '1.0',
    startedAt: '2026-12-04T10:00:00Z',
    activities: [
      { id: 'objective-intro', required: true },
      { id: 'guided-practice', required: true },
      { id: 'optional-transfer', required: false },
    ],
    requiredAssessmentIds: ['lesson-check'],
  });
}

function apply(attempt, event) {
  return applyLessonAttemptEvent(attempt, event).attempt;
}

test('creates an attempt from versioned lesson configuration without mastery fields', () => {
  const attempt = createAttempt();
  assert.equal(attempt.status, 'in_progress');
  assert.equal(attempt.lessonVersion, '1.0');
  assert.equal(attempt.activities.length, 3);
  assert.equal(attempt.activities[0].status, 'not_started');
  assert.equal(canCompleteLessonAttempt(attempt), false);
  assert.equal(Object.hasOwn(attempt, 'mastery'), false);
  assert.equal(Object.hasOwn(attempt, 'score'), false);
});

test('completes only after all configured required activities and assessment conditions', () => {
  let attempt = createAttempt();
  attempt = apply(attempt, { type: 'activity_started', eventId: 'e1', occurredAt: '2026-12-04T10:01:00Z', activityId: 'objective-intro' });
  attempt = apply(attempt, { type: 'activity_checkpointed', eventId: 'e2', occurredAt: '2026-12-04T10:02:00Z', activityId: 'objective-intro', checkpointSequence: 1 });
  attempt = apply(attempt, { type: 'activity_completed', eventId: 'e3', occurredAt: '2026-12-04T10:03:00Z', activityId: 'objective-intro' });
  assert.equal(canCompleteLessonAttempt(attempt), false);
  assert.throws(() => apply(attempt, { type: 'attempt_completed', eventId: 'e4', occurredAt: '2026-12-04T10:04:00Z' }), /Required lesson activities/);
  attempt = apply(attempt, { type: 'activity_started', eventId: 'e5', occurredAt: '2026-12-04T10:05:00Z', activityId: 'guided-practice' });
  attempt = apply(attempt, { type: 'activity_completed', eventId: 'e6', occurredAt: '2026-12-04T10:06:00Z', activityId: 'guided-practice' });
  assert.equal(canCompleteLessonAttempt(attempt), false);
  attempt = apply(attempt, { type: 'assessment_requirement_satisfied', eventId: 'e7', occurredAt: '2026-12-04T10:07:00Z', requirementId: 'lesson-check', evidenceRef: 'local-evidence-001' });
  assert.equal(canCompleteLessonAttempt(attempt), true);
  attempt = apply(attempt, { type: 'attempt_completed', eventId: 'e8', occurredAt: '2026-12-04T10:08:00Z' });
  assert.equal(attempt.status, 'completed');
  assert.equal(attempt.completedAt, '2026-12-04T10:08:00.000Z');
  assert.equal(Object.hasOwn(attempt, 'mastery'), false);
  assert.equal(Object.hasOwn(attempt, 'cefrLevel'), false);
});

test('interruption preserves the active activity checkpoint and resume continues its sequence', () => {
  let attempt = createAttempt();
  attempt = apply(attempt, { type: 'activity_started', eventId: 'r1', occurredAt: '2026-12-04T10:01:00Z', activityId: 'objective-intro' });
  attempt = apply(attempt, { type: 'activity_checkpointed', eventId: 'r2', occurredAt: '2026-12-04T10:02:00Z', activityId: 'objective-intro', checkpointSequence: 1 });
  attempt = apply(attempt, { type: 'attempt_interrupted', eventId: 'r3', occurredAt: '2026-12-04T10:03:00Z' });
  assert.equal(attempt.status, 'interrupted');
  assert.equal(attempt.currentActivityId, 'objective-intro');
  assert.throws(() => apply(attempt, { type: 'activity_checkpointed', eventId: 'r4', occurredAt: '2026-12-04T10:04:00Z', activityId: 'objective-intro', checkpointSequence: 2 }), /Resume the lesson attempt/);
  attempt = apply(attempt, { type: 'attempt_resumed', eventId: 'r5', occurredAt: '2026-12-04T10:05:00Z' });
  attempt = apply(attempt, { type: 'activity_checkpointed', eventId: 'r6', occurredAt: '2026-12-04T10:06:00Z', activityId: 'objective-intro', checkpointSequence: 2 });
  assert.equal(attempt.activities[0].checkpointSequence, 2);
  assert.equal(attempt.activities[0].lastCheckpointAt, '2026-12-04T10:06:00.000Z');
});

test('identical event replay is idempotent and event ID reuse with different data is rejected', () => {
  const attempt = createAttempt();
  const event = { type: 'activity_started', eventId: 'dup-1', occurredAt: '2026-12-04T10:01:00Z', activityId: 'objective-intro' };
  const once = applyLessonAttemptEvent(attempt, event);
  const twice = applyLessonAttemptEvent(once.attempt, event);
  assert.equal(once.outcome, 'applied');
  assert.equal(twice.outcome, 'duplicate');
  assert.deepEqual(JSON.parse(JSON.stringify(twice.attempt)), JSON.parse(JSON.stringify(once.attempt)));
  assert.throws(() => applyLessonAttemptEvent(once.attempt, { ...event, activityId: 'guided-practice' }), /cannot be reused/);
});

test('required skipped activity blocks completion but may be restarted', () => {
  let attempt = createAttempt();
  attempt = apply(attempt, { type: 'activity_skipped', eventId: 's1', occurredAt: '2026-12-04T10:01:00Z', activityId: 'objective-intro' });
  assert.equal(canCompleteLessonAttempt(attempt), false);
  attempt = apply(attempt, { type: 'activity_started', eventId: 's2', occurredAt: '2026-12-04T10:02:00Z', activityId: 'objective-intro' });
  attempt = apply(attempt, { type: 'activity_completed', eventId: 's3', occurredAt: '2026-12-04T10:03:00Z', activityId: 'objective-intro' });
  assert.equal(attempt.activities[0].status, 'completed');
});

test('rejects invalid definitions, unknown activities and out-of-order events', () => {
  assert.throws(() => startLessonAttempt({
    attemptId: 'bad', lessonId: 'lesson', lessonVersion: '1', startedAt: '2026-02-31T10:00:00Z',
    activities: [{ id: 'a', required: true }],
  }), /valid ISO 8601/);
  assert.throws(() => startLessonAttempt({
    attemptId: 'bad', lessonId: 'lesson', lessonVersion: '1', startedAt: '2026-12-04T10:00:00Z',
    activities: [{ id: 'a', required: false }],
  }), /at least one required completion condition/);
  const attempt = createAttempt();
  assert.throws(() => apply(attempt, { type: 'activity_started', eventId: 'bad-time', occurredAt: '2026-02-31T10:01:00Z', activityId: 'objective-intro' }), /valid ISO 8601/);
  assert.throws(() => apply(attempt, { type: 'activity_started', eventId: 'unknown', occurredAt: '2026-12-04T10:01:00Z', activityId: 'missing' }), /does not belong/);
  let started = apply(attempt, { type: 'activity_started', eventId: 't1', occurredAt: '2026-12-04T10:02:00Z', activityId: 'objective-intro' });
  assert.throws(() => apply(started, { type: 'activity_completed', eventId: 't2', occurredAt: '2026-12-04T10:01:00Z', activityId: 'objective-intro' }), /chronological order/);
});

test('terminal attempts cannot accept more events and cannot store speech or raw answer fields', () => {
  let attempt = createAttempt();
  attempt = apply(attempt, { type: 'attempt_abandoned', eventId: 'a1', occurredAt: '2026-12-04T10:01:00Z' });
  assert.equal(attempt.status, 'abandoned');
  assert.throws(() => apply(attempt, { type: 'attempt_resumed', eventId: 'a2', occurredAt: '2026-12-04T10:02:00Z' }), /terminal/);
  assert.equal(Object.hasOwn(attempt, 'transcript'), false);
  assert.equal(Object.hasOwn(attempt, 'audioUri'), false);
});
test('replays an ordered local event history deterministically, including interruptions', () => {
  const events = [
    { type: 'activity_started', eventId: 'p1', occurredAt: '2026-12-04T10:01:00Z', activityId: 'objective-intro' },
    { type: 'activity_checkpointed', eventId: 'p2', occurredAt: '2026-12-04T10:02:00Z', activityId: 'objective-intro', checkpointSequence: 1 },
    { type: 'attempt_interrupted', eventId: 'p3', occurredAt: '2026-12-04T10:03:00Z' },
    { type: 'attempt_resumed', eventId: 'p4', occurredAt: '2026-12-04T10:04:00Z' },
    { type: 'activity_checkpointed', eventId: 'p5', occurredAt: '2026-12-04T10:05:00Z', activityId: 'objective-intro', checkpointSequence: 2 },
    { type: 'activity_completed', eventId: 'p6', occurredAt: '2026-12-04T10:06:00Z', activityId: 'objective-intro' },
  ];
  const input = {
    definition: {
      attemptId: 'attempt-replay',
      lessonId: 'lesson-greetings',
      lessonVersion: '1.0',
      startedAt: '2026-12-04T10:00:00Z',
      activities: [{ id: 'objective-intro', required: true }],
    },
    events,
  };
  const first = moduleContext.exports.replayLessonAttempt(input);
  const second = moduleContext.exports.replayLessonAttempt(input);
  assert.equal(first.appliedEventCount, 6);
  assert.equal(first.duplicateEventCount, 0);
  assert.equal(first.attempt.status, 'in_progress');
  assert.equal(first.attempt.activities[0].checkpointSequence, 2);
  assert.equal(first.attempt.activities[0].status, 'completed');
  assert.deepEqual(JSON.parse(JSON.stringify(second)), JSON.parse(JSON.stringify(first)));
});

test('replayed event history safely ignores exact duplicate delivery', () => {
  const start = {
    attemptId: 'attempt-duplicate-history',
    lessonId: 'lesson-greetings',
    lessonVersion: '1.0',
    startedAt: '2026-12-04T10:00:00Z',
    activities: [{ id: 'objective-intro', required: true }],
  };
  const event = {
    type: 'activity_started', eventId: 'duplicate-history-event',
    occurredAt: '2026-12-04T10:01:00Z', activityId: 'objective-intro',
  };
  const result = moduleContext.exports.replayLessonAttempt({
    definition: start, events: [event, event],
  });
  assert.equal(result.appliedEventCount, 1);
  assert.equal(result.duplicateEventCount, 1);
  assert.equal(result.attempt.currentActivityId, 'objective-intro');
});

test('event replay rejects out-of-order and event-ID-conflicting histories', () => {
  const definition = {
    attemptId: 'attempt-invalid-history',
    lessonId: 'lesson-greetings',
    lessonVersion: '1.0',
    startedAt: '2026-12-04T10:00:00Z',
    activities: [{ id: 'objective-intro', required: true }, { id: 'guided-practice', required: true }],
  };
  const first = {
    type: 'activity_started', eventId: 'history-event',
    occurredAt: '2026-12-04T10:02:00Z', activityId: 'objective-intro',
  };
  const earlier = {
    type: 'activity_completed', eventId: 'history-complete',
    occurredAt: '2026-12-04T10:01:00Z', activityId: 'objective-intro',
  };
  assert.throws(() => moduleContext.exports.replayLessonAttempt({
    definition, events: [first, earlier],
  }), /chronological order/);
  assert.throws(() => moduleContext.exports.replayLessonAttempt({
    definition, events: [first, { ...first, activityId: 'guided-practice' }],
  }), /cannot be reused/);
});