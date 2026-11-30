export type AssetRegistryState =
  | 'planned'
  | 'downloading'
  | 'downloaded-unverified'
  | 'verified'
  | 'failed'
  | 'removing';

export type AssetRegistryRecord = {
  schemaVersion: 1;
  packId: string;
  modelVersion: string;
  fileName: string;
  fileUri: string;
  expectedSha256: string;
  expectedSizeBytes: number;
  actualSha256: string | null;
  actualSizeBytes: number | null;
  state: AssetRegistryState;
  failureReason: string | null;
};

export type MeasuredAsset = {
  sha256: string;
  sizeBytes: number;
};

export function createUnverifiedAssetRecord(input: {
  packId: string;
  modelVersion: string;
  fileName: string;
  fileUri: string;
  expectedSha256: string;
  expectedSizeBytes: number;
}): AssetRegistryRecord;

export function verifyAssetIntegrity(
  record: AssetRegistryRecord,
  measuredAsset: MeasuredAsset,
): { verified: boolean; reason: string | null };

export function applyAssetIntegrityResult(
  record: AssetRegistryRecord,
  measuredAsset: MeasuredAsset,
): AssetRegistryRecord;

export function isAssetLoadable(record: AssetRegistryRecord): boolean;
