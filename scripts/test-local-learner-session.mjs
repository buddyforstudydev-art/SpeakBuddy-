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
  return module.exports.createLocalLearnerSessionRepository(async () => database);
}

function makeDatabase({ profile = true, sessionRow = null } = {}) {
  const state = { profile, sessionRow };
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
      const previous = { ...state };
      try {
        await operation();
      } catch (error) {
        Object.assign(state, previous);
        throw error;
      }
    },
  };
  return { database, state };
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


test('onboarding completion activates the device-local learner session after profile persistence', () => {
  const application = readFileSync(new URL('../src/application/learnerProfile.ts', import.meta.url), 'utf8');
  assert.match(application, /await finishOnboarding\(draft\)/);
  assert.match(application, /await resumeLocalLearnerSession\(\)/);
});


test('local session operations are exposed through an application use-case boundary', () => {
  const application = readFileSync(new URL('../src/application/localLearnerSession.ts', import.meta.url), 'utf8');
  assert.match(application, /endLocalLearnerSession/);
  assert.match(application, /isLocalLearnerSessionActive/);
  assert.match(application, /resumeLocalLearnerSession/);
  assert.doesNotMatch(application, /fetch\(|https?:\/\//i);
});
