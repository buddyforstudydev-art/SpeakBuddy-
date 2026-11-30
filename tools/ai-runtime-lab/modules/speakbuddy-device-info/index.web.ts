import type { DeviceDiagnostics } from './types';

export function getDeviceDiagnostics(): DeviceDiagnostics {
  throw new Error('Device diagnostics are available only in the Android development build.');
}

export function isDeviceDiagnosticsSupported(): boolean {
  return false;
}

export type { DeviceDiagnostics } from './types';
