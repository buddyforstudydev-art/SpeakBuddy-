import { MODEL_PACK_MANIFEST } from './model-pack-manifest.mjs';
import { validateModelPackManifest } from './model-pack-validation.mjs';

export function getModelPackReadiness(
  packId,
  manifest = MODEL_PACK_MANIFEST,
) {
  const validation = validateModelPackManifest(manifest);
  if (!validation.valid) {
    return {
      pack: null,
      canInstall: false,
      blockers: ['The model-pack manifest is invalid.', ...validation.errors],
      artifact: null,
    };
  }

  const pack = manifest.packs.find((item) => item.id === packId);
  if (!pack) {
    return {
      pack: null,
      canInstall: false,
      blockers: ['Unknown model pack: ' + String(packId)],
      artifact: null,
    };
  }

  const blockers = [];
  const artifact = pack.artifact;
  const license = pack.license;

  if (
    license.reviewStatus !== 'approved' ||
    license.redistributionAllowed !== true
  ) {
    blockers.push(
      'The exact model/voice licence is not approved for redistribution.',
    );
  }

  if (
    typeof artifact.modelVersion !== 'string' ||
    typeof artifact.fileName !== 'string' ||
    typeof artifact.sizeBytes !== 'number' ||
    typeof artifact.sha256 !== 'string' ||
    typeof artifact.downloadUrl !== 'string'
  ) {
    blockers.push(
      'Exact artifact version, safe filename, byte size, SHA-256 and HTTPS URL are not all pinned.',
    );
  }

  return {
    pack,
    canInstall: blockers.length === 0,
    blockers,
    artifact: blockers.length === 0
      ? {
          modelVersion: artifact.modelVersion,
          fileName: artifact.fileName,
          sizeBytes: artifact.sizeBytes,
          sha256: artifact.sha256.toLowerCase(),
          downloadUrl: artifact.downloadUrl,
        }
      : null,
  };
}

export function requireInstallableModelPack(
  packId,
  manifest = MODEL_PACK_MANIFEST,
) {
  const readiness = getModelPackReadiness(packId, manifest);
  if (!readiness.canInstall || !readiness.artifact) {
    throw new Error(
      'Model pack ' + packId + ' is not installable: ' +
      readiness.blockers.join(' '),
    );
  }

  return {
    pack: readiness.pack,
    ...readiness.artifact,
  };
}
