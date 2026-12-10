import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

function loadTypeScriptModule(path, requireModule = () => {
  throw new Error('Unexpected module dependency');
}) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const context = { exports: {} };
  runInNewContext(compiled.outputText, {
    exports: context.exports,
    module: context,
    require: requireModule,
  });
  return context.exports;
}

const applicationErrors = loadTypeScriptModule('../src/domain/applicationError.ts');
const policy = loadTypeScriptModule(
  '../src/domain/asyncResourceErrorPolicy.ts',
  (specifier) => {
    if (specifier === './applicationError') return applicationErrors;
    throw new Error(`Unexpected import: ${specifier}`);
  },
);
const hookSource = readFileSync(new URL('../src/hooks/useAsyncResource.ts', import.meta.url), 'utf8');
const progressSource = readFileSync(new URL('../app/(tabs)/progress.tsx', import.meta.url), 'utf8');

function createError(overrides = {}) {
  return applicationErrors.createApplicationError({
    code: 'DATABASE_BUSY',
    category: 'database',
    recoverability: 'retry',
    correlationId: 'async-resource-correlation',
    safeMessageKey: 'error.database.busy',
    context: { feature: 'progress', retryCount: 1 },
    ...overrides,
  });
}

test('async-resource normalization copies only a validated safe application-error envelope', () => {
  const original = createError();
  const safe = policy.getSafeAsyncResourceError(original);

  assert.deepEqual(
    { ...safe, ...(safe?.context ? { context: { ...safe.context } } : {}) },
    { ...original, ...(original.context ? { context: { ...original.context } } : {}) },
  );
  assert.notEqual(safe, original);
  assert.notEqual(safe.context, original.context);
  assert.equal(Object.isFrozen(safe), true);
  assert.equal(Object.isFrozen(safe.context), true);
  assert.equal(policy.getSafeAsyncResourceError({ ...original, sql: 'SELECT private learner data' }), undefined);
});

test('raw Error instances, stacks and malformed rejection values are discarded', () => {
  const raw = Object.assign(new Error('SQLite statement contains private content'), {
    code: 'DATABASE_CORRUPT',
    category: 'database',
    recoverability: 'terminal_for_feature',
    retryable: false,
    correlationId: 'raw-error-correlation',
    safeMessageKey: 'storage.lessonAttemptCorrupt',
  });

  assert.equal(policy.getSafeAsyncResourceError(raw), undefined);
  assert.equal(policy.getSafeAsyncResourceError(new Error('private stack and SQL')), undefined);
  assert.equal(policy.getSafeAsyncResourceError(null), undefined);
  assert.equal(policy.getSafeAsyncResourceError({ message: 'private text', stack: 'private stack' }), undefined);
});

test('retry policy permits unknown and explicitly retryable errors only', () => {
  assert.equal(policy.shouldOfferAsyncResourceRetry(undefined), true);
  assert.equal(policy.shouldOfferAsyncResourceRetry(createError()), true);
  assert.equal(policy.shouldOfferAsyncResourceRetry(createError({
    code: 'DATABASE_READ_FAILED',
    safeMessageKey: 'error.database.readFailed',
  })), true);
  assert.equal(policy.shouldOfferAsyncResourceRetry(createError({
    code: 'MODEL_UNAVAILABLE',
    category: 'model',
    recoverability: 'fallback',
    retryable: true,
    safeMessageKey: 'error.model.unavailable',
  })), false);
});

test('terminal local database corruption never offers retry, even with an inconsistent retry flag', () => {
  const corrupt = createError({
    code: 'DATABASE_CORRUPT',
    recoverability: 'terminal_for_feature',
    retryable: false,
    safeMessageKey: 'storage.lessonAttemptCorrupt',
  });
  const inconsistentCorrupt = { ...corrupt, retryable: true };

  assert.equal(policy.shouldOfferAsyncResourceRetry(corrupt), false);
  assert.equal(policy.shouldOfferAsyncResourceRetry(inconsistentCorrupt), false);
});

test('useAsyncResource stores only the normalized safe error and preserves unknown-error redaction', () => {
  assert.match(hookSource, /error:\s*unknown/);
  assert.match(hookSource, /getSafeAsyncResourceError\(error\)/);
  assert.match(hookSource, /error:\s*safeError/);
  assert.doesNotMatch(hookSource, /setState\(\{\s*status:\s*'error',\s*error\s*\}\)/s);
});

test('Progress suppresses Retry for corruption and keeps it for unknown or retryable errors', () => {
  assert.match(progressSource, /historyError\?\.code === 'DATABASE_CORRUPT'/);
  assert.match(progressSource, /shouldOfferAsyncResourceRetry\(historyError\)/);
  assert.match(progressSource, /actionLabel:\s*'Retry'/);
  assert.match(progressSource, /SpeakBuddy has not changed or reset the stored record/);
  assert.match(progressSource, /historyCanRetry\s*\?\s*\{/);
  assert.match(progressSource, /Your skill areas remain available/);
  assert.match(progressSource, /Sample activity history/);
  assert.match(progressSource, /history\.state\.status === 'loading'/);
  assert.match(progressSource, /history\.state\.status === 'success' && history\.state\.value\.length === 0/);
});


test('useAsyncResource does not start the loader when its effect was cleaned up before the first microtask', () => {
  assert.match(hookSource, /void Promise\.resolve\(\)\.then\(async \(\) => \{/);
  assert.match(hookSource, /if \(!active\) return;[\s\S]*?const value = await load\(\)/);
  assert.match(hookSource, /return \(\) => \{\s*active = false;/);
});

test('useAsyncResource ignores both success and error after an in-flight request becomes stale', () => {
  assert.match(hookSource, /const value = await load\(\);\s*if \(active\) \{\s*setSnapshot\(\{ load, attempt, state: \{ status: 'success', value \} \}\);\s*\}/);
  assert.match(hookSource, /catch \(error: unknown\) \{\s*if \(!active\) return;\s*const safeError = getSafeAsyncResourceError\(error\);\s*setSnapshot\(/);
  assert.doesNotMatch(hookSource, /\.then\(load\)/);
});


test('useAsyncResource hides a previous result immediately when the loader identity changes', () => {
  assert.match(hookSource, /type AsyncResourceSnapshot<T>/);
  assert.match(hookSource, /load: \(\) => Promise<T>/);
  assert.match(hookSource, /snapshot\?\.load === load/);
  assert.match(hookSource, /snapshot\.attempt === attempt/);
  assert.match(hookSource, /: \{ status: 'loading' \}/);
});

test('useAsyncResource hides a previous result immediately when retry generation changes', () => {
  assert.match(hookSource, /const \[attempt, setAttempt\] = useState\(0\)/);
  assert.match(hookSource, /snapshot\.attempt === attempt/);
  assert.match(hookSource, /setAttempt\(\(current\) => current \+ 1\)/);
  assert.match(hookSource, /state: \{ status: 'loading' \}/);
});
