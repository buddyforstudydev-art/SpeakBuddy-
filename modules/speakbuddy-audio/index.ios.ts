import type { PcmCaptureDiagnostics } from './types';

/** iOS adapter: native capture has not been implemented or approved for this platform. */
export function capturePcmDiagnostics(_durationMs = 5000): Promise<PcmCaptureDiagnostics> {
  return Promise.reject(new Error('SpeakBuddy microphone diagnostics are currently supported only on Android.'));
}

export function stopPcmCapture(_reason: 'user' | 'screen_unmounted' = 'user'): boolean {
  return false;
}

export type { PcmCaptureDiagnostics } from './types';
