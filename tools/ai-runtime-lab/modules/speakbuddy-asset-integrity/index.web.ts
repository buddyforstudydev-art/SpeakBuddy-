import type { LocalAssetMeasurement } from './types';

export async function measureAppPrivateFile(
  _fileUri: string,
): Promise<LocalAssetMeasurement> {
  throw new Error('Local model-file integrity measurement is available only in the Android development build.');
}

export function isAssetIntegritySupported(): boolean {
  return false;
}

export type { LocalAssetMeasurement } from './types';
