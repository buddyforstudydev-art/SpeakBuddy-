import type {
  LocalAssetIntegritySelfTest,
  LocalAssetMeasurement,
} from './types';

export async function measureAppPrivateFile(
  _fileUri: string,
): Promise<LocalAssetMeasurement> {
  throw new Error('Local model-file integrity measurement is available only in the Android development build.');
}

export async function runNativeIntegritySelfTest(): Promise<LocalAssetIntegritySelfTest> {
  throw new Error('The native integrity self-test is available only in the Android development build.');
}

export function isAssetIntegritySupported(): boolean {
  return false;
}

export type { LocalAssetIntegritySelfTest, LocalAssetMeasurement } from './types';
