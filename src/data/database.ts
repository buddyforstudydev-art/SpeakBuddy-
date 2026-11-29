import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

let databasePromise: Promise<SQLiteDatabase> | null = null;
let isolatedQaDatabasePromise: Promise<SQLiteDatabase> | null = null;

export function getDatabase(): Promise<SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = initializeDatabase('speakbuddy.db').catch((error: unknown) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

/**
 * Opens a separate, persistent database for development-only native storage checks.
 * The fixed filename is deliberately isolated from the learner's production database.
 */
export function openIsolatedDatabaseForTesting(databaseName: string): Promise<SQLiteDatabase> {
  if (!__DEV__) {
    throw new Error('Test databases are available only in development builds.');
  }
  if (databaseName !== 'speakbuddy-native-qa.db') {
    throw new Error('Only the isolated SpeakBuddy native QA database can be opened here.');
  }
  if (!isolatedQaDatabasePromise) {
    isolatedQaDatabasePromise = initializeDatabase(databaseName).catch((error: unknown) => {
      isolatedQaDatabasePromise = null;
      throw error;
    });
  }
  return isolatedQaDatabasePromise;
}

async function initializeDatabase(databaseName: string): Promise<SQLiteDatabase> {
  const database = await openDatabaseAsync(databaseName);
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
