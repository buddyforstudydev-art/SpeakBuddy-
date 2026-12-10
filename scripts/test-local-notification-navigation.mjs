import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/application/localNotificationNavigation.ts', import.meta.url), 'utf8');

function loadService(scheduler) {
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  runInNewContext(compiled.outputText, {
    exports: module.exports,
    module,
    require: (specifier) => {
      if (specifier === '@/data/localNotificationScheduler') {
        return { localNotificationScheduler: scheduler };
      }
      throw new Error('Unexpected dependency: ' + specifier);
    },
  });
  return module.exports.createLocalNotificationNavigationService(scheduler);
}

function createScheduler({ initialResponse = null, initialError = null, deferredRead = false } = {}) {
  let listener = null;
  let removed = false;
  let clearCalls = 0;
  let resolveRead;
  let rejectRead;
  const readPromise = deferredRead
    ? new Promise((resolve, reject) => { resolveRead = resolve; rejectRead = reject; })
    : initialError
      ? Promise.reject(initialError)
      : Promise.resolve(initialResponse);

  const scheduler = {
    addResponseListener(callback) {
      listener = callback;
      return { remove() { removed = true; } };
    },
    getLastResponse() { return readPromise; },
    async clearLastResponse() { clearCalls += 1; },
  };

  return {
    scheduler,
    emit(interaction) { listener?.(interaction); },
    resolveRead: (interaction) => resolveRead?.(interaction),
    rejectRead: (error) => rejectRead?.(error),
    get removed() { return removed; },
    get clearCalls() { return clearCalls; },
  };
}

function tick() {
  return new Promise((resolve) => setImmediate(resolve));
}

const learnInteraction = { destination: 'learn', interactionId: 'notification-1:100:default' };

test('live notification taps navigate only to an allowlisted learner route', () => {
  const fake = createScheduler();
  const service = loadService(fake.scheduler);
  const navigations = [];
  const unsubscribe = service.subscribe((destination) => navigations.push(destination));

  fake.emit(learnInteraction);
  fake.emit({ destination: 'settings', interactionId: 'notification-2:101:default' });
  fake.emit({ destination: 'learn', interactionId: '' });

  assert.deepEqual(navigations, ['learn']);
  unsubscribe();
  assert.equal(fake.removed, true);
});

test('cold-start notification response opens Learn and clears the consumed response', async () => {
  const fake = createScheduler({ initialResponse: learnInteraction });
  const service = loadService(fake.scheduler);
  const navigations = [];
  const unsubscribe = service.subscribe((destination) => navigations.push(destination));

  await tick();

  assert.deepEqual(navigations, ['learn']);
  assert.equal(fake.clearCalls, 1);
  unsubscribe();
});

test('live and cold-start delivery of the same notification is handled once', async () => {
  const fake = createScheduler({ deferredRead: true });
  const service = loadService(fake.scheduler);
  const navigations = [];
  const unsubscribe = service.subscribe((destination) => navigations.push(destination));

  fake.emit(learnInteraction);
  fake.resolveRead(learnInteraction);
  await tick();

  assert.deepEqual(navigations, ['learn']);
  assert.equal(fake.clearCalls, 1);
  unsubscribe();
});

test('unsubscribing before cold-start lookup resolves prevents navigation', async () => {
  const fake = createScheduler({ deferredRead: true });
  const service = loadService(fake.scheduler);
  const navigations = [];
  const unsubscribe = service.subscribe((destination) => navigations.push(destination));

  unsubscribe();
  fake.resolveRead(learnInteraction);
  await tick();

  assert.deepEqual(navigations, []);
  assert.equal(fake.removed, true);
  assert.equal(fake.clearCalls, 0);
});

test('failed cold-start notification lookup is safely ignored', async () => {
  const fake = createScheduler({ deferredRead: true });
  const service = loadService(fake.scheduler);
  const navigations = [];
  const unsubscribe = service.subscribe((destination) => navigations.push(destination));

  fake.rejectRead(new Error('synthetic notification API failure'));
  await tick();

  assert.deepEqual(navigations, []);
  unsubscribe();
});


test('deduplicates a previously handled notification even after newer interactions', () => {
  const fake = createScheduler();
  const service = loadService(fake.scheduler);
  const navigations = [];
  const unsubscribe = service.subscribe((destination) => navigations.push(destination));
  fake.emit(learnInteraction);
  fake.emit({ destination: 'learn', interactionId: 'notification-2:101:default' });
  fake.emit(learnInteraction);
  assert.deepEqual(navigations, ['learn', 'learn']);
  unsubscribe();
});

test('rejects malformed notification interaction identifiers', () => {
  const fake = createScheduler();
  const service = loadService(fake.scheduler);
  const navigations = [];
  const unsubscribe = service.subscribe((destination) => navigations.push(destination));
  fake.emit({ destination: 'learn', interactionId: { unexpected: true } });
  fake.emit({ destination: 'learn', interactionId: '   ' });
  assert.deepEqual(navigations, []);
  unsubscribe();
});


test('does not clear a newer live notification response after a stale cold-start lookup', async () => {
  const fake = createScheduler({ deferredRead: true });
  const service = loadService(fake.scheduler);
  const navigations = [];
  const unsubscribe = service.subscribe((destination) => navigations.push(destination));
  fake.emit({ destination: 'learn', interactionId: 'notification-new:200:default' });
  fake.resolveRead(learnInteraction);
  await tick();
  assert.deepEqual(navigations, ['learn', 'learn']);
  assert.equal(fake.clearCalls, 0, 'stale cold-start cleanup must not clear the newer live response');
  unsubscribe();
});

test('clears cold-start response when the live listener observed the same interaction', async () => {
  const fake = createScheduler({ deferredRead: true });
  const service = loadService(fake.scheduler);
  const navigations = [];
  const unsubscribe = service.subscribe((destination) => navigations.push(destination));
  fake.emit(learnInteraction);
  fake.resolveRead(learnInteraction);
  await tick();
  assert.deepEqual(navigations, ['learn']);
  assert.equal(fake.clearCalls, 1);
  unsubscribe();
});
