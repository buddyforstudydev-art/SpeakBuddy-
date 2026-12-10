import {
  Directory,
  File,
  Paths,
} from 'expo-file-system';

import { isAssetIntegritySupported } from '../modules/speakbuddy-asset-integrity';
import { downloadModelPackResumable, isModelDownloaderSupported } from '../modules/speakbuddy-model-downloader';

import { isExpectedModelPackFileUri } from './asset-install-record-validation.mjs';

import {
  createInstallRecord,
  deleteInstallRecord,
  getConfiguredModelPack,
  getInstallRecord,
  getVerifiedInstallForLoad,
  transitionInstallRecord,
  verifyInstallRecord,
  type AssetInstallRecord,
} from './asset-registry-database';

const MODEL_DIRECTORY = 'model-packs';

function createModelDirectory(packId: string): Directory {
  const directory = new Directory(Paths.document, MODEL_DIRECTORY, packId);
  directory.create({ intermediates: true, idempotent: true });
  return directory;
}

function getFileLocations(packId: string, fileName: string) {
  const directory = createModelDirectory(packId);
  return {
    directory,
    finalFile: new File(directory, fileName),
    partialFile: new File(directory, fileName + '.part'),
  };
}

function safeErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown model installation error.';
}

async function removeFileIfPresent(file: File): Promise<void> {
  if (file.exists) file.delete();
}

async function markFailedIfPossible(
  packId: string,
  modelVersion: string,
  reason: string,
): Promise<void> {
  const record = await getInstallRecord(packId, modelVersion);
  if (!record || record.state === 'failed' || record.state === 'verified') return;

  await transitionInstallRecord(
    packId,
    modelVersion,
    'failed',
    reason,
  );
}

async function prepareInstallRecord(
  packId: string,
  modelVersion: string,
  finalUri: string,
  artifact: {
    fileName: string;
    expectedSizeBytes: number;
    expectedSha256: string;
  },
): Promise<AssetInstallRecord> {
  const existing = await getInstallRecord(packId, modelVersion);

  if (!existing) {
    return createInstallRecord(packId, finalUri);
  }

  if (
    existing.fileUri !== finalUri ||
    existing.fileName !== artifact.fileName ||
    existing.expectedSizeBytes !== artifact.expectedSizeBytes ||
    existing.expectedSha256.toLowerCase() !== artifact.expectedSha256.toLowerCase()
  ) {
    throw new Error(
      'An existing registry record uses different artifact metadata. Remove that installed record before using the updated manifest.',
    );
  }

  if (existing.state === 'verified') {
    try {
      return await getVerifiedInstallForLoad(packId, modelVersion);
    } catch {
      // The database API has already demoted an altered/missing file to failed.
    }
  }

  if (existing.state === 'removing') {
    throw new Error('This model pack is currently being removed. Finish removal before installing it again.');
  }

  if (existing.state === 'downloaded-unverified' && new File(existing.fileUri).exists) {
    const verified = await verifyInstallRecord(packId, modelVersion);
    if (verified.state === 'verified') return verified;
  }

  const latest = await getInstallRecord(packId, modelVersion);
  if (!latest) throw new Error('The previous installation record disappeared.');

  if (latest.state !== 'failed') {
    await transitionInstallRecord(
      packId,
      modelVersion,
      'failed',
      'Previous installation was interrupted or did not complete.',
    );
  }

  const failed = await getInstallRecord(packId, modelVersion);
  if (!failed) throw new Error('The previous installation record disappeared.');

  await transitionInstallRecord(packId, modelVersion, 'planned');

  const planned = await getInstallRecord(packId, modelVersion);
  if (!planned) throw new Error('The model installation could not be reset.');
  return planned;
}

/**
 * Downloads only an artifact with complete metadata and explicit
 * redistribution approval. It downloads to a same-directory .part file,
 * checks the declared size, renames it into place, then asks the database
 * layer to hash the final app-private file before committing verified.
 */
async function installModelPackInternal(
  packId: string,
): Promise<AssetInstallRecord> {
  if (!isAssetIntegritySupported() || !isModelDownloaderSupported()) {
    throw new Error('Model installation requires the Android native development build.');
  }

  const artifact = getConfiguredModelPack(packId);
  const locations = getFileLocations(packId, artifact.fileName);
  const partialSize = locations.partialFile.exists
    ? locations.partialFile.size
    : 0;
  const savedPartialBytes =
    partialSize > 0 && partialSize <= artifact.expectedSizeBytes
      ? partialSize
      : 0;
  const remainingBytes = artifact.expectedSizeBytes - savedPartialBytes;

  if (Paths.availableDiskSpace < remainingBytes) {
    throw new Error(
      'Insufficient internal storage to continue this model download. ' +
      remainingBytes + ' additional bytes are required; ' +
      Paths.availableDiskSpace + ' bytes are available.',
    );
  }

  if (locations.finalFile.exists) {
    const existing = await getInstallRecord(packId, artifact.modelVersion);
    if (!existing) {
      throw new Error(
        'A model file already exists without a registry record. Refusing to overwrite an orphaned file.',
      );
    }
  }

  const record = await prepareInstallRecord(
    packId,
    artifact.modelVersion,
    locations.finalFile.uri,
    artifact,
  );

  if (record.state === 'verified') {
    return record;
  }

  try {
    // Keep an incomplete .part file so the native downloader can resume it.
    // A previous failed final file is never reusable without passing the hash gate.
    await removeFileIfPresent(locations.finalFile);

    await transitionInstallRecord(
      packId,
      artifact.modelVersion,
      'downloading',
    );

    const downloadResult = await downloadModelPackResumable(
      artifact.downloadUrl,
      locations.partialFile.uri,
      artifact.expectedSizeBytes,
      packId,
    );
    if (downloadResult.fileUri !== locations.partialFile.uri) {
      throw new Error('The native downloader returned an unexpected file URI.');
    }

    const downloadedFile = new File(downloadResult.fileUri);
    if (!downloadedFile.exists) {
      throw new Error('The download completed without creating a local model file.');
    }

    if (downloadedFile.size !== artifact.expectedSizeBytes) {
      throw new Error(
        'Downloaded model size mismatch. Expected ' +
        artifact.expectedSizeBytes + ' bytes, received ' +
        downloadedFile.size + ' bytes.',
      );
    }

    if (locations.finalFile.exists) {
      throw new Error('The final model filename already exists. Refusing to overwrite it.');
    }

    downloadedFile.rename(artifact.fileName);

    if (!locations.finalFile.exists) {
      throw new Error('The downloaded model could not be promoted from its temporary filename.');
    }

    await transitionInstallRecord(
      packId,
      artifact.modelVersion,
      'downloaded-unverified',
    );

    const verified = await verifyInstallRecord(
      packId,
      artifact.modelVersion,
    );

    if (verified.state !== 'verified') {
      throw new Error(
        verified.failureReason ?? 'The downloaded model failed local integrity verification.',
      );
    }

    return verified;
  } catch (error) {
    const reason = safeErrorMessage(error);
    const current = await getInstallRecord(packId, artifact.modelVersion);

    if (current?.state !== 'verified') {
      const partialBytes = locations.partialFile.exists
        ? locations.partialFile.size
        : 0;
      const canResume = partialBytes > 0 && partialBytes <= artifact.expectedSizeBytes;

      // Preserve only a bounded incomplete/complete .part file for the next attempt.
      // Oversized partials and failed final files are discarded.
      if (!canResume) {
        await removeFileIfPresent(locations.partialFile);
      }
      await removeFileIfPresent(locations.finalFile);
      await markFailedIfPossible(packId, artifact.modelVersion, reason);
    }

    throw new Error('Model installation failed: ' + reason);
  }
}

/**
 * Removes a registered model file and its partial-download sibling.
 * The database row is deleted only after the registry enters removing
 * and both app-private files have been removed successfully.
 */
const activeInstalls = new Map<string, Promise<AssetInstallRecord>>();

export function installModelPack(packId: string): Promise<AssetInstallRecord> {
  const active = activeInstalls.get(packId);
  if (active) return active;

  const task = installModelPackInternal(packId);
  activeInstalls.set(packId, task);

  void task.finally(() => {
    if (activeInstalls.get(packId) === task) {
      activeInstalls.delete(packId);
    }
  }).catch(() => {
    // The original task promise is returned to the caller and carries the error.
  });

  return task;
}

export async function removeInstalledModelPack(
  packId: string,
  modelVersion: string,
): Promise<void> {
  if (activeInstalls.has(packId)) {
    throw new Error('Wait for the active installation to finish before removing this model pack.');
  }

  if (!isAssetIntegritySupported()) {
    throw new Error('Model removal requires the Android development build.');
  }

  const record = await getInstallRecord(packId, modelVersion);
  if (!record) return;

  const modelRoot = new Directory(Paths.document, MODEL_DIRECTORY);
  const modelDirectory = new Directory(modelRoot, packId);
  if (!isExpectedModelPackFileUri(record.fileUri, modelRoot.uri, packId, record.fileName)) {
    throw new Error('The registry file path is outside the expected Runtime Lab model-pack directory.');
  }

  const finalFile = new File(modelDirectory, record.fileName);
  if (finalFile.uri !== record.fileUri) {
    throw new Error('The registry file URI does not match the expected model filename.');
  }
  const partialFile = new File(modelDirectory, record.fileName + '.part');

  if (record.state !== 'removing') {
    await transitionInstallRecord(packId, modelVersion, 'removing');
  }

  try {
    await removeFileIfPresent(partialFile);
    await removeFileIfPresent(finalFile);
    await deleteInstallRecord(packId, modelVersion);
  } catch (error) {
    const reason = safeErrorMessage(error);
    const latest = await getInstallRecord(packId, modelVersion);

    if (latest?.state === 'removing') {
      await transitionInstallRecord(
        packId,
        modelVersion,
        'failed',
        'Removal failed: ' + reason,
      );
    }

    throw new Error('Model removal failed: ' + reason);
  }
}
