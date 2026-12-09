import assert from 'node:assert/strict';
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

function loadRepository(getDatabaseConnection) {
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
      return {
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
