import * as SQLite from 'expo-sqlite';

import {
  assertAssetInstallTransition,
  type AssetInstallState,
} from './asset-install-state.mjs';
import {
  verifyAssetIntegrity,
  type MeasuredAsset,
} from './asset-registry.mjs';
import { MODEL_PACKS } from './model-pack-manifest.mjs';
import { validateModelPackManifest } from './model-pack-validation.mjs';
import {
  isAssetIntegritySupported,
  measureAppPrivateFile,
} from '../modules/speakbuddy-asset-integrity';

const DATABASE_NAME = 'speakbuddy-runtime-lab.db';
const DATABASE_SCHEMA_VERSION = 1;

type AssetInstallTransitionTarget = Exclude<AssetInstallState, 'verified'>;

type AssetInstallRow = {
  pack_id: string;
  model_version: string;
  file_name: string;
  file_uri: string;
  expected_sha256: string;
  expected_size_bytes: number;
  actual_sha256: string | null;
  actual_size_bytes: number | null;
  state: AssetInstallState;
  failure_reason: string | null;
  created_at_epoch_ms: number;
  updated_at_epoch_ms: number;
};

export type AssetInstallRecord = {
  packId: string;
  modelVersion: string;
  fileName: string;
  fileUri: string;
  expectedSha256: string;
  expectedSizeBytes: number;
  actualSha256: string | null;
  actualSizeBytes: number | null;
  state: AssetInstallState;
  failureReason: string | null;
  createdAtEpochMs: number;
  updatedAtEpochMs: number;
};

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

function mapInstallRow(row: AssetInstallRow): AssetInstallRecord {
  return {
    packId: row.pack_id,
    modelVersion: row.model_version,
    fileName: row.file_name,
    fileUri: row.file_uri,
    expectedSha256: row.expected_sha256,
    expectedSizeBytes: row.expected_size_bytes,
    actualSha256: row.actual_sha256,
    actualSizeBytes: row.actual_size_bytes,
    state: row.state,
    failureReason: row.failure_reason,
    createdAtEpochMs: row.created_at_epoch_ms,
    updatedAtEpochMs: row.updated_at_epoch_ms,
  };
}

function toIntegrityRecord(row: Pick<AssetInstallRow, 'pack_id' | 'model_version' | 'file_name' | 'file_uri' | 'expected_sha256' | 'expected_size_bytes' | 'actual_sha256' | 'actual_size_bytes' | 'state' | 'failure_reason'>) {
  return {
    schemaVersion: 1 as const,
    packId: row.pack_id,
    modelVersion: row.model_version,
    fileName: row.file_name,
    fileUri: row.file_uri,
    expectedSha256: row.expected_sha256,
    expectedSizeBytes: row.expected_size_bytes,
    actualSha256: row.actual_sha256,
    actualSizeBytes: row.actual_size_bytes,
    state: row.state,
    failureReason: row.failure_reason,
  };
}

async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DATABASE_NAME);

  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');

  const versionRow = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version;',
  );
  const currentVersion = versionRow?.user_version ?? 0;

  if (currentVersion > DATABASE_SCHEMA_VERSION) {
    await db.closeAsync();
    throw new Error(
      'Runtime Lab database version ' + currentVersion +
      ' is newer than this app supports (' + DATABASE_SCHEMA_VERSION + ').',
    );
  }

  if (currentVersion < 1) {
    await db.withExclusiveTransactionAsync(async (txn) => {
      const latestVersionRow = await txn.getFirstAsync<{ user_version: number }>(
        'PRAGMA user_version;',
      );
      const latestVersion = latestVersionRow?.user_version ?? 0;

      if (latestVersion < 1) {
        await txn.execAsync(
          "CREATE TABLE IF NOT EXISTS model_asset_installs (" +
          "pack_id TEXT NOT NULL, " +
          "model_version TEXT NOT NULL, " +
          "file_name TEXT NOT NULL, " +
          "file_uri TEXT NOT NULL, " +
          "expected_sha256 TEXT NOT NULL, " +
          "expected_size_bytes INTEGER NOT NULL CHECK (expected_size_bytes > 0), " +
          "actual_sha256 TEXT, " +
          "actual_size_bytes INTEGER CHECK (actual_size_bytes IS NULL OR actual_size_bytes > 0), " +
          "state TEXT NOT NULL CHECK (state IN ('planned','downloading','downloaded-unverified','verified','failed','removing')), " +
          "failure_reason TEXT, " +
          "created_at_epoch_ms INTEGER NOT NULL, " +
          "updated_at_epoch_ms INTEGER NOT NULL, " +
          "PRIMARY KEY (pack_id, model_version)" +
          ");"
        );
        await txn.execAsync(
          'CREATE INDEX IF NOT EXISTS idx_model_asset_installs_state ' +
          'ON model_asset_installs (state);'
        );
        await txn.execAsync(
          'CREATE INDEX IF NOT EXISTS idx_model_asset_installs_updated ' +
          'ON model_asset_installs (updated_at_epoch_ms DESC);'
        );
        await txn.execAsync('PRAGMA user_version = 1;');
      }
    });
  }

  return db;
}

async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = initializeDatabase().catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}

async function markInstallFailed(
  packId: string,
  modelVersion: string,
  failureReason: string,
  measuredAsset?: MeasuredAsset,
): Promise<AssetInstallRecord> {
  const db = await getDatabase();
  const now = Date.now();

  await db.withExclusiveTransactionAsync(async (txn) => {
    const row = await txn.getFirstAsync<AssetInstallRow>(
      'SELECT * FROM model_asset_installs WHERE pack_id = ? AND model_version = ?;',
      packId,
      modelVersion,
    );
    if (!row) {
      throw new Error('Install record not found: ' + packId + ' ' + modelVersion);
    }

    if (row.state !== 'failed') {
      assertAssetInstallTransition(row.state, 'failed');
    }

    await txn.runAsync(
      'UPDATE model_asset_installs SET state = ?, actual_sha256 = ?, ' +
      'actual_size_bytes = ?, failure_reason = ?, updated_at_epoch_ms = ? ' +
      'WHERE pack_id = ? AND model_version = ?;',
      'failed',
      measuredAsset?.sha256.toLowerCase() ?? row.actual_sha256,
      measuredAsset?.sizeBytes ?? row.actual_size_bytes,
      failureReason,
      now,
      packId,
      modelVersion,
    );
  });

  const updated = await getInstallRecord(packId, modelVersion);
  if (!updated) throw new Error('Failed install record could not be reloaded.');
  return updated;
}

export function getConfiguredModelPack(packId: string) {
  const validation = validateModelPackManifest({
    schemaVersion: 1,
    packs: MODEL_PACKS,
  });
  if (!validation.valid) {
    throw new Error('The model-pack manifest is invalid: ' + validation.errors.join(' '));
  }

  const pack = MODEL_PACKS.find((item) => item.id === packId);
  if (!pack) {
    throw new Error('Unknown model pack: ' + packId);
  }

  if (
    pack.license.reviewStatus !== 'approved' ||
    pack.license.redistributionAllowed !== true
  ) {
    throw new Error(
      'Model pack ' + packId +
      ' is blocked: its exact artifact/voice licence has not been approved for redistribution.',
    );
  }

  const artifact = pack.artifact;
  if (
    typeof artifact.modelVersion !== 'string' ||
    typeof artifact.fileName !== 'string' ||
    typeof artifact.sizeBytes !== 'number' ||
    typeof artifact.sha256 !== 'string' ||
    typeof artifact.downloadUrl !== 'string'
  ) {
    throw new Error(
      'Model pack ' + packId +
      ' is not downloadable: exact artifact version, filename, byte size, SHA-256 and HTTPS URL are not pinned.',
    );
  }

  return {
    modelVersion: artifact.modelVersion,
    fileName: artifact.fileName,
    expectedSizeBytes: artifact.sizeBytes,
    expectedSha256: artifact.sha256.toLowerCase(),
    downloadUrl: artifact.downloadUrl,
  };
}

function assertAppPrivateFileUri(fileUri: string): void {
  if (typeof fileUri !== 'string' || !/^file:\/\//.test(fileUri)) {
    throw new TypeError('Install destination must be an app-private file:// URI.');
  }
}

export async function createInstallRecord(
  packId: string,
  fileUri: string,
): Promise<AssetInstallRecord> {
  assertAppPrivateFileUri(fileUri);
  const configured = getConfiguredModelPack(packId);
  const now = Date.now();
  const db = await getDatabase();

  await db.withExclusiveTransactionAsync(async (txn) => {
    const existing = await txn.getFirstAsync<AssetInstallRow>(
      'SELECT * FROM model_asset_installs WHERE pack_id = ? AND model_version = ?;',
      packId,
      configured.modelVersion,
    );
    if (existing) {
      throw new Error(
        'An install record already exists for ' + packId +
        ' version ' + configured.modelVersion + '.',
      );
    }

    await txn.runAsync(
      'INSERT INTO model_asset_installs (' +
      'pack_id, model_version, file_name, file_uri, expected_sha256, expected_size_bytes, ' +
      'actual_sha256, actual_size_bytes, state, failure_reason, created_at_epoch_ms, updated_at_epoch_ms' +
      ') VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, ?, NULL, ?, ?);',
      packId,
      configured.modelVersion,
      configured.fileName,
      fileUri,
      configured.expectedSha256,
      configured.expectedSizeBytes,
      'planned',
      now,
      now,
    );
  });

  const created = await getInstallRecord(packId, configured.modelVersion);
  if (!created) {
    throw new Error('The install record was not available after creation.');
  }
  return created;
}

export async function getInstallRecord(
  packId: string,
  modelVersion: string,
): Promise<AssetInstallRecord | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<AssetInstallRow>(
    'SELECT * FROM model_asset_installs WHERE pack_id = ? AND model_version = ?;',
    packId,
    modelVersion,
  );

  return row ? mapInstallRow(row) : null;
}

export async function listInstallRecords(): Promise<AssetInstallRecord[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<AssetInstallRow>(
    'SELECT * FROM model_asset_installs ORDER BY updated_at_epoch_ms DESC, pack_id ASC;',
  );

  return rows.map(mapInstallRow);
}

export async function transitionInstallRecord(
  packId: string,
  modelVersion: string,
  nextState: AssetInstallTransitionTarget,
  failureReason?: string,
): Promise<AssetInstallRecord> {
  if (nextState === 'failed' &&
    (typeof failureReason !== 'string' || failureReason.trim().length === 0)) {
    throw new Error('A failure reason is required when an install enters failed state.');
  }

  const db = await getDatabase();
  const now = Date.now();

  await db.withExclusiveTransactionAsync(async (txn) => {
    const row = await txn.getFirstAsync<AssetInstallRow>(
      'SELECT * FROM model_asset_installs WHERE pack_id = ? AND model_version = ?;',
      packId,
      modelVersion,
    );
    if (!row) {
      throw new Error('Install record not found: ' + packId + ' ' + modelVersion);
    }

    assertAssetInstallTransition(row.state, nextState);

    const reset = nextState === 'planned';
    await txn.runAsync(
      'UPDATE model_asset_installs SET state = ?, actual_sha256 = ?, ' +
      'actual_size_bytes = ?, failure_reason = ?, updated_at_epoch_ms = ? ' +
      'WHERE pack_id = ? AND model_version = ?;',
      nextState,
      reset ? null : row.actual_sha256,
      reset ? null : row.actual_size_bytes,
      nextState === 'failed' ? failureReason!.trim() : null,
      now,
      packId,
      modelVersion,
    );
  });

  const updated = await getInstallRecord(packId, modelVersion);
  if (!updated) {
    throw new Error('The install record was not available after transition.');
  }
  return updated;
}

/**
 * Marks an install verified only after the native Android adapter hashes
 * the actual app-private file. Callers cannot supply their own digest.
 */
export async function verifyInstallRecord(
  packId: string,
  modelVersion: string,
): Promise<AssetInstallRecord> {
  if (!isAssetIntegritySupported()) {
    throw new Error('Model-file verification requires the Android development build.');
  }

  const current = await getInstallRecord(packId, modelVersion);
  if (!current) throw new Error('Install record not found: ' + packId + ' ' + modelVersion);
  if (current.state !== 'downloaded-unverified') {
    throw new Error('Only downloaded-unverified assets can be verified.');
  }

  let measured: MeasuredAsset;
  try {
    measured = await measureAppPrivateFile(current.fileUri);
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Native file measurement failed.';
    return markInstallFailed(packId, modelVersion, reason);
  }

  const integrity = verifyAssetIntegrity(
    {
      schemaVersion: 1,
      packId: current.packId,
      modelVersion: current.modelVersion,
      fileName: current.fileName,
      fileUri: current.fileUri,
      expectedSha256: current.expectedSha256,
      expectedSizeBytes: current.expectedSizeBytes,
      actualSha256: null,
      actualSizeBytes: null,
      state: 'downloaded-unverified',
      failureReason: null,
    },
    measured,
  );

  if (!integrity.verified) {
    return markInstallFailed(
      packId,
      modelVersion,
      integrity.reason ?? 'Model asset integrity verification failed.',
      measured,
    );
  }

  const db = await getDatabase();
  const now = Date.now();
  await db.withExclusiveTransactionAsync(async (txn) => {
    const row = await txn.getFirstAsync<AssetInstallRow>(
      'SELECT * FROM model_asset_installs WHERE pack_id = ? AND model_version = ?;',
      packId,
      modelVersion,
    );
    if (!row) throw new Error('Install record disappeared during verification.');

    assertAssetInstallTransition(row.state, 'verified');
    const finalCheck = verifyAssetIntegrity(toIntegrityRecord(row), measured);
    if (!finalCheck.verified) {
      throw new Error(finalCheck.reason ?? 'Integrity check failed before state commit.');
    }

    await txn.runAsync(
      'UPDATE model_asset_installs SET state = ?, actual_sha256 = ?, ' +
      'actual_size_bytes = ?, failure_reason = NULL, updated_at_epoch_ms = ? ' +
      'WHERE pack_id = ? AND model_version = ?;',
      'verified',
      measured.sha256.toLowerCase(),
      measured.sizeBytes,
      now,
      packId,
      modelVersion,
    );
  });

  const verified = await getInstallRecord(packId, modelVersion);
  if (!verified) throw new Error('Verified install record could not be reloaded.');
  return verified;
}

/**
 * Re-hashes the file before a future model loader uses it. A changed or
 * missing file is demoted to failed instead of being returned as loadable.
 */
export async function getVerifiedInstallForLoad(
  packId: string,
  modelVersion: string,
): Promise<AssetInstallRecord> {
  if (!isAssetIntegritySupported()) {
    throw new Error('Model-file verification requires the Android development build.');
  }

  const current = await getInstallRecord(packId, modelVersion);
  if (!current) throw new Error('Install record not found: ' + packId + ' ' + modelVersion);
  if (current.state !== 'verified') {
    throw new Error('Model asset is not in verified state.');
  }

  let measured: MeasuredAsset;
  try {
    measured = await measureAppPrivateFile(current.fileUri);
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'Native file measurement failed.';
    await markInstallFailed(packId, modelVersion, reason);
    throw new Error('Model asset cannot be loaded: ' + reason);
  }

  const integrity = verifyAssetIntegrity(
    {
      schemaVersion: 1,
      packId: current.packId,
      modelVersion: current.modelVersion,
      fileName: current.fileName,
      fileUri: current.fileUri,
      expectedSha256: current.expectedSha256,
      expectedSizeBytes: current.expectedSizeBytes,
      actualSha256: current.actualSha256,
      actualSizeBytes: current.actualSizeBytes,
      state: current.state,
      failureReason: current.failureReason,
    },
    measured,
  );

  if (
    !integrity.verified ||
    current.actualSha256?.toLowerCase() !== measured.sha256.toLowerCase() ||
    current.actualSizeBytes !== measured.sizeBytes
  ) {
    const reason = !integrity.verified
      ? integrity.reason ?? 'Model asset failed re-verification.'
      : 'Stored verification measurements no longer match the local file.';

    await markInstallFailed(packId, modelVersion, reason, measured);
    throw new Error('Model asset cannot be loaded: ' + reason);
  }

  return current;
}

export async function deleteInstallRecord(
  packId: string,
  modelVersion: string,
): Promise<void> {
  const db = await getDatabase();

  await db.withExclusiveTransactionAsync(async (txn) => {
    const row = await txn.getFirstAsync<{ state: AssetInstallState }>(
      'SELECT state FROM model_asset_installs WHERE pack_id = ? AND model_version = ?;',
      packId,
      modelVersion,
    );
    if (!row) return;
    if (row.state !== 'removing') {
      throw new Error('An install record must enter removing state before it can be deleted.');
    }

    await txn.runAsync(
      'DELETE FROM model_asset_installs WHERE pack_id = ? AND model_version = ?;',
      packId,
      modelVersion,
    );
  });
}
