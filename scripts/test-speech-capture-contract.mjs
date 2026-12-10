import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/application/speechCaptureDiagnostics.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
let nativeCapture = async () => validResult();
const module = { exports: {} };
runInNewContext(compiled.outputText, {
  exports: module.exports,
  module,
  require: (specifier) => {
    if (specifier === '../../modules/speakbuddy-audio') {
      return { capturePcmDiagnostics: (...args) => nativeCapture(...args), stopPcmCapture: () => true };
    }
    if (specifier === '../../modules/speakbuddy-audio/types') return {};
    if (specifier === '../domain/applicationError') return {
      createApplicationError: (descriptor) => ({ retryable: descriptor.retryable ?? descriptor.recoverability === 'retry', ...descriptor }),
    };
    throw new Error('Unexpected import: ' + specifier);
  },
  Object, Array, Number, Math, TypeError, RangeError, Error,
});
const { validatePcmCaptureDiagnostics, captureSpeechDiagnostics, normalizeSpeechCaptureError, getSpeechCaptureErrorMessage } = module.exports;

function validResult(overrides = {}) {
  return {
    requestedDurationMs: 4800, wallDurationMs: 4800, sampleRateHz: 16000,
    privacySensitiveCapture: true, channelCount: 1, bitsPerSample: 16,
    frameDurationMs: 30, frameSamples: 480, samplesCaptured: 76800,
    completeFramesCaptured: 160, partialSamples: 0, capturedAudioDurationMs: 4800,
    rms: 0.12, peak: 0.42, stopReason: 'duration_reached',
    rawAudioPersisted: false, rawPcmReturnedToJavaScript: false, ...overrides,
  };
}

test('accepts a consistent complete native PCM diagnostics payload', () => {
  const result = validatePcmCaptureDiagnostics(validResult(), 4800);
  assert.equal(result.samplesCaptured, 76800);
  assert.equal(Object.isFrozen(result), true);
});

test('accepts a consistent user-cancelled partial capture without calling it complete', () => {
  const result = validatePcmCaptureDiagnostics(validResult({
    samplesCaptured: 481, completeFramesCaptured: 1, partialSamples: 1,
    capturedAudioDurationMs: 30.0625, stopReason: 'user',
  }), 4800);
  assert.equal(result.stopReason, 'user');
  assert.equal(result.partialSamples, 1);
});

test('rejects unsupported duration before trusting native output', () => {
  for (const duration of [0, 999, 1001, 5010, 6000, 4.8]) {
    assert.throws(() => validatePcmCaptureDiagnostics(validResult(), duration), RangeError);
  }
});

test('rejects malformed sample accounting and unexpected PCM format', () => {
  assert.throws(() => validatePcmCaptureDiagnostics(validResult({ partialSamples: 1 }), 4800), /PCM contract/);
  assert.throws(() => validatePcmCaptureDiagnostics(validResult({ sampleRateHz: 44100 }), 4800), /PCM contract/);
  assert.throws(() => validatePcmCaptureDiagnostics(validResult({ completeFramesCaptured: 159 }), 4800), /PCM contract/);
});

test('rejects unsafe privacy flags, invalid measurements and unknown stop reasons', () => {
  assert.throws(() => validatePcmCaptureDiagnostics(validResult({ rawAudioPersisted: true }), 4800), /PCM contract/);
  assert.throws(() => validatePcmCaptureDiagnostics(validResult({ rawPcmReturnedToJavaScript: true }), 4800), /PCM contract/);
  assert.throws(() => validatePcmCaptureDiagnostics(validResult({ peak: 2 }), 4800), /PCM contract/);
  assert.throws(() => validatePcmCaptureDiagnostics(validResult({ stopReason: 'network_upload' }), 4800), /PCM contract/);
  assert.throws(() => validatePcmCaptureDiagnostics('not an object', 4800), /invalid result/);
});

test('application capture service validates the native response', async () => {
  const result = await captureSpeechDiagnostics();
  assert.equal(result.requestedDurationMs, 4800);
});

test('permission failures become actionable safe application errors without raw native messages', () => {
  const error = normalizeSpeechCaptureError(new Error('SecurityException: microphone permission denied'), 'speech-test-1');
  assert.equal(error.code, 'AUDIO_PERMISSION_DENIED');
  assert.equal(error.recoverability, 'user_action');
  assert.equal(getSpeechCaptureErrorMessage(error).includes('SecurityException'), false);
});

test('unexpected native failures are normalized to retryable safe errors', () => {
  const error = normalizeSpeechCaptureError(new Error('private native stack and device detail'), 'speech-test-2');
  assert.equal(error.code, 'AUDIO_CAPTURE_FAILED');
  assert.equal(error.retryable, true);
  assert.equal(getSpeechCaptureErrorMessage(error).includes('private native'), false);
});

test('invalid duration is reported as a non-retryable user-action validation error', () => {
  const error = normalizeSpeechCaptureError(new RangeError('internal detail'), 'speech-test-3');
  assert.equal(error.code, 'VALIDATION_FAILED');
  assert.equal(error.recoverability, 'user_action');
});


test('prevents overlapping capture requests without disturbing the active request', async () => {
  let resolveFirst;
  nativeCapture = () => new Promise((resolve) => { resolveFirst = resolve; });
  const first = captureSpeechDiagnostics();
  await Promise.resolve();
  await assert.rejects(captureSpeechDiagnostics(), /already in progress/i);
  resolveFirst(validResult());
  const result = await first;
  assert.equal(result.stopReason, 'duration_reached');
  nativeCapture = async () => validResult();
});

test('releases the single-flight guard after native capture failure', async () => {
  nativeCapture = async () => { throw new Error('native failure'); };
  await assert.rejects(captureSpeechDiagnostics(), /native failure/);
  nativeCapture = async () => validResult();
  const result = await captureSpeechDiagnostics();
  assert.equal(result.samplesCaptured, 76800);
});
