const GIB = 1024 ** 3;

/**
 * Maps total physical RAM to the provisional SpeakBuddy device tiers.
 * The Tier M band is a lab heuristic around the product spec's 6 GB device.
 *
 * @param {number} totalRamBytes
 * @returns {'Tier L' | 'Tier M candidate' | 'Tier H' | 'Unclassified'}
 */
export function classifyRamTier(totalRamBytes) {
  if (!Number.isFinite(totalRamBytes) || totalRamBytes <= 0) {
    return 'Unclassified';
  }

  const totalRamGiB = totalRamBytes / GIB;

  if (totalRamGiB <= 4) return 'Tier L';
  if (totalRamGiB >= 8) return 'Tier H';
  if (totalRamGiB >= 5 && totalRamGiB < 8) return 'Tier M candidate';

  return 'Unclassified';
}

/**
 * @param {number} bytes
 * @returns {string}
 */
export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return 'Unavailable';
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;

  const gib = bytes / GIB;
  if (gib >= 1) return `${gib.toFixed(1)} GB`;

  return `${(bytes / (1024 ** 2)).toFixed(0)} MB`;
}
