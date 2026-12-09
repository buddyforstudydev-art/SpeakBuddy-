import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = readFileSync(new URL('../src/data/database.ts', import.meta.url), 'utf8');
const CURRENT_SCHEMA_VERSION = Number(
  source.match(/const CURRENT_SCHEMA_VERSION\s*=\s*(\d+)\s*;/)?.[1],
);

function readMigrations() {
  const blocks = [...source.matchAll(/if\s*\(version\s*<\s*(\d+)\)\s*\{([\s\S]*?)\n  \}/g)];
  return blocks.map((match) => {
    const expectedVersion = Number(match[1]);
    const body = match[2];
    const statements = [...body.matchAll(/(["'])(CREATE (?:TABLE|INDEX) IF NOT EXISTS[\s\S]*?;)\1/g)]
      .map((statement) => statement[2]);
    const versionWrites = [...body.matchAll(/PRAGMA user_version\s*=\s*(\d+)\s*;/g)]
      .map((write) => Number(write[1]));

    assert.deepEqual(
      versionWrites,
      [expectedVersion],
      'Migration ' + expectedVersion + ' must set its own version exactly once.',
    );
    assert.match(body, /withTransactionAsync\s*\(/, 'Migration ' + expectedVersion + ' must be transactional.');
    assert.ok(statements.length > 0, 'Migration ' + expectedVersion + ' must create schema objects.');
    return { version: expectedVersion, statements };
  });
}

const migrations = readMigrations();

function openDatabase() {
  const database = new DatabaseSync(':memory:');
  database.exec('PRAGMA foreign_keys = ON;');
  return database;
}

function getVersion(database) {
  return database.prepare('PRAGMA user_version').get().user_version;
}

function applyMigration(database, migration) {
  database.exec('BEGIN IMMEDIATE;');
  try {
    for (const statement of migration.statements) database.exec(statement);
    database.exec('PRAGMA user_version = ' + migration.version + ';');
    database.exec('COMMIT;');
  } catch (error) {
    database.exec('ROLLBACK;');
    throw error;
  }
}

function migrateDatabase(database) {
  const currentVersion = getVersion(database);
  if (currentVersion > CURRENT_SCHEMA_VERSION) {
    throw new Error('DATABASE_SCHEMA_VERSION_UNSUPPORTED');
  }
  if (currentVersion < 0) throw new Error('DATABASE_SCHEMA_VERSION_INVALID');

  for (const migration of migrations) {
    if (migration.version > currentVersion) applyMigration(database, migration);
  }
}

function applyMigrationsUpTo(database, version) {
  for (const migration of migrations) {
    if (migration.version <= version) applyMigration(database, migration);
  }
}

function tableNames(database) {
  return database.prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
  ).all().map((row) => row.name);
}

function indexNames(database) {
  return database.prepare(
    "SELECT name FROM sqlite_master WHERE type = 'index' AND name NOT LIKE 'sqlite_%' ORDER BY name",
  ).all().map((row) => row.name);
}

function count(database, table) {
  return database.prepare('SELECT COUNT(*) AS count FROM ' + table).get().count;
}

function seedExistingData(database, version) {
  const seeded = {
    profile: false,
    attempt: false,
    attemptEvent: false,
    reminder: false,
    streakEvent: false,
    restDay: false,
    appearance: false,
    session: false,
  };

  if (version >= 1) {
    database.prepare(
      'INSERT INTO learner_profile (learner_id, goal, created_at, updated_at) VALUES (?, ?, ?, ?)',
    ).run(1, 'everyday', '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z');
    seeded.profile = true;
  }
  if (version >= 2) {
    database.prepare(
      'INSERT INTO lesson_attempts (attempt_id, lesson_id, lesson_version, status, started_at, last_event_at, definition_json, snapshot_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    ).run('attempt-1', 'lesson-1', 'approved:1', 'in_progress', '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z', '{}', '{}');
    database.prepare(
      'INSERT INTO lesson_attempt_events (attempt_id, event_id, event_type, occurred_at, payload_json) VALUES (?, ?, ?, ?, ?)',
    ).run('attempt-1', 'event-1', 'attempt_started', '2026-01-01T00:00:00.000Z', '{}');
    seeded.attempt = true;
    seeded.attemptEvent = true;
  }
  if (version >= 3) {
    database.prepare(
      'INSERT INTO local_reminder_settings (reminder_id, enabled, hour, minute, notification_id, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).run(1, 0, 19, 0, null, '2026-01-01T00:00:00.000Z');
    seeded.reminder = true;
  }
  if (version >= 4) {
    database.prepare(
      'INSERT INTO streak_activity_events (event_id, activity_date, time_zone, activity_kind, source_id, occurred_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).run('streak-event-1', '2026-01-01', 'Asia/Kolkata', 'lesson_activity', 'activity-1', '2026-01-01T00:00:00.000Z');
    database.prepare(
      'INSERT INTO streak_rest_days (local_date, iso_week, time_zone, claimed_at) VALUES (?, ?, ?, ?)',
    ).run('2026-01-02', '2026-W01', 'Asia/Kolkata', '2026-01-02T00:00:00.000Z');
    seeded.streakEvent = true;
    seeded.restDay = true;
  }
  if (version >= 5) {
    database.prepare(
      'INSERT INTO local_appearance_settings (setting_id, color_scheme, updated_at) VALUES (?, ?, ?)',
    ).run(1, 'system', '2026-01-01T00:00:00.000Z');
    seeded.appearance = true;
  }

  return seeded;
}

function assertCurrentSchema(database) {
  assert.deepEqual(tableNames(database), [
    'learner_profile',
    'lesson_attempt_events',
    'lesson_attempts',
    'local_appearance_settings',
    'local_learner_session',
    'local_reminder_settings',
    'streak_activity_events',
    'streak_rest_days',
  ]);
  assert.deepEqual(indexNames(database), [
    'idx_lesson_attempts_resume',
    'idx_streak_activity_events_date',
  ]);
  assert.equal(getVersion(database), CURRENT_SCHEMA_VERSION);
  assert.equal(database.prepare('PRAGMA foreign_keys').get().foreign_keys, 1);
}

test('schema versions are contiguous and match the versioned migration blocks', () => {
  assert.equal(Number.isSafeInteger(CURRENT_SCHEMA_VERSION), true);
  assert.deepEqual(migrations.map((migration) => migration.version), [1, 2, 3, 4, 5, 6]);
  assert.equal(migrations.at(-1).version, CURRENT_SCHEMA_VERSION);
  assert.match(
    source,
    /if\s*\(version\s*>\s*CURRENT_SCHEMA_VERSION\)[\s\S]*?DATABASE_SCHEMA_VERSION_UNSUPPORTED/,
    'Database initialization must reject a database created by a newer app version.',
  );
});

test('fresh SQLite database applies every migration and enforces relational constraints', () => {
  const database = openDatabase();
  try {
    migrateDatabase(database);
    assertCurrentSchema(database);

    const foreignKeys = database.prepare('PRAGMA foreign_key_list(lesson_attempt_events)').all();
    assert.equal(foreignKeys.length, 1);
    assert.equal(foreignKeys[0].table, 'lesson_attempts');

    assert.throws(() => database.prepare(
      'INSERT INTO lesson_attempt_events (attempt_id, event_id, event_type, occurred_at, payload_json) VALUES (?, ?, ?, ?, ?)',
    ).run('missing-attempt', 'orphan-event', 'attempt_started', '2026-01-01T00:00:00.000Z', '{}'), /FOREIGN KEY/i);

    assert.throws(() => database.prepare(
      'INSERT INTO learner_profile (learner_id, created_at, updated_at) VALUES (?, ?, ?)',
    ).run(2, '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z'));
  } finally {
    database.close();
  }
});

test('upgrades from every previous schema version preserve rows and produce the same schema', () => {
  for (let startingVersion = 0; startingVersion <= CURRENT_SCHEMA_VERSION; startingVersion += 1) {
    const database = openDatabase();
    try {
      applyMigrationsUpTo(database, startingVersion);
      assert.equal(getVersion(database), startingVersion);
      const seeded = seedExistingData(database, startingVersion);

      migrateDatabase(database);
      assertCurrentSchema(database);

      assert.equal(count(database, 'learner_profile'), Number(seeded.profile), 'Profile rows survive upgrade from v' + startingVersion);
      assert.equal(count(database, 'lesson_attempts'), Number(seeded.attempt), 'Attempt rows survive upgrade from v' + startingVersion);
      assert.equal(count(database, 'lesson_attempt_events'), Number(seeded.attemptEvent), 'Attempt events survive upgrade from v' + startingVersion);
      assert.equal(count(database, 'local_reminder_settings'), Number(seeded.reminder), 'Reminder rows survive upgrade from v' + startingVersion);
      assert.equal(count(database, 'streak_activity_events'), Number(seeded.streakEvent), 'Streak events survive upgrade from v' + startingVersion);
      assert.equal(count(database, 'streak_rest_days'), Number(seeded.restDay), 'Rest days survive upgrade from v' + startingVersion);
      assert.equal(count(database, 'local_appearance_settings'), Number(seeded.appearance), 'Appearance rows survive upgrade from v' + startingVersion);
      assert.equal(count(database, 'local_learner_session'), Number(seeded.session), 'Session markers remain absent by default after upgrade from v' + startingVersion);

      const before = JSON.stringify({
        tables: tableNames(database),
        indexes: indexNames(database),
        version: getVersion(database),
      });
      migrateDatabase(database);
      const after = JSON.stringify({
        tables: tableNames(database),
        indexes: indexNames(database),
        version: getVersion(database),
      });
      assert.equal(after, before, 'Rechecking migrations must be a no-op for v' + startingVersion);
    } finally {
      database.close();
    }
  }
});

test('migration failure rolls back both schema changes and the version number', () => {
  const database = openDatabase();
  try {
    assert.throws(() => applyMigration(database, {
      version: 1,
      statements: [
        'CREATE TABLE migration_rollback_probe (id INTEGER PRIMARY KEY);',
        'INSERT INTO missing_migration_target (id) VALUES (1);',
      ],
    }));
    assert.equal(getVersion(database), 0);
    assert.deepEqual(tableNames(database), []);
  } finally {
    database.close();
  }
});

test('a database with a newer schema is rejected without changing its version', () => {
  const database = openDatabase();
  try {
    database.exec('PRAGMA user_version = ' + (CURRENT_SCHEMA_VERSION + 1) + ';');
    assert.throws(() => migrateDatabase(database), /DATABASE_SCHEMA_VERSION_UNSUPPORTED/);
    assert.equal(getVersion(database), CURRENT_SCHEMA_VERSION + 1);
    assert.deepEqual(tableNames(database), []);
  } finally {
    database.close();
  }
});
