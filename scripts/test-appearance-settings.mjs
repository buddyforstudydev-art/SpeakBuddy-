import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const migrationSource = readFileSync(new URL('../src/data/database.ts', import.meta.url), 'utf8');
const repositorySource = readFileSync(new URL('../src/data/appearanceSettingsRepository.ts', import.meta.url), 'utf8');
const providerSource = readFileSync(new URL('../src/design-system/AppearancePreferenceProvider.tsx', import.meta.url), 'utf8');
const themeSource = readFileSync(new URL('../src/design-system/theme.ts', import.meta.url), 'utf8');
const rootLayout = readFileSync(new URL('../app/_layout.tsx', import.meta.url), 'utf8');
const settingsHome = readFileSync(new URL('../app/settings/index.tsx', import.meta.url), 'utf8');
const settingsSection = readFileSync(new URL('../app/settings/[section].tsx', import.meta.url), 'utf8');
const tailwindConfig = readFileSync(new URL('../tailwind.config.js', import.meta.url), 'utf8');
const appConfig = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8'));

function createDatabaseFromSource() {
  const statements = [...migrationSource.matchAll(/(["'])(CREATE (?:TABLE|INDEX) IF NOT EXISTS[\s\S]*?;)\1/g)]
    .map((match) => match[2]);
  const database = new DatabaseSync(':memory:');
  for (const statement of statements) database.exec(statement);
  return database;
}

function loadRepository(database) {
  const compiled = ts.transpileModule(repositorySource, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const moduleContext = { exports: {} };
  const fakeDatabase = {
    getFirstAsync: async (sql, ...parameters) => database.prepare(sql).get(...parameters) ?? null,
    withTransactionAsync: async (operation) => {
      database.exec('BEGIN IMMEDIATE;');
      try {
        await operation();
        database.exec('COMMIT;');
      } catch (error) {
        database.exec('ROLLBACK;');
        throw error;
      }
    },
    runAsync: async (sql, ...parameters) => {
      const result = database.prepare(sql).run(...parameters);
      return { changes: Number(result.changes) };
    },
  };

  runInNewContext(compiled.outputText, {
    exports: moduleContext.exports,
    module: moduleContext,
    require: (specifier) => {
      if (specifier === './database') return { getDatabase: async () => fakeDatabase };
      if (specifier === '../domain/applicationError') {
        return { createApplicationError: (descriptor) => ({ ...descriptor }) };
      }
      throw new Error('Unexpected repository dependency: ' + specifier);
    },
  });

  return moduleContext.exports;
}

test('appearance preference defaults to System and persists only approved choices in SQLite', async () => {
  const database = createDatabaseFromSource();
  try {
    const repository = loadRepository(database);
    assert.equal(await repository.getAppearancePreference(), 'system');

    await repository.saveAppearancePreference('dark');
    assert.equal(await repository.getAppearancePreference(), 'dark');

    await repository.saveAppearancePreference('light');
    assert.equal(await repository.getAppearancePreference(), 'light');

    await repository.saveAppearancePreference('system');
    assert.equal(await repository.getAppearancePreference(), 'system');

    const writesBeforeInvalidInput = database.prepare(
      'SELECT COUNT(*) AS count FROM local_appearance_settings',
    ).get().count;
    await assert.rejects(
      () => repository.saveAppearancePreference('sepia'),
      (error) => error.code === 'VALIDATION_FAILED' &&
        error.category === 'validation' &&
        error.recoverability === 'user_action' &&
        error.retryable === false &&
        error.safeMessageKey === 'validation.appearancePreferenceInvalid' &&
        error.context.feature === 'settings',
    );
    assert.equal(
      database.prepare('SELECT COUNT(*) AS count FROM local_appearance_settings').get().count,
      writesBeforeInvalidInput,
      'invalid input must not modify the persisted preference',
    );
    assert.equal(await repository.getAppearancePreference(), 'system');

    const stored = database.prepare(
      'SELECT color_scheme, updated_at FROM local_appearance_settings WHERE setting_id = 1',
    ).get();
    assert.equal(stored.color_scheme, 'system');
    assert.ok(typeof stored.updated_at === 'string' && stored.updated_at.length > 0);
  } finally {
    database.close();
  }
});


test('malformed persisted appearance values produce a typed corruption error without repair', async () => {
  const database = createDatabaseFromSource();
  try {
    database.exec('PRAGMA ignore_check_constraints = ON;');
    database.prepare(
      'INSERT INTO local_appearance_settings (setting_id, color_scheme, updated_at) VALUES (1, ?, ?)',
    ).run('sepia', '2026-12-06T10:00:00.000Z');
    database.exec('PRAGMA ignore_check_constraints = OFF;');

    const repository = loadRepository(database);
    await assert.rejects(repository.getAppearancePreference(), (error) =>
      error.code === 'DATABASE_CORRUPT' &&
      error.category === 'database' &&
      error.recoverability === 'terminal_for_feature' &&
      error.retryable === false &&
      error.safeMessageKey === 'storage.appearancePreferenceCorrupt' &&
      error.context.feature === 'settings');

    const persisted = database.prepare(
      'SELECT color_scheme FROM local_appearance_settings WHERE setting_id = 1',
    ).get();
    assert.equal(persisted.color_scheme, 'sepia', 'corrupt persisted state must not be silently overwritten');
  } finally {
    database.close();
  }
});

test('appearance row parser rejects unknown fields and missing or non-string values', () => {
  const repository = loadRepository(createDatabaseFromSource());
  assert.equal(repository.parsePersistedAppearancePreferenceRow({ color_scheme: 'dark' }), 'dark');
  for (const invalid of [
    null,
    [],
    {},
    { color_scheme: 'sepia' },
    { color_scheme: 1 },
    { color_scheme: 'dark', unexpected: true },
  ]) {
    assert.throws(
      () => repository.parsePersistedAppearancePreferenceRow(invalid),
      (error) => error.code === 'DATABASE_CORRUPT' &&
        error.safeMessageKey === 'storage.appearancePreferenceCorrupt',
    );
  }
});

test('appearance preference is wired to NativeWind and the root provider', () => {
  assert.match(providerSource, /from 'nativewind'/);
  assert.match(providerSource, /applyColorScheme\(saved\)/);
  assert.match(providerSource, /applyColorScheme\(nextPreference\)/);
  assert.ok(providerSource.includes('saveAppearancePreference(nextPreference)'));
  assert.ok(migrationSource.includes('if (version < 5)'));
  assert.ok(migrationSource.includes('PRAGMA user_version = 5'));
  assert.match(migrationSource, /PRAGMA user_version = 5/);
  assert.match(themeSource, /useColorScheme.*from 'nativewind'/);
  assert.match(rootLayout, /<AppearancePreferenceProvider>/);
  assert.equal(tailwindConfig.includes('darkMode: "class"'), true);
  assert.equal(appConfig.expo.userInterfaceStyle, 'automatic');
});

test('Settings exposes the three accessible appearance choices', () => {
  assert.match(settingsHome, /id: 'appearance'/);
  assert.match(settingsSection, /type Section = 'appearance'/);
  assert.match(settingsSection, /accessibilityRole="radiogroup"/);
  assert.match(settingsSection, /accessibilityRole="radio"/);
  assert.match(settingsSection, /accessibilityState=\{\{/);
  assert.match(settingsSection, /aria-checked=\{appearance\.preference === option\.value\}/);
  assert.match(settingsSection, /title: 'System'/);
  assert.match(settingsSection, /title: 'Dark'/);
  assert.match(settingsSection, /title: 'Light'/);
  assert.match(settingsSection, /setThemePreference|updatePreference/);
  assert.match(settingsSection, /Your choice is saved on this device/);
});
