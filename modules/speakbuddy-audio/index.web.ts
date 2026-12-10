import type { PcmCaptureDiagnostics } from './types';

/** Web preview adapter: this module deliberately never imports Android native code. */
function unsupported(): never {
  throw new Error('SpeakBuddy microphone diagnostics are available only in the Android development build.');
}

export function capturePcmDiagnostics(_durationMs = 5000): Promise<PcmCaptureDiagnostics> {
  return Promise.reject(new Error('SpeakBuddy microphone diagnostics are available only in the Android development build.'));
}

export function stopPcmCapture(_reason: 'user' | 'screen_unmounted' = 'user'): boolean {
  return false;
}

export type { PcmCaptureDiagnostics } from './types';
