import type { SQLiteDatabase } from 'expo-sqlite';

import { getDatabase } from './database';

/**
 * Removes every learner-owned row from the current local schema in one
 * transaction. The database schema and separately managed app/content files
 * remain intact so onboarding can start again on the same installation.
 */
export function createLocalLearnerDataRepository(
  getDatabaseConnection: () => Promise<SQLiteDatabase>,
) {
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

  return { deleteAllLearnerRecords };
}

const repository = createLocalLearnerDataRepository(getDatabase);
export const deleteAllLocalLearnerRecords = repository.deleteAllLearnerRecords;
