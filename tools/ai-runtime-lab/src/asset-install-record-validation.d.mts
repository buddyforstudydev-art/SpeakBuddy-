export type AssetInstallRow = Readonly<{
  pack_id: string;
  model_version: string;
  file_name: string;
  file_uri: string;
  expected_sha256: string;
  expected_size_bytes: number;
  actual_sha256: string | null;
  actual_size_bytes: number | null;
  state: 'planned' | 'downloading' | 'downloaded-unverified' | 'verified' | 'failed' | 'removing';
  failure_reason: string | null;
  created_at_epoch_ms: number;
  updated_at_epoch_ms: number;
}>;

export function validateAssetInstallRow(value: unknown): {
  valid: boolean;
  errors: string[];
};

export function assertValidAssetInstallRow<T>(value: T): T;

export function isExpectedModelPackFileUri(
  fileUri: string,
  modelDirectoryUri: string,
  packId: string,
  fileName: string,
): boolean;
