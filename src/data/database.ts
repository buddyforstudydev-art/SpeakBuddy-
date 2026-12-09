import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

const CURRENT_SCHEMA_VERSION = 6;

let databasePromise: Promise<SQLiteDatabase> | null = null;
let databaseClosePromise: Promise<void> | null = null;
let isolatedQaDatabasePromise: Promise<SQLiteDatabase> | null = null;
let isolatedQaDatabaseClosePromise: Promise<void> | null = null;

function createCachedDatabasePromise(
  databaseName: string,
  getCurrent: () => Promise<SQLiteDatabase> | null,
  setCurrent: (promise: Promise<SQLiteDatabase> | null) => void,
): Promise<SQLiteDatabase> {
  let cachedPromise!: Promise<SQLiteDatabase>;
  cachedPromise = initializeDatabase(databaseName).catch((error: unknown) => {
    // A stale rejected initializer must never clear a newer retry promise.
    if (getCurrent() === cachedPromise) setCurrent(null);
    throw error;
  });
  setCurrent(cachedPromise);
  return cachedPromise;
}

export function getDatabase(): Promise<SQLiteDatabase> {
  if (databaseClosePromise) {
    return databaseClosePromise.then(() => getDatabase());
  }
  return databasePromise ?? createCachedDatabasePromise(
    'speakbuddy.db',
    () => databasePromise,
    (promise) => { databasePromise = promise; },
  );
}

/**
 * Closes the cached learner database and clears the cache only after a
 * successful close. Callers arriving during close wait and then get a fresh
 * initialized handle; a failed close leaves the current handle available for
 * a later retry instead of silently opening a second connection.
 */
export function closeDatabase(): Promise<void> {
  if (databaseClosePromise) return databaseClosePromise;
  const currentPromise = databasePromise;
  if (!currentPromise) return Promise.resolve();

  let closePromise!: Promise<void>;
  closePromise = (async () => {
    const database = await currentPromise;
    await database.closeAsync();
    if (databasePromise === currentPromise) databasePromise = null;
  })().finally(() => {
    if (databaseClosePromise === closePromise) databaseClosePromise = null;
  });
  databaseClosePromise = closePromise;
  return closePromise;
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
  if (isolatedQaDatabaseClosePromise) {
    return isolatedQaDatabaseClosePromise.then(() => openIsolatedDatabaseForTesting(databaseName));
  }
  return isolatedQaDatabasePromise ?? createCachedDatabasePromise(
    databaseName,
    () => isolatedQaDatabasePromise,
    (promise) => { isolatedQaDatabasePromise = promise; },
  );
}

/** Closes the isolated development QA database without touching learner data. */
export function closeIsolatedDatabaseForTesting(): Promise<void> {
  if (!__DEV__) {
    throw new Error('Test databases are available only in development builds.');
  }
  if (isolatedQaDatabaseClosePromise) return isolatedQaDatabaseClosePromise;
  const currentPromise = isolatedQaDatabasePromise;
  if (!currentPromise) return Promise.resolve();

  let closePromise!: Promise<void>;
  closePromise = (async () => {
    const database = await currentPromise;
    await database.closeAsync();
    if (isolatedQaDatabasePromise === currentPromise) isolatedQaDatabasePromise = null;
  })().finally(() => {
    if (isolatedQaDatabaseClosePromise === closePromise) isolatedQaDatabaseClosePromise = null;
  });
  isolatedQaDatabaseClosePromise = closePromise;
  return closePromise;
}

async function initializeDatabase(databaseName: string): Promise<SQLiteDatabase> {
  let database: SQLiteDatabase | null = null;
  try {
    const openedDatabase = await openDatabaseAsync(databaseName);
    database = openedDatabase;
    await openedDatabase.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const versionRow = await openedDatabase.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = versionRow?.user_version ?? 0;

  if (!Number.isSafeInteger(version) || version < 0) {
    throw new Error('DATABASE_SCHEMA_VERSION_INVALID');
  }
  if (version > CURRENT_SCHEMA_VERSION) {
    throw new Error('DATABASE_SCHEMA_VERSION_UNSUPPORTED');
  }

  if (version < 1) {
    await openedDatabase.withTransactionAsync(async () => {
      await openedDatabase.execAsync(
        "CREATE TABLE IF NOT EXISTS learner_profile (learner_id INTEGER PRIMARY KEY NOT NULL CHECK (learner_id = 1), goal TEXT, goal_detail TEXT, deadline TEXT, daily_minutes INTEGER CHECK (daily_minutes IS NULL OR daily_minutes IN (5, 10, 15, 20, 30)), native_language_code TEXT, native_language_name TEXT, speaking_comfort TEXT, onboarding_completed INTEGER NOT NULL DEFAULT 0 CHECK (onboarding_completed IN (0, 1)), onboarding_completed_at TEXT, diagnostic_status TEXT NOT NULL DEFAULT 'not_started' CHECK (diagnostic_status IN ('not_started', 'deferred')), created_at TEXT NOT NULL, updated_at TEXT NOT NULL);",
      );
      await openedDatabase.execAsync('PRAGMA user_version = 1;');
    });
  }

  if (version < 2) {
    await openedDatabase.withTransactionAsync(async () => {
      await openedDatabase.execAsync(
        "CREATE TABLE IF NOT EXISTS lesson_attempts (attempt_id TEXT PRIMARY KEY NOT NULL, lesson_id TEXT NOT NULL, lesson_version TEXT NOT NULL, status TEXT NOT NULL CHECK (status IN ('in_progress', 'interrupted', 'completed', 'abandoned')), started_at TEXT NOT NULL, last_event_at TEXT NOT NULL, definition_json TEXT NOT NULL, snapshot_json TEXT NOT NULL);",
      );
      await openedDatabase.execAsync(
        "CREATE TABLE IF NOT EXISTS lesson_attempt_events (attempt_id TEXT NOT NULL, event_id TEXT NOT NULL, event_type TEXT NOT NULL, occurred_at TEXT NOT NULL, payload_json TEXT NOT NULL, PRIMARY KEY (attempt_id, event_id), FOREIGN KEY (attempt_id) REFERENCES lesson_attempts(attempt_id) ON DELETE CASCADE);",
      );
      await openedDatabase.execAsync(
        'CREATE INDEX IF NOT EXISTS idx_lesson_attempts_resume ON lesson_attempts(status, last_event_at DESC);',
      );
      await openedDatabase.execAsync('PRAGMA user_version = 2;');
    });
  }

  if (version < 3) {
    await openedDatabase.withTransactionAsync(async () => {
      await openedDatabase.execAsync(
        "CREATE TABLE IF NOT EXISTS local_reminder_settings (reminder_id INTEGER PRIMARY KEY NOT NULL CHECK (reminder_id = 1), enabled INTEGER NOT NULL DEFAULT 0 CHECK (enabled IN (0, 1)), hour INTEGER NOT NULL DEFAULT 19 CHECK (hour BETWEEN 0 AND 23), minute INTEGER NOT NULL DEFAULT 0 CHECK (minute BETWEEN 0 AND 59), notification_id TEXT, updated_at TEXT NOT NULL, CHECK ((enabled = 0 AND notification_id IS NULL) OR (enabled = 1 AND notification_id IS NOT NULL)));",
      );
      await openedDatabase.execAsync('PRAGMA user_version = 3;');
    });
  }

  if (version < 4) {
    await openedDatabase.withTransactionAsync(async () => {
      await openedDatabase.execAsync(
        "CREATE TABLE IF NOT EXISTS streak_activity_events (event_id TEXT PRIMARY KEY NOT NULL, activity_date TEXT NOT NULL, time_zone TEXT NOT NULL, activity_kind TEXT NOT NULL CHECK (activity_kind IN ('lesson_activity', 'vocabulary_review', 'speaking_session')), source_id TEXT NOT NULL, occurred_at TEXT NOT NULL);",
      );
      await openedDatabase.execAsync(
        'CREATE INDEX IF NOT EXISTS idx_streak_activity_events_date ON streak_activity_events(activity_date DESC);',
      );
      await openedDatabase.execAsync(
        'CREATE TABLE IF NOT EXISTS streak_rest_days (local_date TEXT PRIMARY KEY NOT NULL, iso_week TEXT NOT NULL UNIQUE, time_zone TEXT NOT NULL, claimed_at TEXT NOT NULL);',
      );
      await openedDatabase.execAsync('PRAGMA user_version = 4;');
    });
  }

  if (version < 5) {
    await openedDatabase.withTransactionAsync(async () => {
      await openedDatabase.execAsync(
        "CREATE TABLE IF NOT EXISTS local_appearance_settings (setting_id INTEGER PRIMARY KEY NOT NULL CHECK (setting_id = 1), color_scheme TEXT NOT NULL CHECK (color_scheme IN ('system', 'light', 'dark')), updated_at TEXT NOT NULL);",
      );
      await openedDatabase.execAsync('PRAGMA user_version = 5;');
    });
  }

  if (version < 6) {
    await openedDatabase.withTransactionAsync(async () => {
      await openedDatabase.execAsync(
        "CREATE TABLE IF NOT EXISTS local_learner_session (session_id INTEGER PRIMARY KEY NOT NULL CHECK (session_id = 1), is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)), updated_at TEXT NOT NULL);",
      );
      await openedDatabase.execAsync('PRAGMA user_version = 6;');
    });
  }

  return openedDatabase;
  } catch (initializationError) {
    if (database) {
      try {
        await database.closeAsync();
      } catch {
        // Preserve the initialization failure; a close failure must not mask it.
      }
    }
    throw initializationError;
  }
}
