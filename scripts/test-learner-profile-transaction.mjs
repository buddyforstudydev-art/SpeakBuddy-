import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const completeDraft = {
  goal: 'everyday',
  goalDetail: '',
  deadline: 'three_months',
  dailyMinutes: 10,
  nativeLanguage: { code: 'hi', name: 'Hindi' },
  speakingComfort: 'simple_sentences',
};

function loadRepository(getDatabaseConnection, sessionRepositoryOverride = null) {
  const source = readFileSync(new URL('../src/data/learnerProfileRepository.ts', import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  const mockedRequire = (specifier) => {
    if (specifier === './database') return { getDatabase: getDatabaseConnection };
    if (specifier === './learnerProfileValidator') {
      const goals = ['everyday', 'education', 'interviews', 'work', 'fluency', 'other'];
      const deadlines = ['asap', 'one_month', 'three_months', 'six_months', 'none'];
      const minutes = [5, 10, 15, 20, 30];
      const comfort = ['not_speaking', 'words_only', 'simple_sentences', 'short_conversation', 'hesitant', 'comfortable'];
      const valid = (draft) => Boolean(
        draft && typeof draft === 'object' && !Array.isArray(draft) &&
        Object.keys(draft).length === 6 &&
        (draft.goal === null || goals.includes(draft.goal)) &&
        typeof draft.goalDetail === 'string' && draft.goalDetail.length <= 500 &&
        (draft.deadline === null || deadlines.includes(draft.deadline)) &&
        (draft.dailyMinutes === null || minutes.includes(draft.dailyMinutes)) &&
        (draft.nativeLanguage === null || (
          typeof draft.nativeLanguage === 'object' &&
          ['hi', 'other'].includes(draft.nativeLanguage.code) &&
          typeof draft.nativeLanguage.name === 'string' &&
          draft.nativeLanguage.name.trim().length >= 2 &&
          draft.nativeLanguage.name.length <= 100
        )) &&
        (draft.speakingComfort === null || comfort.includes(draft.speakingComfort))
      );
      const complete = (draft) => Boolean(
        valid(draft) && draft.goal && draft.deadline && draft.dailyMinutes &&
        draft.nativeLanguage?.code && draft.nativeLanguage.name.trim() &&
        draft.speakingComfort
      );
      return {
        parsePersistedLearnerProfileRow: () => {
          throw new Error('Profile read was not expected in this transaction test.');
        },
        isValidOnboardingDraft: valid,
        isCompleteOnboardingDraft: complete,
      };
    }
    if (specifier === './localLearnerSessionRepository') {
      return sessionRepositoryOverride ?? {
        activateLocalLearnerSessionInTransaction: async (database, now) => {
          const existing = await database.getFirstAsync(
            'SELECT is_active FROM local_learner_session WHERE session_id = 1;',
          );
          if (existing !== null && existing.is_active !== 0 && existing.is_active !== 1) {
            throw new Error('invalid local learner session marker');
          }
          await database.runAsync(
            'INSERT INTO local_learner_session (session_id, is_active, updated_at) VALUES (1, 1, ?) ' +
            'ON CONFLICT(session_id) DO UPDATE SET is_active = 1, updated_at = excluded.updated_at;',
            now,
          );
        },
      };
    }
    if (specifier === '../domain/applicationError') {
      return { createApplicationError: (descriptor) => ({ ...descriptor }) };
    }
    throw new Error(`Unexpected module import: ${specifier}`);
  };
  runInNewContext(compiled.outputText, { exports: module.exports, module, require: mockedRequire });
  return module.exports.createLearnerProfileRepository;
}

function createFakeDatabase({ failCompletionUpdate = false, failSessionActivation = false } = {}) {
  const calls = [];
  let inTransaction = false;
  let state = null;
  const database = {
    async getFirstAsync(sql) {
      calls.push({ kind: 'read', sql, inTransaction });
      if (sql.includes('SELECT is_active')) {
        return state && state.session_active !== undefined
          ? { is_active: state.session_active }
          : null;
      }
      throw new Error(`Unexpected read: ${sql}`);
    },
    async runAsync(sql, ...args) {
      calls.push({ kind: 'query', sql, args, inTransaction });
      if (sql.startsWith('INSERT INTO learner_profile')) {
        const updatedFields = {
          goal: args[0], goal_detail: args[1], deadline: args[2], daily_minutes: args[3],
          native_language_code: args[4], native_language_name: args[5],
          speaking_comfort: args[6],
        };
        if (state) Object.assign(state, updatedFields);
        else state = { ...updatedFields, onboarding_completed: 0 };
        return;
      }
      if (sql.startsWith('UPDATE learner_profile SET onboarding_completed = 1')) {
        if (failCompletionUpdate) throw new Error('simulated storage failure');
        if (state) state.onboarding_completed = 1;
        return;
      }
      if (sql.startsWith('INSERT INTO local_learner_session')) {
        if (failSessionActivation) throw new Error('simulated session activation failure');
        if (state) state.session_active = 1;
        return;
      }
      throw new Error(`Unexpected SQL: ${sql}`);
    },
    async withTransactionAsync(operation) {
      calls.push({ kind: 'begin' });
      const snapshot = state ? { ...state } : null;
      inTransaction = true;
      try {
        await operation();
        calls.push({ kind: 'commit' });
      } catch (error) {
        state = snapshot;
        calls.push({ kind: 'rollback' });
        throw error;
      } finally {
        inTransaction = false;
      }
    },
    getState: () => state,
    getCalls: () => calls,
  };
  return database;
}

test('completeOnboarding writes answers and completion marker in one transaction', async () => {
  const database = createFakeDatabase();
  let connectionRequests = 0;
  const createRepository = loadRepository(async () => database);
  const repository = createRepository(async () => { connectionRequests += 1; return database; });

  await repository.completeOnboarding(completeDraft);

  assert.equal(connectionRequests, 1);
  assert.equal(database.getState().goal, 'everyday');
  assert.equal(database.getState().onboarding_completed, 1);
  assert.equal(database.getState().session_active, 1);
  assert.deepEqual(database.getCalls().map((call) => call.kind), ['begin', 'query', 'query', 'read', 'query', 'commit']);
  assert.equal(database.getCalls().filter((call) => call.kind === 'query' || call.kind === 'read').every((call) => call.inTransaction), true);
});

test('completion marker failure rolls back the onboarding draft upsert', async () => {
  const database = createFakeDatabase({ failCompletionUpdate: true });
  const createRepository = loadRepository(async () => database);
  const repository = createRepository(async () => database);

  await assert.rejects(repository.completeOnboarding(completeDraft), /simulated storage failure/);
  assert.equal(database.getState(), null);
  assert.deepEqual(database.getCalls().map((call) => call.kind), ['begin', 'query', 'query', 'rollback']);
});

test('session activation failure rolls back the completed profile and marker together', async () => {
  const database = createFakeDatabase({ failSessionActivation: true });
  const createRepository = loadRepository(async () => database);
  const repository = createRepository(async () => database);

  await assert.rejects(repository.completeOnboarding(completeDraft), /simulated session activation failure/);
  assert.equal(database.getState(), null);
  assert.deepEqual(database.getCalls().map((call) => call.kind), ['begin', 'query', 'query', 'read', 'query', 'rollback']);
  assert.equal(
    database.getCalls().filter((call) => call.kind === 'query' || call.kind === 'read').every((call) => call.inTransaction),
    true,
  );
});

test('standalone draft save remains a single upsert without completion', async () => {
  const database = createFakeDatabase();
  const createRepository = loadRepository(async () => database);
  const repository = createRepository(async () => database);

  await repository.saveOnboardingDraft(completeDraft);

  assert.equal(database.getState().goal, 'everyday');
  assert.equal(database.getState().onboarding_completed, 0);
  assert.deepEqual(database.getCalls().map((call) => call.kind), ['query']);
  assert.equal(database.getCalls()[0].inTransaction, false);
});

test('invalid onboarding is rejected before opening the database', async () => {
  let connectionRequests = 0;
  const createRepository = loadRepository(async () => createFakeDatabase());
  const repository = createRepository(async () => { connectionRequests += 1; return createFakeDatabase(); });

  await assert.rejects(
    repository.completeOnboarding({ ...completeDraft, nativeLanguage: null }),
    (error) => error.code === 'VALIDATION_FAILED' &&
      error.safeMessageKey === 'validation.onboardingDraftIncomplete',
  );
  assert.equal(connectionRequests, 0);
});


test('saving a later draft does not clear an existing completion marker', async () => {
  const database = createFakeDatabase();
  const createRepository = loadRepository(async () => database);
  const repository = createRepository(async () => database);

  await repository.completeOnboarding(completeDraft);
  database.getCalls().length = 0;
  await repository.saveOnboardingDraft({ ...completeDraft, dailyMinutes: 15 });

  assert.equal(database.getState().onboarding_completed, 1);
  assert.equal(database.getState().daily_minutes, 15);
  assert.deepEqual(database.getCalls().map((call) => call.kind), ['query']);
});


function compileActualSessionRepository(database) {
  const source = readFileSync(
    new URL('../src/data/localLearnerSessionRepository.ts', import.meta.url),
    'utf8',
  );
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  runInNewContext(compiled.outputText, {
    exports: module.exports,
    module,
    require: (specifier) => {
      if (specifier === './database') return { getDatabase: async () => database };
      if (specifier === '../domain/applicationError') {
        return {
          createApplicationError: (descriptor) => Object.assign(new Error(descriptor.safeMessageKey), descriptor),
        };
      }
      throw new Error('Unexpected session repository import: ' + specifier);
    },
    Object,
    Error,
  });
  return {
    activateLocalLearnerSessionInTransaction:
      module.exports.activateLocalLearnerSessionInTransaction,
    createLocalLearnerSessionRepository:
      module.exports.createLocalLearnerSessionRepository,
  };
}

function createRealSqliteDatabase() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE learner_profile (
      learner_id INTEGER PRIMARY KEY NOT NULL CHECK (learner_id = 1),
      goal TEXT,
      goal_detail TEXT,
      deadline TEXT,
      daily_minutes INTEGER CHECK (daily_minutes IS NULL OR daily_minutes IN (5, 10, 15, 20, 30)),
      native_language_code TEXT,
      native_language_name TEXT,
      speaking_comfort TEXT,
      onboarding_completed INTEGER NOT NULL DEFAULT 0 CHECK (onboarding_completed IN (0, 1)),
      onboarding_completed_at TEXT,
      diagnostic_status TEXT NOT NULL DEFAULT 'not_started' CHECK (diagnostic_status IN ('not_started', 'deferred')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE local_learner_session (
      session_id INTEGER PRIMARY KEY NOT NULL CHECK (session_id = 1),
      is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
      updated_at TEXT NOT NULL
    );
  `);

  const database = {
    async getFirstAsync(sql, ...params) {
      return sqlite.prepare(sql).get(...params) ?? null;
    },
    async runAsync(sql, ...params) {
      const result = sqlite.prepare(sql).run(...params);
      return { changes: Number(result.changes) };
    },
    async withTransactionAsync(operation) {
      sqlite.exec('BEGIN IMMEDIATE;');
      try {
        await operation();
        sqlite.exec('COMMIT;');
      } catch (error) {
        sqlite.exec('ROLLBACK;');
        throw error;
      }
    },
    readProfile() {
      return sqlite.prepare('SELECT * FROM learner_profile WHERE learner_id = 1;').get() ?? null;
    },
    readSession() {
      return sqlite.prepare('SELECT * FROM local_learner_session WHERE session_id = 1;').get() ?? null;
    },
    close() {
      sqlite.close();
    },
    sqlite,
  };
  return database;
}

test('real SQLite commits the completed profile and active local session as one onboarding transaction', async () => {
  const database = createRealSqliteDatabase();
  try {
    const actualSessionRepository = compileActualSessionRepository(database);
    const repository = loadRepository(
      async () => database,
      actualSessionRepository,
    )(async () => database);

    await repository.completeOnboarding(completeDraft);

    const savedProfile = database.readProfile();
    const savedSession = database.readSession();
    assert.equal(savedProfile.goal, 'everyday');
    assert.equal(savedProfile.onboarding_completed, 1);
    assert.equal(savedProfile.onboarding_completed_at !== null, true);
    assert.equal(savedSession.is_active, 1);
    assert.equal(savedSession.session_id, 1);
  } finally {
    database.close();
  }
});

test('real SQLite rolls back the completed learner profile when session activation fails', async () => {
  const database = createRealSqliteDatabase();
  try {
    const actualSessionRepository = compileActualSessionRepository(database);
    const repository = loadRepository(
      async () => database,
      actualSessionRepository,
    )(async () => database);

    database.sqlite.exec(`
      CREATE TRIGGER reject_local_session_activation
      BEFORE INSERT ON local_learner_session
      BEGIN
        SELECT RAISE(ABORT, 'synthetic session activation failure');
      END;
    `);

    await assert.rejects(
      repository.completeOnboarding(completeDraft),
      /synthetic session activation failure/,
    );
    assert.equal(database.readProfile(), null);
    assert.equal(database.readSession(), null);
  } finally {
    database.close();
  }
});


test('real SQLite signs out and resumes without deleting the learner profile', async () => {
  const database = createRealSqliteDatabase();
  try {
    const actualSessionRepository = compileActualSessionRepository(database);
    const profileRepository = loadRepository(
      async () => database,
      actualSessionRepository,
    )(async () => database);
    const sessionRepository = actualSessionRepository.createLocalLearnerSessionRepository(
      async () => database,
    );

    await profileRepository.completeOnboarding(completeDraft);
    assert.equal(await sessionRepository.isSessionActive(), true);

    await sessionRepository.endSession();
    assert.equal(await sessionRepository.isSessionActive(), false);
    assert.equal(database.readProfile().onboarding_completed, 1);
    assert.equal(database.readSession().is_active, 0);

    assert.equal(await sessionRepository.resumeSession(), true);
    assert.equal(await sessionRepository.isSessionActive(), true);
    assert.equal(database.readProfile().goal, 'everyday');
    assert.equal(database.readSession().is_active, 1);
  } finally {
    database.close();
  }
});

test('real SQLite refuses to sign out or resume over a corrupt session marker', async () => {
  const database = createRealSqliteDatabase();
  try {
    database.sqlite.exec(`
      PRAGMA ignore_check_constraints = ON;
      INSERT INTO local_learner_session (session_id, is_active, updated_at)
      VALUES (1, 2, '2026-12-09T00:00:00.000Z');
      PRAGMA ignore_check_constraints = OFF;
    `);
    const actualSessionRepository = compileActualSessionRepository(database);
    const sessionRepository = actualSessionRepository.createLocalLearnerSessionRepository(
      async () => database,
    );

    await assert.rejects(
      sessionRepository.endSession(),
      (error) => error.code === 'DATABASE_CORRUPT' &&
        error.safeMessageKey === 'storage.localSessionCorrupt',
    );
    assert.equal(database.readSession().is_active, 2);

    await assert.rejects(
      sessionRepository.resumeSession(),
      (error) => error.code === 'DATABASE_CORRUPT' &&
        error.safeMessageKey === 'storage.localSessionCorrupt',
    );
    assert.equal(database.readSession().is_active, 2);
  } finally {
    database.close();
  }
});
