import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

function loadTypeScriptModule(path) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const context = { exports: {} };
  runInNewContext(compiled.outputText, { exports: context.exports, module: context });
  return context.exports;
}

const errors = loadTypeScriptModule('../src/domain/applicationError.ts');
const results = loadTypeScriptModule('../src/application/result.ts');

test('application error exposes stable safe metadata without raw cause fields', () => {
  const error = errors.createApplicationError({
    code: 'AUDIO_PERMISSION_DENIED',
    category: 'permission',
    recoverability: 'user_action',
    correlationId: 'local-correlation-1',
    safeMessageKey: 'error.audio.permissionDenied',
    context: { feature: 'speech', retryCount: 0 },
  });

  assert.equal(error.code, 'AUDIO_PERMISSION_DENIED');
  assert.equal(error.retryable, false);
  assert.equal(error.safeMessageKey, 'error.audio.permissionDenied');
  assert.equal(error.context.feature, 'speech');
  assert.equal(Object.hasOwn(error, 'message'), false);
  assert.equal(Object.hasOwn(error, 'stack'), false);
  assert.equal(errors.isRetryableApplicationError(error), false);
});

test('retry classification is bounded by explicit recoverability', () => {
  const retryable = errors.createApplicationError({
    code: 'DATABASE_BUSY',
    category: 'database',
    recoverability: 'retry',
    correlationId: 'local-correlation-2',
    safeMessageKey: 'error.database.busy',
  });
  const fallback = errors.createApplicationError({
    code: 'MODEL_UNAVAILABLE',
    category: 'model',
    recoverability: 'fallback',
    retryable: true,
    correlationId: 'local-correlation-3',
    safeMessageKey: 'error.model.unavailable',
  });

  assert.equal(errors.isRetryableApplicationError(retryable), true);
  assert.equal(errors.isRetryableApplicationError(fallback), false);
});

test('application error runtime guard rejects malformed and sensitive envelopes', () => {
  const valid = errors.createApplicationError({
    code: 'DATABASE_BUSY',
    category: 'database',
    recoverability: 'retry',
    correlationId: 'local-correlation-safe',
    safeMessageKey: 'error.database.busy',
    context: { feature: 'learning', retryCount: 1, schemaVersion: 2 },
  });

  assert.equal(errors.isApplicationError(valid), true);
  assert.equal(errors.isApplicationError({ ...valid, stack: 'private stack trace' }), false);
  assert.equal(errors.isApplicationError({ ...valid, context: { ...valid.context, transcript: 'private speech' } }), false);
  assert.equal(errors.isApplicationError({ ...valid, context: { retryCount: -1 } }), false);
  assert.equal(errors.isApplicationError({ ...valid, retryable: 'yes' }), false);
  assert.throws(() => errors.createApplicationError({
    code: 'DATABASE_BUSY',
    category: 'database',
    recoverability: 'retry',
    correlationId: 'local-correlation-safe',
    safeMessageKey: 'error.database.busy',
    context: { ...valid.context, transcript: 'private speech' },
  }), /Invalid application error descriptor/);
});

test('result helpers preserve success/failure values and support mapping', () => {
  const ok = results.success(4);
  const mapped = results.mapResult(ok, (value) => value * 2);
  const failed = results.failure({ code: 'DATABASE_READ_FAILED' });
  const stillFailed = results.mapResult(failed, (value) => value * 2);

  assert.equal(mapped.ok, true);
  assert.equal(mapped.value, 8);
  assert.equal(stillFailed.ok, false);
  assert.equal(stillFailed.error.code, 'DATABASE_READ_FAILED');
});
