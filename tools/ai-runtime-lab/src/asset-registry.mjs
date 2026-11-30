const SHA256_PATTERN = /^[a-f0-9]{64}$/i;
const REGISTRY_SCHEMA_VERSION = 1;

function isPositiveSafeInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function normalizeDigest(value) {
  return typeof value === 'string' ? value.toLowerCase() : '';
}

export function createUnverifiedAssetRecord({
  packId,
  modelVersion,
  fileName,
  fileUri,
  expectedSha256,
  expectedSizeBytes,
}) {
  if (typeof packId !== 'string' || packId.trim().length === 0) {
    throw new TypeError('packId is required.');
  }
  if (typeof modelVersion !== 'string' || modelVersion.trim().length === 0) {
    throw new TypeError('modelVersion is required.');
  }
  if (typeof fileName !== 'string' || fileName.trim().length === 0) {
    throw new TypeError('fileName is required.');
  }
  if (typeof fileUri !== 'string' || !/^file:\/\//.test(fileUri)) {
    throw new TypeError('fileUri must be an app-private file:// URI.');
  }
  if (typeof expectedSha256 !== 'string' || !SHA256_PATTERN.test(expectedSha256)) {
    throw new TypeError('expectedSha256 must be a valid SHA-256 digest.');
  }
  if (!isPositiveSafeInteger(expectedSizeBytes)) {
    throw new TypeError('expectedSizeBytes must be a positive safe integer.');
  }

  return {
    schemaVersion: REGISTRY_SCHEMA_VERSION,
    packId,
    modelVersion,
    fileName,
    fileUri,
    expectedSha256: normalizeDigest(expectedSha256),
    expectedSizeBytes,
    actualSha256: null,
    actualSizeBytes: null,
    state: 'downloaded-unverified',
    failureReason: null,
  };
}

export function verifyAssetIntegrity(record, measuredAsset) {
  if (!record || record.schemaVersion !== REGISTRY_SCHEMA_VERSION) {
    return { verified: false, reason: 'Unsupported or missing registry record.' };
  }
  if (!measuredAsset || typeof measuredAsset !== 'object') {
    return { verified: false, reason: 'Local asset measurements are missing.' };
  }

  const actualSha256 = normalizeDigest(measuredAsset.sha256);
  const actualSizeBytes = measuredAsset.sizeBytes;

  if (!SHA256_PATTERN.test(actualSha256)) {
    return { verified: false, reason: 'Computed SHA-256 digest is invalid.' };
  }
  if (!isPositiveSafeInteger(actualSizeBytes)) {
    return { verified: false, reason: 'Measured file size is invalid.' };
  }
  if (!SHA256_PATTERN.test(normalizeDigest(record.expectedSha256))) {
    return { verified: false, reason: 'Expected SHA-256 digest is invalid.' };
  }
  if (!isPositiveSafeInteger(record.expectedSizeBytes)) {
    return { verified: false, reason: 'Expected file size is invalid.' };
  }
  if (actualSha256 !== normalizeDigest(record.expectedSha256)) {
    return { verified: false, reason: 'SHA-256 mismatch.' };
  }
  if (actualSizeBytes !== record.expectedSizeBytes) {
    return { verified: false, reason: 'File size mismatch.' };
  }

  return { verified: true, reason: null };
}

export function applyAssetIntegrityResult(record, measuredAsset) {
  const result = verifyAssetIntegrity(record, measuredAsset);
  const actualSha256 = measuredAsset && typeof measuredAsset.sha256 === 'string'
    ? normalizeDigest(measuredAsset.sha256)
    : null;
  const actualSizeBytes = measuredAsset && isPositiveSafeInteger(measuredAsset.sizeBytes)
    ? measuredAsset.sizeBytes
    : null;

  return {
    ...record,
    actualSha256,
    actualSizeBytes,
    state: result.verified ? 'verified' : 'failed',
    failureReason: result.reason,
  };
}

export function isAssetLoadable(record) {
  if (!record || record.schemaVersion !== REGISTRY_SCHEMA_VERSION) return false;
  if (record.state !== 'verified') return false;
  if (typeof record.fileUri !== 'string' || !/^file:\/\//.test(record.fileUri)) return false;
  if (!SHA256_PATTERN.test(normalizeDigest(record.expectedSha256))) return false;
  if (!SHA256_PATTERN.test(normalizeDigest(record.actualSha256))) return false;
  if (normalizeDigest(record.expectedSha256) !== normalizeDigest(record.actualSha256)) return false;
  return isPositiveSafeInteger(record.expectedSizeBytes) &&
    record.expectedSizeBytes === record.actualSizeBytes;
}
