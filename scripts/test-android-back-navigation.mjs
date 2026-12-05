import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/navigation/androidBackBehavior.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
});

const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, {
  exports: moduleContext.exports,
  module: moduleContext,
});

const { resolveAndroidBackDecision } = moduleContext.exports;
const tabsLayout = readFileSync(new URL('../app/(tabs)/_layout.tsx', import.meta.url), 'utf8');
const lessonPlayer = readFileSync(new URL('../app/lesson/player/[lessonId].tsx', import.meta.url), 'utf8');

test('Back on a non-Learn tab root returns to Learn', () => {
  for (const tab of ['practice', 'words', 'progress', 'me']) {
    assert.equal(resolveAndroidBackDecision(['(tabs)', tab], 10_000, null), 'navigate-learn');
  }
});

test('Back on Learn shows an exit hint first and exits only on a second press within two seconds', () => {
  assert.equal(resolveAndroidBackDecision(['(tabs)', 'learn'], 10_000, null), 'show-exit-hint');
  assert.equal(resolveAndroidBackDecision(['(tabs)', 'learn'], 11_999, 10_000), 'exit-app');
  assert.equal(resolveAndroidBackDecision(['(tabs)', 'learn'], 12_001, 10_000), 'show-exit-hint');
});

test('Nested routes and non-tab screens preserve default navigation behaviour', () => {
  assert.equal(resolveAndroidBackDecision(['lesson', 'player', '[lessonId]'], 10_000, null), 'delegate');
  assert.equal(resolveAndroidBackDecision(['(tabs)', 'learn', 'nested'], 10_000, null), 'delegate');
  assert.equal(resolveAndroidBackDecision(['(tabs)', 'unknown'], 10_000, null), 'delegate');
  assert.equal(resolveAndroidBackDecision(['(tabs)', 'learn'], Number.NaN, null), 'delegate');
  assert.equal(resolveAndroidBackDecision(['(tabs)', 'learn'], 9_000, 10_000), 'show-exit-hint');
});

test('Tab navigator registers and cleans up the Android hardware-Back listener', () => {
  assert.match(tabsLayout, /BackHandler\.addEventListener\('hardwareBackPress'/);
  assert.match(tabsLayout, /subscription\.remove\(\)/);
  assert.match(tabsLayout, /router\.navigate\('\/\(tabs\)\/learn'\)/);
  assert.match(tabsLayout, /ToastAndroid\.show\('Press back again to exit'/);
  assert.match(tabsLayout, /Platform\.OS !== 'android'/);
});

test('Lesson-player Back opens a pause choice that preserves or explicitly abandons the attempt', () => {
  assert.match(lessonPlayer, /BackHandler\.addEventListener\('hardwareBackPress'/);
  assert.match(lessonPlayer, /Pause this sample lesson\?/);
  assert.match(lessonPlayer, /Save and exit/);
  assert.match(lessonPlayer, /End attempt/);
  assert.match(lessonPlayer, /Keep learning/);
  assert.match(lessonPlayer, /abandonLessonPreviewAttempt\(attemptId\)/);
  assert.match(lessonPlayer, /Your typed sample response is not saved/);
});
