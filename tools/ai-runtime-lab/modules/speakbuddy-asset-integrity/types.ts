export type LocalAssetMeasurement = {
  sha256: string;
  sizeBytes: number;
};

export type LocalAssetIntegritySelfTest = {
  expectedSha256: string;
  actualSha256: string;
  expectedSizeBytes: number;
  actualSizeBytes: number;
  passed: boolean;
};
