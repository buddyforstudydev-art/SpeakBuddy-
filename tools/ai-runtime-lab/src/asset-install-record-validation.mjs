const INSTALL_STATES = [
  'planned',
  'downloading',
  'downloaded-unverified',
  'verified',
  'failed',
  'removing',
];

const ROW_KEYS = [
  'pack_id',
  'model_version',
  'file_name',
  'file_uri',
  'expected_sha256',
  'expected_size_bytes',
  'actual_sha256',
  'actual_size_bytes',
  'state',
  'failure_reason',
  'created_at_epoch_ms',
  'updated_at_epoch_ms',
].sort();

const PACK_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,79}$/;
const VERSION_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._+-]{0,127}$/;
const FILE_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,199}$/;
const SHA256_PATTERN = /^[a-f0-9]{64}$/i;

function parseSafeFileUri(uri, allowTrailingSlash = false) {
  if (typeof uri !== 'string' || uri.length === 0 || uri.length > 4096) {
    return null;
  }

  // Inspect the raw path before URL normalization so literal or encoded
  // traversal segments cannot disappear during URL parsing.
  const rawMatch = /^file:\/\/([^/?#]*)(\/[^?#]*)$/i.exec(uri);
  if (!rawMatch || rawMatch[1] !== '') return null;

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(rawMatch[2]);
  } catch {
    return null;
  }

  if (decodedPath.includes('\\') || decodedPath.includes(String.fromCharCode(0))) return null;
  const segments = decodedPath.split('/').slice(1);
  if (allowTrailingSlash && decodedPath.endsWith('/')) segments.pop();
  if (segments.length === 0 || segments.some((segment) =>
    segment.length === 0 || segment === '.' || segment === '..'
  )) {
    return null;
  }

  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    return null;
  }

  if (
    parsed.protocol !== 'file:' ||
    parsed.hostname !== '' ||
    parsed.username !== '' ||
    parsed.password !== '' ||
    parsed.search !== '' ||
    parsed.hash !== ''
  ) {
    return null;
  }

  return { decodedPath, segments };
}

export function isExpectedModelPackFileUri(
  fileUri,
  modelDirectoryUri,
  packId,
  fileName,
) {
  if (
    typeof packId !== 'string' ||
    !PACK_ID_PATTERN.test(packId) ||
    typeof fileName !== 'string' ||
    !FILE_NAME_PATTERN.test(fileName) ||
    fileName === '.' ||
    fileName === '..'
  ) {
    return false;
  }

  const file = parseSafeFileUri(fileUri);
  const root = parseSafeFileUri(modelDirectoryUri, true);
  if (!file || !root) return false;

  const rootPath = root.decodedPath.replace(/\/+$/, '');
  const expectedPath = rootPath + '/' + packId + '/' + fileName;
  return file.decodedPath === expectedPath;
}

export function validateAssetInstallRow(value) {
  const errors = [];
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { valid: false, errors: ['The registry row must be an object.'] };
  }

  const keys = Object.keys(value).sort();
  if (
    keys.length !== ROW_KEYS.length ||
    keys.some((key, index) => key !== ROW_KEYS[index])
  ) {
    errors.push('The registry row does not match the stored schema.');
  }

  const row = value;
  if (typeof row.pack_id !== 'string' || !PACK_ID_PATTERN.test(row.pack_id)) {
    errors.push('The registry pack ID is invalid.');
  }
  if (typeof row.model_version !== 'string' || !VERSION_PATTERN.test(row.model_version)) {
    errors.push('The registry model version is invalid.');
  }
  if (
    typeof row.file_name !== 'string' ||
    !FILE_NAME_PATTERN.test(row.file_name) ||
    row.file_name === '.' ||
    row.file_name === '..'
  ) {
    errors.push('The registry filename is invalid.');
  }

  const file = parseSafeFileUri(row.file_uri);
  if (
    !file ||
    typeof row.pack_id !== 'string' ||
    typeof row.file_name !== 'string' ||
    file.segments.length < 3 ||
    file.segments[file.segments.length - 3] !== 'model-packs' ||
    file.segments[file.segments.length - 2] !== row.pack_id ||
    file.segments[file.segments.length - 1] !== row.file_name
  ) {
    errors.push('The registry file URI is outside its expected model-pack location.');
  }

  if (typeof row.expected_sha256 !== 'string' || !SHA256_PATTERN.test(row.expected_sha256)) {
    errors.push('The expected SHA-256 digest is invalid.');
  }
  if (!Number.isSafeInteger(row.expected_size_bytes) || row.expected_size_bytes <= 0) {
    errors.push('The expected model size is invalid.');
  }

  const actualDigestMissing = row.actual_sha256 === null;
  const actualSizeMissing = row.actual_size_bytes === null;
  if (actualDigestMissing !== actualSizeMissing) {
    errors.push('The measured digest and size must be stored together.');
  }
  if (!actualDigestMissing && (typeof row.actual_sha256 !== 'string' || !SHA256_PATTERN.test(row.actual_sha256))) {
    errors.push('The measured SHA-256 digest is invalid.');
  }
  if (!actualSizeMissing && (!Number.isSafeInteger(row.actual_size_bytes) || row.actual_size_bytes <= 0)) {
    errors.push('The measured model size is invalid.');
  }

  if (typeof row.state !== 'string' || !INSTALL_STATES.includes(row.state)) {
    errors.push('The registry install state is invalid.');
  } else if (row.state === 'verified') {
    if (
      actualDigestMissing ||
      actualSizeMissing ||
      typeof row.expected_sha256 !== 'string' ||
      typeof row.actual_sha256 !== 'string' ||
      row.actual_sha256.toLowerCase() !== row.expected_sha256.toLowerCase() ||
      row.actual_size_bytes !== row.expected_size_bytes
    ) {
      errors.push('A verified registry row must contain matching measured integrity values.');
    }
  }

  if (row.failure_reason !== null) {
    if (
      typeof row.failure_reason !== 'string' ||
      row.failure_reason.trim().length === 0 ||
      row.failure_reason.length > 8192
    ) {
      errors.push('The registry failure reason is invalid.');
    } else if (row.state !== 'failed') {
      errors.push('Only failed registry rows may contain a failure reason.');
    }
  } else if (row.state === 'failed') {
    errors.push('A failed registry row must contain a safe failure reason.');
  }

  if (
    !Number.isSafeInteger(row.created_at_epoch_ms) ||
    row.created_at_epoch_ms <= 0 ||
    !Number.isSafeInteger(row.updated_at_epoch_ms) ||
    row.updated_at_epoch_ms < row.created_at_epoch_ms
  ) {
    errors.push('The registry timestamps are invalid.');
  }

  return { valid: errors.length === 0, errors };
}

export function assertValidAssetInstallRow(value) {
  const result = validateAssetInstallRow(value);
  if (!result.valid) {
    // Never include raw SQLite values in an exception shown by the UI.
    throw new Error('The local model asset registry contains an invalid or unsafe record.');
  }
  return value;
}
