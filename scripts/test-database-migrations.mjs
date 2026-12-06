import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = readFileSync(new URL('../src/data/database.ts', import.meta.url), 'utf8');

function getSchemaStatements() {
  return [...source.matchAll(/(["'])(CREATE (?:TABLE|INDEX) IF NOT EXISTS[\s\S]*?;)\1/g)]
    .map((match) => match[2]);
}

test('all current SQLite table and index migrations execute in a real SQLite database', () => {
  const statements = getSchemaStatements();
  assert.equal(statements.length, 9, 'expected seven tables and two indexes');

  const database = new DatabaseSync(':memory:');
  try {
    for (const statement of statements) {
      assert.match(statement, /;$/, 'each schema statement must terminate cleanly');
      database.exec(statement);
    }

    const tables = database.prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    ).all().map((row) => row.name);

    assert.deepEqual(tables, [
      'learner_profile',
      'lesson_attempt_events',
      'lesson_attempts',
      'local_appearance_settings',
      'local_reminder_settings',
      'streak_activity_events',
      'streak_rest_days',
    ]);

    const indexes = database.prepare(
      "SELECT name FROM sqlite_master WHERE type = 'index' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    ).all().map((row) => row.name);

    assert.deepEqual(indexes, [
      'idx_lesson_attempts_resume',
      'idx_streak_activity_events_date',
    ]);
  } finally {
    database.close();
  }
});
