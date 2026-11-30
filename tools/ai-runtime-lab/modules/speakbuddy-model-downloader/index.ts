import {
  requireNativeModule,
  type EventSubscription,
  type NativeModule,
} from 'expo-modules-core';

import type {
  ModelDownloadProgress,
  ModelDownloadResult,
} from './types';

type ModelDownloaderEvents = {
  onModelDownloadProgress: (event: ModelDownloadProgress) => void;
};

declare class SpeakBuddyModelDownloaderNativeModule extends NativeModule<ModelDownloaderEvents> {
  downloadResumable(
    url: string,
    partialFileUri: string,
    expectedSizeBytes: number,
    packId: string,
  ): Promise<ModelDownloadResult>;
}

const nativeModule = requireNativeModule<SpeakBuddyModelDownloaderNativeModule>(
  'SpeakBuddyModelDownloader',
);

export function downloadModelPackResumable(
  url: string,
  partialFileUri: string,
  expectedSizeBytes: number,
  packId: string,
): Promise<ModelDownloadResult> {
  return nativeModule.downloadResumable(
    url,
    partialFileUri,
    expectedSizeBytes,
    packId,
  );
}

export function addModelDownloadProgressListener(
  listener: (event: ModelDownloadProgress) => void,
): EventSubscription {
  return nativeModule.addListener('onModelDownloadProgress', listener);
}

export function isModelDownloaderSupported(): boolean {
  return true;
}

export type { ModelDownloadProgress, ModelDownloadResult } from './types';
