import { requireNativeModule } from 'expo-modules-core';

import type { PcmCaptureDiagnostics } from './types';

type SpeakBuddyAudioNativeModule = {
  capturePcmDiagnostics(durationMs: number): Promise<PcmCaptureDiagnostics>;
  stopPcmCapture(reason: 'user' | 'screen_unmounted'): boolean;
};

const nativeModule = requireNativeModule<SpeakBuddyAudioNativeModule>('SpeakBuddyAudio');

export function capturePcmDiagnostics(durationMs = 5000): Promise<PcmCaptureDiagnostics> {
  return nativeModule.capturePcmDiagnostics(durationMs);
}

export function stopPcmCapture(reason: 'user' | 'screen_unmounted' = 'user'): boolean {
  return nativeModule.stopPcmCapture(reason);
}

export type { PcmCaptureDiagnostics } from './types';
