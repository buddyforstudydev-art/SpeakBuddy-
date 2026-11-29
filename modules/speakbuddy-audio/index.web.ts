import type { PcmCaptureDiagnostics } from './types';

export function capturePcmDiagnostics(): Promise<PcmCaptureDiagnostics> {
  return Promise.reject(new Error('The native PCM capture proof of concept is Android-only.'));
}

export function stopPcmCapture(): boolean {
  return false;
}

export type { PcmCaptureDiagnostics } from './types';
