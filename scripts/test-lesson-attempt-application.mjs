import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const domainSource = readFileSync(new URL('../src/domain/lessonAttemptLifecycle.ts', import.meta.url), 'utf8');
const domainCompiled = ts.transpileModule(domainSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const domainModule = { exports: {} };
runInNewContext(domainCompiled.outputText, { exports: domainModule.exports, module: domainModule });

function setup() {
  const attempts = new Map();
  const domain = domainModule.exports;
  const repository = {
    async startLessonAttemptRecord(input) {
      const snapshot = domain.startLessonAttempt(input);
      if (attempts.has(snapshot.attemptId)) throw new Error('duplicate attempt');
      attempts.set(snapshot.attemptId, snapshot);
      return snapshot;
    },
    async loadLessonAttemptRecord(id) {
      return attempts.get(id) ?? null;
    },
    async listResumableLessonAttempts() {
      return [...attempts.values()].filter((item) => item.status === 'in_progress' || item.status === 'interrupted');
    },
    async listRecentLessonAttempts(limit) {
      return [...attempts.values()]
        .sort((a, b) => Date.parse(b.lastEventAt) - Date.parse(a.lastEventAt))
        .slice(0, limit);
    },
    async appendLessonAttemptEvent(id, event) {
      const current = attempts.get(id);
      if (!current) throw new Error('missing attempt');
      const result = domain.applyLessonAttemptEvent(current, event);
      attempts.set(id, result.attempt);
      return result;
    },
  };
  const source = readFileSync(new URL('../src/application/lessonAttempt.ts', import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const moduleContext = { exports: {} };
  runInNewContext(compiled.outputText, {
    exports: moduleContext.exports,
    module: moduleContext,
    require: (specifier) => {
      if (specifier === '../data/lessonAttemptRepository') return repository;
      if (specifier === '../domain/lessonAttemptLifecycle') return domain;
      if (specifier === './learningPreview') {
        return {
          getLessonPreview: (id) => id === 'intro-basics' ? {
            id,
            title: 'Your first introduction',
            activities: [
              { id: 'repeat-hello', title: 'Repeat a useful phrase', type: 'repeat' },
              { id: 'read-intro', title: 'Read a short introduction', type: 'read-aloud' },
              { id: 'complete-name', title: 'Complete the sentence', type: 'sentence-completion' },
              { id: 'quick-question', title: 'Answer a simple question', type: 'quick-fire-qa' },
              { id: 'listen-pick', title: 'Choose what you understood', type: 'listen-and-pick' },
              { id: 'guided-dialogue', title: 'Try a short introduction', type: 'guided-dialogue' },
            ],
          } : null,
        };
      }
      throw new Error('Unexpected dependency: ' + specifier);
    },
    Date,
  });
  return { service: moduleContext.exports, attempts, repository };
}


test('lesson player scopes async load and action callbacks to the mounted lesson route', () => {
  const player = readFileSync(new URL('../app/lesson/player/[lessonId].tsx', import.meta.url), 'utf8');
  assert.match(player, /const mountedRef = useRef\(false\)/);
  assert.match(player, /const lessonGenerationRef = useRef\(0\)/);
  assert.match(player, /function isCurrentGeneration\(generation: number\)/);
  assert.match(player, /mountedRef\.current && lessonGenerationRef\.current === generation/);
  assert.match(player, /const generation = \+\+lessonGenerationRef\.current/);
  assert.match(player, /if \(!isCurrentGeneration\(generation\)\) return/);
  assert.match(player, /if \(isCurrentGeneration\(generation\)\) setPersistenceError\(true\)/);
  assert.match(player, /if \(isCurrentGeneration\(generation\)\) actionLocked\.current = false/);
  assert.match(player, /lessonGenerationRef\.current \+= 1/);
});


test('background interruption preserves the active activity and resumes the same attempt', async () => {
  const { service, attempts } = setup();
  const activityIds = ['repeat-hello', 'read-intro', 'complete-name'];
  const started = await service.openLessonPreviewAttempt('intro-basics', activityIds);
  const interrupted = await service.interruptLessonPreviewAttempt(started.attemptId);
  assert.equal(interrupted.status, 'interrupted');
  assert.equal(interrupted.currentActivityId, 'repeat-hello');
  assert.equal(interrupted.activities[0].status, 'in_progress');
  assert.equal(interrupted.activities[1].status, 'not_started');

  const resumed = await service.openLessonPreviewAttempt('intro-basics', activityIds);
  assert.equal(resumed.attemptId, started.attemptId);
  assert.equal(resumed.status, 'in_progress');
  assert.equal(resumed.currentActivityId, 'repeat-hello');
  assert.equal(attempts.size, 1);
});

test('concurrent background interruption requests share one persisted event', async () => {
  const { service, attempts, repository } = setup();
  const started = await service.openLessonPreviewAttempt('intro-basics', ['repeat-hello', 'read-intro']);
  const originalLoad = repository.loadLessonAttemptRecord;
  let releaseLoad;
  let loadStarted;
  const startedLoading = new Promise((resolve) => { loadStarted = resolve; });
  const loadGate = new Promise((resolve) => { releaseLoad = resolve; });
  let loads = 0;
  repository.loadLessonAttemptRecord = async (attemptId) => {
    loads += 1;
    loadStarted();
    await loadGate;
    return originalLoad(attemptId);
  };

  const first = service.interruptLessonPreviewAttempt(started.attemptId);
  await startedLoading;
  const second = service.interruptLessonPreviewAttempt(started.attemptId);
  assert.equal(first, second, 'simultaneous lifecycle requests should share one promise');
  assert.equal(loads, 1);
  releaseLoad();

  const [one, two] = await Promise.all([first, second]);
  assert.equal(one.status, 'interrupted');
  assert.equal(two.status, 'interrupted');
  assert.equal(attempts.get(started.attemptId).eventReceipts.length, 2,
    'the interruption should add exactly one event after the initial activity-start event');
});

test('completed and abandoned attempts are not changed by background interruption', async () => {
  const { service } = setup();
  const completed = await service.openLessonPreviewAttempt('intro-basics', ['repeat-hello']);
  await service.completeLessonPreviewActivity(completed.attemptId, 'repeat-hello', null);
  assert.equal(await service.interruptLessonPreviewAttempt(completed.attemptId), null);

  const abandoned = await service.openLessonPreviewAttempt('intro-basics', ['repeat-hello', 'read-intro']);
  await service.abandonLessonPreviewAttempt(abandoned.attemptId);
  assert.equal(await service.interruptLessonPreviewAttempt(abandoned.attemptId), null);
});

test('lesson player persists background interruption and resumes from the saved activity', () => {
  const player = readFileSync(new URL('../app/lesson/player/[lessonId].tsx', import.meta.url), 'utf8');
  assert.match(player, /AppState\.addEventListener\('change'/);
  assert.match(player, /nextAppState === 'background'/);
  assert.match(player, /interruptLessonPreviewAttempt\(attemptId\)/);
  assert.match(player, /setBackgroundInterrupted\(true\)/);
  assert.match(player, /function resumePreview\(\)/);
  assert.match(player, /openLessonPreviewAttempt\(activeLesson\.id/);
  assert.match(player, /onPress=\{resumePreview\}/);
  assert.match(player, /loading=\{resumeBusy\}/);
});

test('opens a new preview attempt and starts its first activity', async () => {
  const { service, attempts } = setup();
  const snapshot = await service.openLessonPreviewAttempt('intro-basics', ['greeting', 'intro']);
  assert.equal(snapshot.lessonId, 'intro-basics');
  assert.equal(snapshot.lessonVersion, 'preview-v1');
  assert.equal(snapshot.status, 'in_progress');
  assert.equal(snapshot.currentActivityId, 'greeting');
  assert.equal(attempts.size, 1);
});

test('required skipped activity is revisited and cannot produce a completed summary', async () => {
  const { service, repository } = setup();
  const ids = ['repeat-hello', 'read-intro', 'complete-name', 'quick-question', 'listen-pick', 'guided-dialogue'];
  const started = await service.openLessonPreviewAttempt('intro-basics', ids);
  assert.equal(await service.getCompletedLessonPreviewSummary('intro-basics', started.attemptId), null);
  const skipped = await service.skipLessonPreviewActivity(started.attemptId, ids[0]);
  assert.equal(skipped.activityId, ids[1]);
  assert.equal(skipped.attempt.activities[0].status, 'skipped');
  assert.equal(skipped.attempt.activities[0].completedAt, null);
  assert.equal(await service.getSkippedRequiredActivityCount(started.attemptId), 1);
  let current = skipped.attempt;
  for (let index = 1; index < ids.length - 1; index += 1) current = await service.completeLessonPreviewActivity(current.attemptId, ids[index], ids[index + 1]);
  await assert.rejects(service.completeLessonPreviewActivity(current.attemptId, ids[5], null), /Required lesson activities and assessment conditions must be complete first/);
  const pending = await repository.loadLessonAttemptRecord(started.attemptId);
  assert.equal(pending.status, 'in_progress'); assert.equal(pending.activities[0].status, 'skipped'); assert.equal(pending.activities[5].status, 'completed');
  assert.equal(await service.getCompletedLessonPreviewSummary('intro-basics', started.attemptId), null);
  const revisited = await service.openLessonPreviewAttempt('intro-basics', ids);
  assert.equal(revisited.currentActivityId, ids[0]); assert.equal(revisited.activities[0].status, 'in_progress');
  await assert.rejects(service.skipLessonPreviewActivity(revisited.attemptId, ids[0]), /No other unfinished activity is available/);
  const completed = await service.completeLessonPreviewActivity(revisited.attemptId, ids[0], ids[1]);
  assert.equal(completed.status, 'completed'); assert.equal(completed.activities.every((item) => item.status === 'completed'), true);
  assert.equal(await service.getSkippedRequiredActivityCount(started.attemptId), 0);
  const summary = await service.getCompletedLessonPreviewSummary('intro-basics', started.attemptId);
  assert.equal(summary.lessonTitle, 'Your first introduction'); assert.equal(summary.completedActivityCount, 6); assert.equal(summary.totalActivityCount, 6);
  assert.equal(summary.activities.every((item) => item.status === 'completed'), true);
  assert.equal(await service.getCompletedLessonPreviewSummary('wrong-lesson', started.attemptId), null);
  assert.equal(await service.getCompletedLessonPreviewSummary('intro-basics', 'missing-attempt'), null);
});

test('completes an activity and starts the next without persisting learner response data', async () => {
  const { service, attempts } = setup();
  const started = await service.openLessonPreviewAttempt('intro-basics', ['greeting', 'intro']);
  const next = await service.completeLessonPreviewActivity(started.attemptId, 'greeting', 'intro');
  assert.equal(next.currentActivityId, 'intro');
  assert.equal(next.activities[0].status, 'completed');
  const serialized = JSON.stringify([...attempts.values()]);
  assert.equal(serialized.includes('response'), false);
  assert.equal(serialized.includes('transcript'), false);
  assert.equal(serialized.includes('audioUri'), false);
});

test('completes the attempt only after the final activity is completed', async () => {
  const { service } = setup();
  const started = await service.openLessonPreviewAttempt('intro-basics', ['greeting', 'intro']);
  const second = await service.completeLessonPreviewActivity(started.attemptId, 'greeting', 'intro');
  const completed = await service.completeLessonPreviewActivity(second.attemptId, 'intro', null);
  assert.equal(completed.status, 'completed');
  assert.equal(completed.activities.every((item) => item.status === 'completed'), true);
  assert.ok(completed.completedAt);
});

test('resumes an interrupted attempt at its existing active activity', async () => {
  const { service, attempts } = setup();
  const started = await service.openLessonPreviewAttempt('intro-basics', ['greeting', 'intro']);
  const domain = domainModule.exports;
  const interrupted = domain.applyLessonAttemptEvent(started, {
    type: 'attempt_interrupted',
    eventId: 'test-interrupt',
    occurredAt: started.lastEventAt,
  }).attempt;
  attempts.set(started.attemptId, interrupted);
  const resumed = await service.openLessonPreviewAttempt('intro-basics', ['greeting', 'intro']);
  assert.equal(resumed.attemptId, started.attemptId);
  assert.equal(resumed.status, 'in_progress');
  assert.equal(resumed.currentActivityId, 'greeting');
});

test('does not accept or persist raw sample responses as part of the application contract', async () => {
  const { service, attempts } = setup();
  const started = await service.openLessonPreviewAttempt('intro-basics', ['greeting']);
  assert.equal(service.completeLessonPreviewActivity.length, 3);
  await service.completeLessonPreviewActivity(started.attemptId, 'greeting', null);
  const serialized = JSON.stringify([...attempts.values()]);
  assert.equal(serialized.includes('answerText'), false);
  assert.equal(serialized.includes('sample response'), false);
});

test('refuses to resume an attempt against a changed activity definition', async () => {
  const { service } = setup();
  await service.openLessonPreviewAttempt('intro-basics', ['greeting', 'intro']);
  await assert.rejects(
    service.openLessonPreviewAttempt('intro-basics', ['greeting', 'new-activity']),
    /different activity definition/,
  );
});

test('rejects an out-of-order next activity without completing the current activity', async () => {
  const { service, attempts, repository } = setup();
  const started = await service.openLessonPreviewAttempt('intro-basics', ['greeting', 'intro', 'closing']);
  await assert.rejects(
    service.completeLessonPreviewActivity(started.attemptId, 'greeting', 'closing'),
    /does not match the saved lesson sequence/,
  );
  const unchanged = await repository.loadLessonAttemptRecord(started.attemptId);
  assert.equal(unchanged.currentActivityId, 'greeting');
  assert.equal(unchanged.activities[0].status, 'in_progress');
  assert.equal(attempts.size, 1);
});

test('rejects a premature final completion when a later activity remains', async () => {
  const { service, repository } = setup();
  const started = await service.openLessonPreviewAttempt('intro-basics', ['greeting', 'intro']);
  await assert.rejects(
    service.completeLessonPreviewActivity(started.attemptId, 'greeting', null),
    /does not match the saved lesson sequence/,
  );
  const unchanged = await repository.loadLessonAttemptRecord(started.attemptId);
  assert.equal(unchanged.currentActivityId, 'greeting');
  assert.equal(unchanged.status, 'in_progress');
});

test('recovers when the process stops after activity completion but before next activity start', async () => {
  const { service, attempts } = setup();
  const started = await service.openLessonPreviewAttempt('intro-basics', ['greeting', 'intro']);
  const domain = domainModule.exports;
  const completedFirst = domain.applyLessonAttemptEvent(started, {
    type: 'activity_completed',
    eventId: 'simulated-process-stop-completion',
    occurredAt: started.lastEventAt,
    activityId: 'greeting',
  }).attempt;
  attempts.set(started.attemptId, completedFirst);

  const resumed = await service.openLessonPreviewAttempt('intro-basics', ['greeting', 'intro']);
  assert.equal(resumed.attemptId, started.attemptId);
  assert.equal(resumed.currentActivityId, 'intro');
  assert.equal(resumed.activities[0].status, 'completed');
  assert.equal(resumed.activities[1].status, 'in_progress');
});

test('exposes only safe labels and counts for the most recent resumable preview', async () => {
  const { service } = setup();
  const started = await service.openLessonPreviewAttempt('intro-basics', [
    'repeat-hello', 'read-intro', 'complete-name', 'quick-question', 'listen-pick', 'guided-dialogue',
  ]);
  await service.completeLessonPreviewActivity(started.attemptId, 'repeat-hello', 'read-intro');
  const preview = await service.getResumableLessonPreview();
  assert.deepEqual(JSON.parse(JSON.stringify(preview)), {
    lessonId: 'intro-basics',
    lessonTitle: 'Your first introduction',
    currentActivityTitle: 'Read a short introduction',
    completedActivityCount: 1,
    totalActivityCount: 6,
  });
  assert.equal(Object.hasOwn(preview, 'attemptId'), false);
  assert.equal(Object.hasOwn(preview, 'response'), false);
});

test('abandons an active sample attempt and removes it from resumable attempts', async () => {
  const { service } = setup();
  const started = await service.openLessonPreviewAttempt('intro-basics', ['greeting', 'intro']);
  const abandoned = await service.abandonLessonPreviewAttempt(started.attemptId);
  assert.equal(abandoned.status, 'abandoned');
  assert.ok(abandoned.abandonedAt);
  assert.equal(abandoned.currentActivityId, 'greeting');
  assert.deepEqual(await service.getResumableLessonPreview(), null);
  const restarted = await service.openLessonPreviewAttempt('intro-basics', ['greeting', 'intro']);
  assert.notEqual(restarted.attemptId, started.attemptId);
  assert.equal(restarted.status, 'in_progress');
});

test('abandons an interrupted sample attempt and rejects repeated abandonment', async () => {
  const { service, attempts } = setup();
  const started = await service.openLessonPreviewAttempt('intro-basics', ['greeting', 'intro']);
  const domain = domainModule.exports;
  const interrupted = domain.applyLessonAttemptEvent(started, {
    type: 'attempt_interrupted',
    eventId: 'interrupted-before-abandon',
    occurredAt: started.lastEventAt,
  }).attempt;
  attempts.set(started.attemptId, interrupted);
  const abandoned = await service.abandonLessonPreviewAttempt(started.attemptId);
  assert.equal(abandoned.status, 'abandoned');
  await assert.rejects(
    service.abandonLessonPreviewAttempt(started.attemptId),
    /Only an active sample lesson attempt can be ended/,
  );
});

test('does not abandon completed attempts', async () => {
  const { service } = setup();
  const started = await service.openLessonPreviewAttempt('intro-basics', ['greeting']);
  await service.completeLessonPreviewActivity(started.attemptId, 'greeting', null);
  await assert.rejects(
    service.abandonLessonPreviewAttempt(started.attemptId),
    /Only an active sample lesson attempt can be ended/,
  );
});

test('projects completed and abandoned previews into safe sample activity history', async () => {
  const { service } = setup();
  const activityIds = ['repeat-hello', 'read-intro', 'complete-name', 'quick-question', 'listen-pick', 'guided-dialogue'];
  const abandonedStart = await service.openLessonPreviewAttempt('intro-basics', activityIds);
  await service.abandonLessonPreviewAttempt(abandonedStart.attemptId);

  let completedAttempt = await service.openLessonPreviewAttempt('intro-basics', activityIds);
  for (let index = 0; index < activityIds.length; index += 1) {
    completedAttempt = await service.completeLessonPreviewActivity(
      completedAttempt.attemptId, activityIds[index], activityIds[index + 1] ?? null,
    );
  }

  const history = await service.getLessonPreviewHistory(5);
  assert.equal(history.length, 2);
  const completed = history.find((item) => item.status === 'completed');
  const abandoned = history.find((item) => item.status === 'abandoned');
  assert.ok(completed);
  assert.ok(abandoned);
  assert.equal(completed.lessonTitle, 'Your first introduction');
  assert.equal(completed.completedActivityCount, 6);
  assert.equal(completed.totalActivityCount, 6);
  assert.equal(completed.currentActivityTitle, null);
  assert.equal(abandoned.completedActivityCount, 0);
  assert.equal(abandoned.totalActivityCount, 6);
  assert.equal(abandoned.currentActivityTitle, 'Repeat a useful phrase');

  const serialized = JSON.stringify(history);
  assert.equal(serialized.includes('eventReceipts'), false);
  assert.equal(serialized.includes('satisfiedAssessmentIds'), false);
  assert.equal(serialized.includes('answerText'), false);
  assert.equal(serialized.includes('transcript'), false);
  await assert.rejects(service.getLessonPreviewHistory(0), /limit must be an integer/);
});

test('refuses to present saved preview history against a changed activity definition', async () => {
  const { service } = setup();
  await service.openLessonPreviewAttempt('intro-basics', ['legacy-activity']);
  await assert.rejects(service.getLessonPreviewHistory(), /older activity definition/);
});
