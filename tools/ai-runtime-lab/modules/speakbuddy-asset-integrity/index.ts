import { requireNativeModule } from 'expo-modules-core';

import type { LocalAssetMeasurement } from './types';

type SpeakBuddyAssetIntegrityNativeModule = {
  measureAppPrivateFile(fileUri: string): Promise<LocalAssetMeasurement>;
};

const nativeModule = requireNativeModule<SpeakBuddyAssetIntegrityNativeModule>(
  'SpeakBuddyAssetIntegrity',
);

export function measureAppPrivateFile(fileUri: string): Promise<LocalAssetMeasurement> {
  return nativeModule.measureAppPrivateFile(fileUri);
}

export function isAssetIntegritySupported(): boolean {
  return true;
}

export type { LocalAssetMeasurement } from './types';
