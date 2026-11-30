import {
  isAssetIntegritySupported,
  measureAppPrivateFile,
} from '../modules/speakbuddy-asset-integrity';
import {
  applyAssetIntegrityResult,
  isAssetLoadable,
  type AssetRegistryRecord,
} from './asset-registry.mjs';

/**
 * Measures the bytes of an app-private file on Android and applies the
 * manifest comparison gate. The registry remains in-memory until a durable
 * storage adapter is added.
 */
export async function verifyInstalledAsset(
  record: AssetRegistryRecord,
): Promise<AssetRegistryRecord> {
  if (!isAssetIntegritySupported()) {
    throw new Error('Asset integrity measurement requires the Android development build.');
  }

  const measured = await measureAppPrivateFile(record.fileUri);
  return applyAssetIntegrityResult(record, measured);
}

export function canLoadVerifiedAsset(record: AssetRegistryRecord): boolean {
  return isAssetLoadable(record);
}
