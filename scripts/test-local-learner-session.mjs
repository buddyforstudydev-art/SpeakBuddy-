import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(
  new URL('../src/data/localLearnerSessionRepository.ts', import.meta.url),
  'utf8',
);

function compileRepository(database) {
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  const require = (specifier) => {
    if (specifier === './database') return { getDatabase: async () => database };
    if (specifier === '../domain/applicationError') {
      return {
        createApplicationError: (descriptor) => Object.assign(
          new Error(descriptor.safeMessageKey),
          descriptor,
        ),
      };
    }
    throw new Error('Unexpected import: ' + specifier);
  };
  runInNewContext(compiled.outputText, { exports: module.exports, module, require, Object });
  return {
    ...module.exports.createLocalLearnerSessionRepository(async () => database),
    activateSessionInTransaction: module.exports.activateLocalLearnerSessionInTransaction,
  };
}

function makeDatabase({ profile = true, sessionRow = null } = {}) {
  const state = { profile, sessionRow };
  let transactionCalls = 0;
  const database = {
    async getFirstAsync(sql) {
      if (sql.includes('SELECT is_active')) {
        return state.sessionRow === null ? null : { is_active: state.sessionRow };
      }
      if (sql.includes('SELECT learner_id')) {
        return state.profile ? { learner_id: 1 } : null;
      }
      throw new Error('Unexpected query: ' + sql);
    },
    async runAsync(sql) {
      if (!sql.includes('INSERT INTO local_learner_session')) {
        throw new Error('Unexpected statement: ' + sql);
      }
      state.sessionRow = sql.includes('VALUES (1, 0, ?)') ? 0 : 1;
    },
    async withTransactionAsync(operation) {
      transactionCalls += 1;
      const previous = { ...state };
      try {
        await operation();
      } catch (error) {
        Object.assign(state, previous);
        throw error;
      }
    },
  };
  return { database, state, getTransactionCalls: () => transactionCalls };
}

test('a missing session row defaults to active for existing installations', async () => {
  const { database } = makeDatabase({ profile: true, sessionRow: null });
  const repository = compileRepository(database);
  assert.equal(await repository.isSessionActive(), true);
});

test('sign out persists an inactive device-local session without deleting the profile', async () => {
  const { database, state } = makeDatabase({ profile: true, sessionRow: null });
  const repository = compileRepository(database);
  await repository.endSession();
  assert.equal(state.sessionRow, 0);
  assert.equal(state.profile, true);
  assert.equal(await repository.isSessionActive(), false);
});

test('resume reactivates a saved profile only after confirming it exists', async () => {
  const { database, state } = makeDatabase({ profile: true, sessionRow: 0 });
  const repository = compileRepository(database);
  assert.equal(await repository.resumeSession(), true);
  assert.equal(state.sessionRow, 1);
  assert.equal(await repository.isSessionActive(), true);
});

test('resume does not create an active session when no local learner profile exists', async () => {
  const { database, state } = makeDatabase({ profile: false, sessionRow: 0 });
  const repository = compileRepository(database);
  assert.equal(await repository.resumeSession(), false);
  assert.equal(state.sessionRow, 0);
});

test('transaction-scoped session activation does not start its own transaction', async () => {
  const { database, state, getTransactionCalls } = makeDatabase({ profile: true, sessionRow: null });
  const repository = compileRepository(database);
  await repository.activateSessionInTransaction(database, '2026-12-09T00:00:00.000Z');
  assert.equal(state.sessionRow, 1);
  assert.equal(getTransactionCalls(), 0);
});

test('transaction-scoped activation refuses to overwrite a corrupt persisted marker', async () => {
  const { database, state } = makeDatabase({ profile: true, sessionRow: 9 });
  const repository = compileRepository(database);
  await assert.rejects(
    repository.activateSessionInTransaction(database, '2026-12-09T00:00:00.000Z'),
    (error) => error.code === 'DATABASE_CORRUPT',
  );
  assert.equal(state.sessionRow, 9);
});

test('invalid persisted session state fails closed as local database corruption', async () => {
  const { database } = makeDatabase({ profile: true, sessionRow: 2 });
  const repository = compileRepository(database);
  await assert.rejects(repository.isSessionActive(), (error) =>
    error.code === 'DATABASE_CORRUPT' &&
    error.safeMessageKey === 'storage.localSessionCorrupt' &&
    error.recoverability === 'terminal_for_feature');
});

test('resume refuses to overwrite a corrupt session marker', async () => {
  const { database, state } = makeDatabase({ profile: true, sessionRow: 7 });
  const repository = compileRepository(database);
  await assert.rejects(repository.resumeSession(), (error) => error.code === 'DATABASE_CORRUPT');
  assert.equal(state.sessionRow, 7);
});

test('Me signs out through the session use case and keeps deletion separate', () => {
  const me = readFileSync(new URL('../app/(tabs)/me.tsx', import.meta.url), 'utf8');
  assert.match(me, /endLocalLearnerSession/);
  assert.match(me, /Sign out on this device/);
  assert.match(me, /AppDialog/);
  assert.match(me, /Your profile, preferences, reminders and learning history remain on this device/);
  assert.doesNotMatch(me, /deleteLocalLearnerData/);
});

test('Welcome resumes the stored local profile without inventing account credentials', () => {
  const welcome = readFileSync(new URL('../app/welcome.tsx', import.meta.url), 'utf8');
  assert.match(welcome, /resumeLocalLearnerSession/);
  assert.match(welcome, /Continue on this device/);
  assert.match(welcome, /getLearnerProfile/);
  assert.doesNotMatch(welcome, /password|email address|one.time code|OAuth/i);
});


test('onboarding completion commits the profile and active session through one repository transaction', () => {
  const application = readFileSync(new URL('../src/application/learnerProfile.ts', import.meta.url), 'utf8');
  const repository = readFileSync(new URL('../src/data/learnerProfileRepository.ts', import.meta.url), 'utf8');
  assert.match(application, /await finishOnboarding\(draft\)/);
  assert.doesNotMatch(application, /resumeLocalLearnerSession/);
  assert.match(repository, /await database\.withTransactionAsync\(async \(\) => \{/);
  assert.match(repository, /activateLocalLearnerSessionInTransaction\(database, now\)/);
});


test('local session operations are exposed through an application use-case boundary', () => {
  const application = readFileSync(new URL('../src/application/localLearnerSession.ts', import.meta.url), 'utf8');
  assert.match(application, /endLocalLearnerSession/);
  assert.match(application, /isLocalLearnerSessionActive/);
  assert.match(application, /resumeLocalLearnerSession/);
  assert.doesNotMatch(application, /fetch\(|https?:\/\//i);
});


test('overlapping session mutations commit in request order', async () => {
  const { database, state } = makeDatabase({ profile: true, sessionRow: 1 });
  let releaseSignOut;
  let signalSignOutStarted;
  const signOutGate = new Promise((resolve) => { releaseSignOut = resolve; });
  const signOutStarted = new Promise((resolve) => { signalSignOutStarted = resolve; });
  const originalTransaction = database.withTransactionAsync.bind(database);
  let transactionCount = 0;
  database.withTransactionAsync = async (operation) => {
    transactionCount += 1;
    if (transactionCount === 1) {
      signalSignOutStarted();
      await signOutGate;
    }
    return originalTransaction(operation);
  };

  const repository = compileRepository(database);
  const signOut = repository.endSession();
  const resume = repository.resumeSession();
  await signOutStarted;
  assert.equal(transactionCount, 1, 'resume must wait behind the pending sign-out');
  releaseSignOut();
  await Promise.all([signOut, resume]);
  assert.equal(state.sessionRow, 1, 'the later resume request must win');
});

test('session state reads wait for pending writes and observe the committed state', async () => {
  const { database, state } = makeDatabase({ profile: true, sessionRow: 1 });
  let releaseSignOut;
  const signOutGate = new Promise((resolve) => { releaseSignOut = resolve; });
  const originalTransaction = database.withTransactionAsync.bind(database);
  database.withTransactionAsync = async (operation) => {
    await signOutGate;
    return originalTransaction(operation);
  };

  const repository = compileRepository(database);
  const signOut = repository.endSession();
  let readSettled = false;
  const snapshot = repository.isSessionActive().then((value) => {
    readSettled = true;
    return value;
  });
  await Promise.resolve();
  assert.equal(readSettled, false, 'read must not pass an in-flight session mutation');
  releaseSignOut();
  await signOut;
  assert.equal(await snapshot, false);
  assert.equal(state.sessionRow, 0);
});

test('a failed session mutation does not poison later queued operations', async () => {
  const { database, state } = makeDatabase({ profile: true, sessionRow: 9 });
  const repository = compileRepository(database);
  await assert.rejects(repository.endSession(), (error) => error.code === 'DATABASE_CORRUPT');
  state.sessionRow = 0;
  assert.equal(await repository.resumeSession(), true);
  assert.equal(state.sessionRow, 1);
});
