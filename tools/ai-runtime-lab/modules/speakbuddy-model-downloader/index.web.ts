import type { EventSubscription } from 'expo-modules-core';

import type {
  ModelDownloadProgress,
  ModelDownloadResult,
} from './types';

export async function downloadModelPackResumable(
  _url: string,
  _partialFileUri: string,
  _expectedSizeBytes: number,
  _packId: string,
): Promise<ModelDownloadResult> {
  throw new Error('Resumable model downloads are available only in the Android development build.');
}

export function addModelDownloadProgressListener(
  _listener: (event: ModelDownloadProgress) => void,
): EventSubscription {
  throw new Error('Model download progress events are available only in the Android development build.');
}

export function isModelDownloaderSupported(): boolean {
  return false;
}

export type { ModelDownloadProgress, ModelDownloadResult } from './types';
