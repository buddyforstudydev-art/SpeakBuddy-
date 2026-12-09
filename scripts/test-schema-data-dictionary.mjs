import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const source = readFileSync(new URL('../src/data/database.ts', import.meta.url), 'utf8');
const dictionary = readFileSync(new URL('../Docs/SQLITE_SCHEMA_DATA_DICTIONARY.md', import.meta.url), 'utf8');
const currentVersion = Number(source.match(/const CURRENT_SCHEMA_VERSION\s*=\s*(\d+)\s*;/)?.[1]);

function splitTopLevelDefinitions(value) {
  const parts = [];
  let start = 0;
  let depth = 0;
  let quoted = false;

  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    if (char === "'") {
      if (quoted && value[index + 1] === "'") {
        index += 1;
      } else {
        quoted = !quoted;
      }
      continue;
    }
    if (quoted) continue;
    if (char === '(') depth += 1;
    else if (char === ')') depth -= 1;
    else if (char === ',' && depth === 0) {
      parts.push(value.slice(start, index).trim());
      start = index + 1;
    }
  }

  parts.push(value.slice(start).trim());
  return parts.filter(Boolean);
}

function tableStatements() {
  return [...source.matchAll(/(["'])(CREATE TABLE IF NOT EXISTS[\s\S]*?;)\1/g)]
    .map((match) => match[2]);
}

function tableColumns(statement) {
  const tableName = statement.match(/CREATE TABLE IF NOT EXISTS\s+(\w+)/)?.[1];
  const body = statement.slice(statement.indexOf('(') + 1, statement.lastIndexOf(')'));
  const definitions = splitTopLevelDefinitions(body);
  const columns = definitions.filter((definition) =>
    !/^(PRIMARY KEY|FOREIGN KEY|CHECK|UNIQUE|CONSTRAINT)\b/i.test(definition),
  );
  return { tableName, columns };
}

function migrationBlocks() {
  return [...source.matchAll(/if\s*\(version\s*<\s*(\d+)\)\s*\{([\s\S]*?)\n  \}/g)]
    .map((match) => ({ version: Number(match[1]), body: match[2] }));
}

test('dictionary schema version and migration sequence match the implementation', () => {
  assert.equal(currentVersion, 6);
  const migrations = migrationBlocks();
  assert.deepEqual(migrations.map((migration) => migration.version), [1, 2, 3, 4, 5, 6]);

  for (const migration of migrations) {
    const writes = [...migration.body.matchAll(/PRAGMA user_version\s*=\s*(\d+)\s*;/g)]
      .map((match) => Number(match[1]));
    assert.deepEqual(writes, [migration.version], 'v' + migration.version + ' must write its own version exactly once');
    assert.match(migration.body, /withTransactionAsync\s*\(/, 'v' + migration.version + ' must be transactional');
  }

  assert.match(dictionary, /Observed schema version:\*\* 6/);
  assert.match(dictionary, /database with no user version is treated as version 0/i);
  assert.match(dictionary, /database version greater than `CURRENT_SCHEMA_VERSION = 6` is rejected/i);
  assert.match(dictionary, /PRAGMA journal_mode = WAL/);
  assert.match(dictionary, /PRAGMA foreign_keys = ON/);
  assert.match(dictionary, /not an encryption guarantee/i);
});

test('dictionary contains every current table and every DDL column definition', () => {
  const statements = tableStatements();
  assert.equal(statements.length, 8, 'The current schema must contain exactly eight CREATE TABLE blocks');

  const tables = statements.map(tableColumns);
  assert.deepEqual(tables.map((table) => table.tableName).sort(), [
    'learner_profile',
    'lesson_attempt_events',
    'lesson_attempts',
    'local_appearance_settings',
    'local_learner_session',
    'local_reminder_settings',
    'streak_activity_events',
    'streak_rest_days',
  ]);

  for (const table of tables) {
    const heading = new RegExp('^### \\d+\\.\\d+ `' + table.tableName + '`', 'm');
    assert.match(dictionary, heading, 'Missing dictionary section for ' + table.tableName);
    const sectionStart = dictionary.search(heading);
    const nextSectionOffset = dictionary.slice(sectionStart + 1).search(/^### /m);
    const section = nextSectionOffset < 0
      ? dictionary.slice(sectionStart)
      : dictionary.slice(sectionStart, sectionStart + 1 + nextSectionOffset);

    for (const definition of table.columns) {
      const columnName = definition.split(/\s+/)[0];
      assert.ok(
        section.includes('`' + columnName + '`'),
        'Missing ' + table.tableName + '.' + columnName,
      );
      const columnDefinition = definition.slice(columnName.length).trim();
      assert.ok(
        section.includes('`' + columnDefinition + '`'),
        'DDL definition drift for ' + table.tableName + '.' + columnName + ': ' + columnDefinition,
      );
    }
  }
});

test('dictionary contains the complete named-index definitions and relational constraints', () => {
  const indexes = [...source.matchAll(/(["'])(CREATE INDEX IF NOT EXISTS[^;]*;)\1/g)]
    .map((match) => match[2]);
  assert.deepEqual(indexes, [
    'CREATE INDEX IF NOT EXISTS idx_lesson_attempts_resume ON lesson_attempts(status, last_event_at DESC);',
    'CREATE INDEX IF NOT EXISTS idx_streak_activity_events_date ON streak_activity_events(activity_date DESC);',
  ]);

  for (const index of indexes) {
    const name = index.match(/CREATE INDEX IF NOT EXISTS\s+(\w+)/)[1];
    const definition = index.match(/ON\s+([^;]+);$/)[1];
    assert.ok(dictionary.includes('`' + name + '`'), 'Missing index ' + name);
    assert.ok(dictionary.includes('`' + definition + '`'), 'Index definition drift for ' + name);
  }

  assert.match(dictionary, /PRIMARY KEY \(attempt_id, event_id\)/);
  assert.match(dictionary, /ON DELETE CASCADE/);
  assert.match(dictionary, /streak_rest_days\.iso_week.*UNIQUE/i);
  assert.match(dictionary, /learner_id = 1/);
  assert.match(dictionary, /reminder_id = 1/);
  assert.match(dictionary, /setting_id = 1/);
});

test('dictionary records current ownership, export/deletion scope and unresolved policy boundaries', () => {
  for (const required of [
    'learnerProfileRepository',
    'lessonAttemptRepository',
    'localReminderRepository',
    'streakRepository',
    'appearanceSettingsRepository',
    'localLearnerSessionRepository',
    'localLearnerDataRepository',
    'lesson_attempt_events',
    'lesson_attempts',
    'streak_activity_events',
    'streak_rest_days',
    'local_reminder_settings',
    'learner_profile',
    'local_appearance_settings',
    '2,000,000',
    'does not configure SQLCipher',
    'retention periods',
    'partial JSON is ever returned',
    'not a new product, legal, privacy-retention or API contract approval',
  ]) {
    assert.ok(dictionary.includes(required), 'Dictionary is missing required source/lifecycle statement: ' + required);
  }

  assert.match(dictionary, /appearance.*not.*learner/i);
  assert.match(dictionary, /deletion.*appearance/i);
  assert.match(dictionary, /no.*cloud/i);
});
