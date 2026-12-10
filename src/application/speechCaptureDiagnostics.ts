import { capturePcmDiagnostics as captureNativePcmDiagnostics, stopPcmCapture } from '../../modules/speakbuddy-audio';
import type { PcmCaptureDiagnostics } from '../../modules/speakbuddy-audio/types';
import { createApplicationError, type ApplicationError } from '../domain/applicationError';

const FRAME_DURATION_MS = 30;
const SAMPLE_RATE_HZ = 16_000;
const FRAME_SAMPLES = 480;
let captureInFlight = false;

class SpeechCaptureBusyError extends Error {
  constructor() {
    super('A speech capture is already in progress.');
    this.name = 'SpeechCaptureBusyError';
  }
}

const STOP_REASONS = ['duration_reached', 'user', 'app_background', 'screen_unmounted', 'module_destroyed'] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** Rejects malformed native payloads before UI or application code can trust them. */
export function validateCaptureDuration(durationMs: number): void {
  if (!Number.isSafeInteger(durationMs) || durationMs < 1_000 || durationMs > 5_000 || durationMs % FRAME_DURATION_MS !== 0) {
    throw new RangeError('Capture duration must be 1000–5000 ms in 30 ms increments.');
  }
}

export function validatePcmCaptureDiagnostics(
  value: unknown,
  expectedDurationMs: number,
): PcmCaptureDiagnostics {
  validateCaptureDuration(expectedDurationMs);
  if (!isRecord(value)) throw new TypeError('Native speech diagnostics returned an invalid result.');

  const numericFields = [
    'requestedDurationMs', 'sampleRateHz', 'channelCount',
    'bitsPerSample', 'frameDurationMs', 'frameSamples', 'samplesCaptured',
    'completeFramesCaptured', 'partialSamples', 'capturedAudioDurationMs', 'rms', 'peak',
  ] as const;
  if (numericFields.some((field) => !isFiniteNumber(value[field]))) {
    throw new TypeError('Native speech diagnostics contained invalid measurements.');
  }
  const wallDurationMs = value.wallDurationMs;
  if (!isFiniteNumber(wallDurationMs)) {
    throw new TypeError('Native speech diagnostics contained invalid measurements.');
  }

  const samples = value.samplesCaptured as number;
  const sampleRate = value.sampleRateHz as number;
  const rms = value.rms as number;
  const peak = value.peak as number;
  const stopReason = value.stopReason;
  const valid =
    value.requestedDurationMs === expectedDurationMs &&
    wallDurationMs >= 0 &&
    sampleRate === SAMPLE_RATE_HZ &&
    value.channelCount === 1 &&
    value.bitsPerSample === 16 &&
    value.frameDurationMs === FRAME_DURATION_MS &&
    value.frameSamples === FRAME_SAMPLES &&
    Number.isSafeInteger(samples) && samples >= 0 &&
    samples <= SAMPLE_RATE_HZ * expectedDurationMs / 1_000 &&
    value.completeFramesCaptured === Math.floor(samples / FRAME_SAMPLES) &&
    value.partialSamples === samples % FRAME_SAMPLES &&
    Math.abs((value.capturedAudioDurationMs as number) - samples * 1_000 / sampleRate) < 0.01 &&
    rms >= 0 && rms <= 1 &&
    peak >= 0 && peak <= 1 &&
    typeof value.privacySensitiveCapture === 'boolean' &&
    STOP_REASONS.includes(stopReason as typeof STOP_REASONS[number]) &&
    value.rawAudioPersisted === false &&
    value.rawPcmReturnedToJavaScript === false;

  if (!valid) throw new TypeError('Native speech diagnostics failed the PCM contract.');
  return Object.freeze({ ...value }) as PcmCaptureDiagnostics;
}

export async function captureSpeechDiagnostics(
  durationMs = 4_800,
): Promise<PcmCaptureDiagnostics> {
  validateCaptureDuration(durationMs);
  if (captureInFlight) throw new SpeechCaptureBusyError();
  captureInFlight = true;
  try {
    const nativeResult: unknown = await captureNativePcmDiagnostics(durationMs);
    return validatePcmCaptureDiagnostics(nativeResult, durationMs);
  } finally {
    captureInFlight = false;
  }
}

export function stopSpeechDiagnosticsCapture(reason: 'user' | 'screen_unmounted' = 'user'): boolean {
  return stopPcmCapture(reason);
}

export function normalizeSpeechCaptureError(error: unknown, correlationId: string): ApplicationError {
  if (error instanceof SpeechCaptureBusyError) {
    return createApplicationError({
      code: 'AUDIO_CAPTURE_FAILED', category: 'lifecycle', recoverability: 'user_action',
      correlationId, safeMessageKey: 'speech.capture.alreadyActive', context: { feature: 'speech' },
    });
  }
  if (error instanceof RangeError) {
    return createApplicationError({
      code: 'VALIDATION_FAILED', category: 'validation', recoverability: 'user_action',
      correlationId, safeMessageKey: 'speech.capture.invalidDuration', context: { feature: 'speech' },
    });
  }
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  if (message.includes('permission') || message.includes('securityexception')) {
    return createApplicationError({
      code: 'AUDIO_PERMISSION_DENIED', category: 'permission', recoverability: 'user_action',
      correlationId, safeMessageKey: 'speech.capture.permissionDenied', context: { feature: 'speech' },
    });
  }
  return createApplicationError({
    code: 'AUDIO_CAPTURE_FAILED', category: 'lifecycle', recoverability: 'retry', retryable: true,
    correlationId, safeMessageKey: 'speech.capture.failed', context: { feature: 'speech' },
  });
}

export function getSpeechCaptureErrorMessage(error: ApplicationError): string {
  switch (error.safeMessageKey) {
    case 'speech.capture.alreadyActive':
      return 'A microphone check is already running. Wait for it to finish before starting another.';
    case 'speech.capture.invalidDuration':
      return 'The requested capture duration is not supported.';
    case 'speech.capture.permissionDenied':
      return 'Microphone permission is unavailable. Check Android app permissions and try again.';
    default:
      return 'The microphone check could not be completed. Try again.';
  }
}
