import type { SQLiteDatabase } from 'expo-sqlite';

import { createApplicationError } from '../domain/applicationError';
import { getDatabase } from './database';

function exportSnapshotUnavailable() {
  return createApplicationError({
    code: 'DATABASE_READ_FAILED',
    category: 'database',
    recoverability: 'fallback',
    retryable: false,
    correlationId: 'local-learner-data-export-snapshot',
    safeMessageKey: 'storage.localExportSnapshotUnavailable',
    context: { feature: 'settings' },
  });
}

/**
 * Removes every learner-owned row from the current local schema in one
 * transaction. The database schema and separately managed app/content files
 * remain intact so onboarding can start again on the same installation.
 */
export function createLocalLearnerDataRepository(
  getDatabaseConnection: () => Promise<SQLiteDatabase>,
) {
  let snapshotQueue: Promise<void> = Promise.resolve();

  function withReadSnapshot<T>(
    read: (transaction: SQLiteDatabase) => Promise<T>,
  ): Promise<T> {
    // Serialize exclusive transactions on this database handle. This prevents
    // concurrent exports from overlapping their native transaction lifecycles.
    const result = snapshotQueue.then(async () => {
      const database = await getDatabaseConnection();
      if (typeof database.withExclusiveTransactionAsync !== 'function') {
        // Expo SQLite does not provide exclusive transactions on web. Do not
        // silently use withTransactionAsync: unrelated queries can join it and
        // make a multi-table export internally inconsistent.
        throw exportSnapshotUnavailable();
      }

      let value!: T;
      let completed = false;
      await database.withExclusiveTransactionAsync(async (transaction) => {
        value = await read(transaction);
        completed = true;
      });
      if (!completed) throw exportSnapshotUnavailable();
      return value;
    });
    snapshotQueue = result.then(() => undefined, () => undefined);
    return result;
  }

  async function deleteAllLearnerRecords(): Promise<void> {
    const database = await getDatabaseConnection();
    await database.withTransactionAsync(async () => {
      await database.runAsync('DELETE FROM lesson_attempt_events');
      await database.runAsync('DELETE FROM lesson_attempts');
      await database.runAsync('DELETE FROM streak_activity_events');
      await database.runAsync('DELETE FROM streak_rest_days');
      await database.runAsync('DELETE FROM local_reminder_settings');
      await database.runAsync('DELETE FROM learner_profile');
    });
  }

  return { withReadSnapshot, deleteAllLearnerRecords };
}

const repository = createLocalLearnerDataRepository(getDatabase);
export const withLocalLearnerDataReadSnapshot = repository.withReadSnapshot;
export const deleteAllLocalLearnerRecords = repository.deleteAllLearnerRecords;
