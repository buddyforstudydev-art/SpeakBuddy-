const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SHA256_PATTERN = /^[a-f0-9]{64}$/i;
const CATEGORIES = new Set(['vad', 'stt', 'llm', 'tts']);
const ROLES = new Set(['selected-baseline', 'fallback', 'optional']);
const TIERS = new Set(['Tier L', 'Tier M', 'Tier H']);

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

  if (!isNullableString(artifact.modelVersion)) errors.push(path + '.modelVersion must be a string or null.');
  if (!isNullableString(artifact.fileName)) errors.push(path + '.fileName must be a string or null.');
  if (artifact.sizeBytes !== null &&
      (!Number.isSafeInteger(artifact.sizeBytes) || artifact.sizeBytes <= 0)) {
    errors.push(path + '.sizeBytes must be a positive safe integer or null.');
  }
  if (artifact.sha256 !== null &&
      (typeof artifact.sha256 !== 'string' || !SHA256_PATTERN.test(artifact.sha256))) {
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
      if (!isNonEmptyString(pack[field])) errors.push(path + '.' + field + ' must be a non-empty string.');
    }

    if (!CATEGORIES.has(pack.category)) errors.push(path + '.category is invalid.');
    if (!ROLES.has(pack.role)) errors.push(path + '.role is invalid.');

    if (!Array.isArray(pack.targetTiers) ||
        pack.targetTiers.length === 0 ||
        pack.targetTiers.some((tier) => !TIERS.has(tier))) {
      errors.push(path + '.targetTiers must contain one or more known device tiers.');
    }

    validateArtifact(pack.artifact, path + '.artifact', errors);

    if (!pack.license || typeof pack.license !== 'object' ||
        !isNullableString(pack.license.declaredSpdx) ||
        pack.license.reviewStatus !== 'needs-artifact-review') {
      errors.push(path + '.license must identify an SPDX expression or null and remain marked needs-artifact-review.');
    }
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
