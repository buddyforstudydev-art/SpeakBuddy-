import { requireNativeModule } from 'expo-modules-core';

import type { DeviceDiagnostics } from './types';

type SpeakBuddyDeviceInfoNativeModule = {
  getDiagnostics(): DeviceDiagnostics;
};

const nativeModule =
  requireNativeModule<SpeakBuddyDeviceInfoNativeModule>('SpeakBuddyDeviceInfo');

export function getDeviceDiagnostics(): DeviceDiagnostics {
  return nativeModule.getDiagnostics();
}

export function isDeviceDiagnosticsSupported(): boolean {
  return true;
}

export type { DeviceDiagnostics } from './types';
