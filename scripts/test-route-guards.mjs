import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/navigation/guards.ts', import.meta.url), 'utf8');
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

const { canEnterLearnerTabs, resolveInitialDestination } = moduleContext.exports;

test('a new learner is routed to welcome', () => {
  assert.equal(resolveInitialDestination(null), '/welcome');
});

test('an incomplete learner resumes onboarding', () => {
  assert.equal(
    resolveInitialDestination({ onboardingCompleted: false, diagnosticStatus: 'not_started' }),
    '/onboarding',
  );
  assert.equal(canEnterLearnerTabs(false), false);
});

test('a completed learner is offered the diagnostic until it is deferred', () => {
  assert.equal(
    resolveInitialDestination({ onboardingCompleted: true, diagnosticStatus: 'not_started' }),
    '/diagnostic',
  );
});

test('a learner who deferred the diagnostic can enter Learn', () => {
  assert.equal(
    resolveInitialDestination({ onboardingCompleted: true, diagnosticStatus: 'deferred' }),
    '/(tabs)/learn',
  );
  assert.equal(canEnterLearnerTabs(true), true);
});

test('a signed-out local learner returns to Welcome without losing onboarding completion', () => {
  const completed = { onboardingCompleted: true, diagnosticStatus: 'deferred' };
  assert.equal(resolveInitialDestination(completed, false), '/welcome');
  assert.equal(canEnterLearnerTabs(true, false), false);
  assert.equal(resolveInitialDestination(completed, true), '/(tabs)/learn');
  assert.equal(canEnterLearnerTabs(true, true), true);
});
