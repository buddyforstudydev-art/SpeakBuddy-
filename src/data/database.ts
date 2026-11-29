import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

let databasePromise: Promise<SQLiteDatabase> | null = null;

export function getDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = initializeDatabase().catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

async function initializeDatabase(): Promise<SQLiteDatabase> {
  const database = await openDatabaseAsync('speakbuddy.db');
  await database.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const versionRow = await database.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = versionRow?.user_version ?? 0;

  if (version < 1) {
    await database.withTransactionAsync(async () => {
      await database.execAsync(
        "CREATE TABLE IF NOT EXISTS learner_profile (learner_id INTEGER PRIMARY KEY NOT NULL CHECK (learner_id = 1), goal TEXT, goal_detail TEXT, deadline TEXT, daily_minutes INTEGER CHECK (daily_minutes IS NULL OR daily_minutes IN (5, 10, 15, 20, 30)), native_language_code TEXT, native_language_name TEXT, speaking_comfort TEXT, onboarding_completed INTEGER NOT NULL DEFAULT 0 CHECK (onboarding_completed IN (0, 1)), onboarding_completed_at TEXT, diagnostic_status TEXT NOT NULL DEFAULT 'not_started' CHECK (diagnostic_status IN ('not_started', 'deferred')), created_at TEXT NOT NULL, updated_at TEXT NOT NULL);",
      );
      await database.execAsync('PRAGMA user_version = 1;');
    });
  }

  return database;
}
