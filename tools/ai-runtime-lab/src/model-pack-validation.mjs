const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SAFE_FILE_NAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,180}$/;
const SHA256_PATTERN = /^[a-f0-9]{64}$/i;
const CATEGORIES = new Set(['vad', 'stt', 'llm', 'tts']);
const ROLES = new Set(['selected-baseline', 'fallback', 'optional']);
const TIERS = new Set(['Tier L', 'Tier M', 'Tier H']);
const LICENSE_REVIEW_STATES = new Set([
  'needs-artifact-review',
  'approved',
  'blocked',
]);

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNullableString(value) {
  return value === null || isNonEmptyString(value);
}

function validateArtifact(artifact, path, errors) {
  if (!artifact || typeof artifact !== 'object' || Array.isArray(artifact)) {
    errors.push(path + ' must be an object.');
    return;
  }

  const fields = ['modelVersion', 'fileName', 'sizeBytes', 'sha256', 'downloadUrl'];
  for (const field of fields) {
    if (!Object.prototype.hasOwnProperty.call(artifact, field)) {
      errors.push(path + '.' + field + ' must be explicitly set, using null when undecided.');
    }
  }

  if (!isNullableString(artifact.modelVersion)) {
    errors.push(path + '.modelVersion must be a string or null.');
  }
  if (!isNullableString(artifact.fileName)) {
    errors.push(path + '.fileName must be a string or null.');
  }
  if (
    artifact.fileName !== null &&
    (typeof artifact.fileName !== 'string' || !SAFE_FILE_NAME_PATTERN.test(artifact.fileName))
  ) {
    errors.push(path + '.fileName must be a safe basename without path separators or traversal segments.');
  }
  if (
    artifact.sizeBytes !== null &&
    (!Number.isSafeInteger(artifact.sizeBytes) || artifact.sizeBytes <= 0)
  ) {
    errors.push(path + '.sizeBytes must be a positive safe integer or null.');
  }
  if (
    artifact.sha256 !== null &&
    (typeof artifact.sha256 !== 'string' || !SHA256_PATTERN.test(artifact.sha256))
  ) {
    errors.push(path + '.sha256 must be a 64-character hexadecimal SHA-256 digest or null.');
  }
  if (artifact.downloadUrl !== null) {
    if (!isNonEmptyString(artifact.downloadUrl)) {
      errors.push(path + '.downloadUrl must be an HTTPS URL or null.');
    } else {
      try {
        const parsed = new URL(artifact.downloadUrl);
        if (parsed.protocol !== 'https:') errors.push(path + '.downloadUrl must use HTTPS.');
      } catch {
        errors.push(path + '.downloadUrl must be a valid HTTPS URL.');
      }
    }
  }

  const configured = fields.map((field) => artifact[field] !== null);
  if (configured.some(Boolean) && !configured.every(Boolean)) {
    errors.push(path + ' must provide version, filename, byte size, SHA-256 and HTTPS URL together before download is enabled.');
  }
}

function validateLicense(license, path, errors) {
  if (!license || typeof license !== 'object' || Array.isArray(license)) {
    errors.push(path + ' must be an object.');
    return;
  }

  for (const field of ['declaredSpdx', 'licenseUrl', 'redistributionAllowed', 'reviewStatus']) {
    if (!Object.prototype.hasOwnProperty.call(license, field)) {
      errors.push(path + '.' + field + ' must be explicitly declared.');
    }
  }

  if (!isNullableString(license.declaredSpdx)) {
    errors.push(path + '.declaredSpdx must be a non-empty SPDX identifier or null.');
  }

  if (license.licenseUrl !== null) {
    if (!isNonEmptyString(license.licenseUrl)) {
      errors.push(path + '.licenseUrl must be an HTTPS URL or null.');
    } else {
      try {
        const parsed = new URL(license.licenseUrl);
        if (parsed.protocol !== 'https:') errors.push(path + '.licenseUrl must use HTTPS.');
      } catch {
        errors.push(path + '.licenseUrl must be a valid HTTPS URL.');
      }
    }
  }

  if (
    license.redistributionAllowed !== null &&
    typeof license.redistributionAllowed !== 'boolean'
  ) {
    errors.push(path + '.redistributionAllowed must be true, false or null.');
  }

  if (!LICENSE_REVIEW_STATES.has(license.reviewStatus)) {
    errors.push(path + '.reviewStatus is invalid.');
  }

  if (
    license.reviewStatus === 'approved' &&
    license.redistributionAllowed !== true
  ) {
    errors.push(path + ' cannot be approved unless redistributionAllowed is true.');
  }

  if (
    license.reviewStatus === 'approved' &&
    !isNonEmptyString(license.declaredSpdx) &&
    !isNonEmptyString(license.licenseUrl)
  ) {
    errors.push(path + ' requires a licence identifier or licence URL before approval.');
  }
}

export function validateModelPackManifest(manifest) {
  const errors = [];

  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
    return { valid: false, errors: ['Manifest must be an object.'] };
  }

  if (manifest.schemaVersion !== 1) {
    errors.push('schemaVersion must equal 1.');
  }

  if (!Array.isArray(manifest.packs)) {
    errors.push('packs must be an array.');
    return { valid: false, errors };
  }

  const seenIds = new Set();

  manifest.packs.forEach((pack, index) => {
    const path = 'packs[' + index + ']';
    if (!pack || typeof pack !== 'object' || Array.isArray(pack)) {
      errors.push(path + ' must be an object.');
      return;
    }

    if (!isNonEmptyString(pack.id) || !ID_PATTERN.test(pack.id)) {
      errors.push(path + '.id must be a lowercase kebab-case identifier.');
    } else if (seenIds.has(pack.id)) {
      errors.push(path + '.id must be unique.');
    } else {
      seenIds.add(pack.id);
    }

    for (const field of ['name', 'provider', 'variant', 'runtime', 'notes']) {
      if (!isNonEmptyString(pack[field])) {
        errors.push(path + '.' + field + ' must be a non-empty string.');
      }
    }

    if (!CATEGORIES.has(pack.category)) errors.push(path + '.category is invalid.');
    if (!ROLES.has(pack.role)) errors.push(path + '.role is invalid.');

    if (
      !Array.isArray(pack.targetTiers) ||
      pack.targetTiers.length === 0 ||
      pack.targetTiers.some((tier) => !TIERS.has(tier))
    ) {
      errors.push(path + '.targetTiers must contain one or more known device tiers.');
    }

    validateArtifact(pack.artifact, path + '.artifact', errors);
    validateLicense(pack.license, path + '.license', errors);
  });

  return { valid: errors.length === 0, errors };
}

export function assertValidModelPackManifest(manifest) {
  const result = validateModelPackManifest(manifest);
  if (!result.valid) {
    throw new Error('Invalid model-pack manifest: ' + result.errors.join(' '));
  }
  return manifest;
}
