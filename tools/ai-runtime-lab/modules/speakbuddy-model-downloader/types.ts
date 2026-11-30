export type ModelDownloadProgress = {
  packId: string;
  bytesDownloaded: number;
  expectedSizeBytes: number;
  resumedFromBytes: number;
};

export type ModelDownloadResult = {
  fileUri: string;
  sizeBytes: number;
  resumedFromBytes: number;
  alreadyComplete: boolean;
};
