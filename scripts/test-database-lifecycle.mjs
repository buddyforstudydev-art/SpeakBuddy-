import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/data/database.ts', import.meta.url), 'utf8');

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function createDatabase({
  version = 5,
  failPragma,
  failVersionRead,
  failMigration,
  closeError,
  closeGate,
} = {}) {
  const calls = [];
  let closeCount = 0;
  return {
    calls,
    get closeCount() { return closeCount; },
    async execAsync(sql) {
      calls.push({ method: 'execAsync', sql });
      if (failPragma && sql.startsWith('PRAGMA journal_mode')) throw failPragma;
    },
    async getFirstAsync(sql) {
      calls.push({ method: 'getFirstAsync', sql });
      if (failVersionRead) throw failVersionRead;
      if (sql === 'PRAGMA user_version') return { user_version: version };
      return null;
    },
    async withTransactionAsync(callback) {
      calls.push({ method: 'withTransactionAsync' });
      if (failMigration) throw failMigration;
      return callback();
    },
    async closeAsync() {
      closeCount += 1;
      calls.push({ method: 'closeAsync' });
      if (closeGate) await closeGate.promise;
      if (closeError) throw closeError;
    },
  };
}

function loadDatabaseModule(openDatabaseAsync, dev = true) {
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const module = { exports: {} };
  runInNewContext(compiled.outputText, {
    exports: module.exports,
    module,
    require: (specifier) => {
      if (specifier === 'expo-sqlite') return { openDatabaseAsync };
      throw new Error('Unexpected module import: ' + specifier);
    },
    __DEV__: dev,
    Promise,
    Error,
    Number,
  });
  return module.exports;
}

test('concurrent learner database callers share one initialization promise and one handle', async () => {
  const openGate = deferred();
  const database = createDatabase();
  let openCount = 0;
  const module = loadDatabaseModule(async (name) => {
    openCount += 1;
    assert.equal(name, 'speakbuddy.db');
    return openGate.promise;
  });

  const first = module.getDatabase();
  const second = module.getDatabase();
  const third = module.getDatabase();

  assert.equal(first, second);
  assert.equal(second, third);
  assert.equal(openCount, 1);

  openGate.resolve(database);
  const handles = await Promise.all([first, second, third]);
  assert.equal(handles.every((handle) => handle === database), true);
  assert.equal(openCount, 1);
});

test('PRAGMA initialization failure closes its acquired handle and preserves the original error', async () => {
  const originalError = new Error('PRAGMA setup failed');
  const closeError = new Error('close also failed');
  const failedDatabase = createDatabase({ failPragma: originalError, closeError });
  const retryDatabase = createDatabase();
  let openCount = 0;
  const module = loadDatabaseModule(async () => {
    openCount += 1;
    return openCount === 1 ? failedDatabase : retryDatabase;
  });

  await assert.rejects(module.getDatabase(), (error) => error === originalError);
  assert.equal(failedDatabase.closeCount, 1);

  const retried = await module.getDatabase();
  assert.equal(retried, retryDatabase);
  assert.equal(openCount, 2);
});

test('schema version read failure closes the handle and the next call retries', async () => {
  const originalError = new Error('user_version read failed');
  const failedDatabase = createDatabase({ failVersionRead: originalError });
  const retryDatabase = createDatabase();
  let openCount = 0;
  const module = loadDatabaseModule(async () => {
    openCount += 1;
    return openCount === 1 ? failedDatabase : retryDatabase;
  });

  await assert.rejects(module.getDatabase(), (error) => error === originalError);
  assert.equal(failedDatabase.closeCount, 1);
  assert.equal(await module.getDatabase(), retryDatabase);
  assert.equal(openCount, 2);
});

test('migration failure closes the handle and clears the rejected initialization cache', async () => {
  const originalError = new Error('migration transaction failed');
  const failedDatabase = createDatabase({ version: 0, failMigration: originalError });
  const retryDatabase = createDatabase();
  let openCount = 0;
  const module = loadDatabaseModule(async () => {
    openCount += 1;
    return openCount === 1 ? failedDatabase : retryDatabase;
  });

  await assert.rejects(module.getDatabase(), (error) => error === originalError);
  assert.equal(failedDatabase.closeCount, 1);
  assert.equal(await module.getDatabase(), retryDatabase);
  assert.equal(openCount, 2);
});

test('unsupported and invalid schema versions close once and retain the schema error if close fails', async () => {
  for (const fixture of [
    { version: 7, message: 'DATABASE_SCHEMA_VERSION_UNSUPPORTED' },
    { version: -1, message: 'DATABASE_SCHEMA_VERSION_INVALID' },
  ]) {
    const closeError = new Error('close failed');
    const database = createDatabase({ version: fixture.version, closeError });
    const module = loadDatabaseModule(async () => database);

    await assert.rejects(module.getDatabase(), (error) => error.message === fixture.message);
    assert.equal(database.closeCount, 1);
  }
});

test('closeDatabase is idempotent, then a later getDatabase opens a fresh handle', async () => {
  const firstDatabase = createDatabase();
  const secondDatabase = createDatabase();
  let openCount = 0;
  const module = loadDatabaseModule(async () => {
    openCount += 1;
    return openCount === 1 ? firstDatabase : secondDatabase;
  });

  assert.equal(await module.getDatabase(), firstDatabase);
  await module.closeDatabase();
  assert.equal(firstDatabase.closeCount, 1);

  await module.closeDatabase();
  assert.equal(firstDatabase.closeCount, 1);

  assert.equal(await module.getDatabase(), secondDatabase);
  assert.equal(openCount, 2);
});

test('getDatabase waits for an active close before opening a new handle', async () => {
  const closeGate = deferred();
  const firstDatabase = createDatabase({ closeGate });
  const secondDatabase = createDatabase();
  let openCount = 0;
  const module = loadDatabaseModule(async () => {
    openCount += 1;
    return openCount === 1 ? firstDatabase : secondDatabase;
  });

  assert.equal(await module.getDatabase(), firstDatabase);
  const closing = module.closeDatabase();
  const reopening = module.getDatabase();

  await Promise.resolve();
  assert.equal(firstDatabase.closeCount, 1);
  assert.equal(openCount, 1, 'a second handle must not open while the first is closing');

  closeGate.resolve();
  await closing;
  assert.equal(await reopening, secondDatabase);
  assert.equal(openCount, 2);
});

test('a failed explicit close keeps the current cache and allows close retry without opening a second handle', async () => {
  const firstDatabase = createDatabase({ closeError: new Error('transient close failure') });
  let openCount = 0;
  const module = loadDatabaseModule(async () => {
    openCount += 1;
    return firstDatabase;
  });

  assert.equal(await module.getDatabase(), firstDatabase);
  await assert.rejects(module.closeDatabase(), /transient close failure/);
  assert.equal(await module.getDatabase(), firstDatabase);
  assert.equal(openCount, 1);
});

test('closing before initialization is a no-op', async () => {
  let openCount = 0;
  const module = loadDatabaseModule(async () => {
    openCount += 1;
    return createDatabase();
  });

  await module.closeDatabase();
  assert.equal(openCount, 0);
});

test('isolated QA database has a separate cache and explicit close/reopen lifecycle', async () => {
  const learnerDatabase = createDatabase();
  const qaFirstDatabase = createDatabase();
  const qaSecondDatabase = createDatabase();
  const openedNames = [];
  const module = loadDatabaseModule(async (name) => {
    openedNames.push(name);
    if (name === 'speakbuddy.db') return learnerDatabase;
    return openedNames.filter((item) => item === 'speakbuddy-native-qa.db').length === 1
      ? qaFirstDatabase
      : qaSecondDatabase;
  });

  assert.equal(await module.getDatabase(), learnerDatabase);
  assert.equal(await module.openIsolatedDatabaseForTesting('speakbuddy-native-qa.db'), qaFirstDatabase);
  await module.closeIsolatedDatabaseForTesting();
  assert.equal(qaFirstDatabase.closeCount, 1);
  assert.equal(await module.openIsolatedDatabaseForTesting('speakbuddy-native-qa.db'), qaSecondDatabase);
  assert.equal(learnerDatabase.closeCount, 0);
  assert.deepEqual(openedNames, ['speakbuddy.db', 'speakbuddy-native-qa.db', 'speakbuddy-native-qa.db']);
});

test('isolated QA database remains development-only and name-allowlisted', () => {
  const module = loadDatabaseModule(async () => createDatabase(), false);
  assert.throws(
    () => module.openIsolatedDatabaseForTesting('speakbuddy-native-qa.db'),
    /development builds/,
  );

  const developmentModule = loadDatabaseModule(async () => createDatabase(), true);
  assert.throws(
    () => developmentModule.openIsolatedDatabaseForTesting('other.db'),
    /Only the isolated SpeakBuddy native QA database/,
  );
});
