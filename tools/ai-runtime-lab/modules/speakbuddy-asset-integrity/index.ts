import { requireNativeModule } from 'expo-modules-core';

import type {
  LocalAssetIntegritySelfTest,
  LocalAssetMeasurement,
} from './types';

type SpeakBuddyAssetIntegrityNativeModule = {
  measureAppPrivateFile(fileUri: string): Promise<LocalAssetMeasurement>;
  runSelfTest(): Promise<LocalAssetIntegritySelfTest>;
};

const nativeModule = requireNativeModule<SpeakBuddyAssetIntegrityNativeModule>(
  'SpeakBuddyAssetIntegrity',
);

export function measureAppPrivateFile(fileUri: string): Promise<LocalAssetMeasurement> {
  return nativeModule.measureAppPrivateFile(fileUri);
}

export function runNativeIntegritySelfTest(): Promise<LocalAssetIntegritySelfTest> {
  return nativeModule.runSelfTest();
}

export function isAssetIntegritySupported(): boolean {
  return true;
}

export type { LocalAssetIntegritySelfTest, LocalAssetMeasurement } from './types';
