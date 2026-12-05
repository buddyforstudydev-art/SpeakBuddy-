import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const validRow = () => ({
  goal: 'everyday',
  goal_detail: null,
  deadline: 'three_months',
  daily_minutes: 15,
  native_language_code: 'hi',
  native_language_name: 'Hindi · हिन्दी',
  speaking_comfort: 'simple_sentences',
  onboarding_completed: 1,
  diagnostic_status: 'deferred',
});

function compileModule(path, dependencies = {}) {
  const source = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  runInNewContext(compiled.outputText, {
    exports: module.exports,
    module,
    require: (specifier) => {
      if (Object.hasOwn(dependencies, specifier)) return dependencies[specifier];
      throw new Error('Unexpected import: ' + specifier);
    },
  });
  return module.exports;
}

const applicationError = {
  createApplicationError: (descriptor) => ({ ...descriptor }),
};
const validator = compileModule('src/data/learnerProfileValidator.ts', {
  '../domain/applicationError': applicationError,
  './onboarding': {},
});

function createDatabase(row) {
  const calls = [];
  return {
    calls,
    async getFirstAsync(sql) {
      calls.push({ kind: 'read', sql });
      return row;
    },
    async runAsync(sql) {
      calls.push({ kind: 'write', sql });
    },
    async withTransactionAsync(operation) {
      calls.push({ kind: 'transaction' });
      return operation();
    },
  };
}

function createRepository(database) {
  const repositoryModule = compileModule('src/data/learnerProfileRepository.ts', {
    './database': { getDatabase: async () => database },
    './onboarding': { isOnboardingDraftComplete: (draft) => Boolean(
      draft.goal && draft.deadline && draft.dailyMinutes &&
      draft.nativeLanguage?.code && draft.nativeLanguage.name.trim() &&
      draft.speakingComfort,
    ) },
    './learnerProfileValidator': validator,
  });
  return repositoryModule.createLearnerProfileRepository(async () => database);
}

test('valid persisted profile maps nullable goal detail and saved values', () => {
  const parsed = validator.parsePersistedLearnerProfileRow(validRow());
  assert.equal(parsed.draft.goal, 'everyday');
  assert.equal(parsed.draft.goalDetail, '');
  assert.equal(parsed.draft.nativeLanguage.code, 'hi');
  assert.equal(parsed.onboardingCompleted, true);
  assert.equal(parsed.diagnosticStatus, 'deferred');
});

test('valid incomplete onboarding draft preserves nullable profile values', () => {
  const row = validRow();
  row.goal = null;
  row.deadline = null;
  row.daily_minutes = null;
  row.native_language_code = null;
  row.native_language_name = null;
  row.speaking_comfort = null;
  row.onboarding_completed = 0;
  const parsed = validator.parsePersistedLearnerProfileRow(row);
  assert.equal(parsed.onboardingCompleted, false);
  assert.equal(parsed.draft.nativeLanguage, null);
  assert.equal(parsed.draft.goal, null);
});

test('rejects unknown fields and invalid persisted enum/value types', () => {
  for (const mutate of [
    (row) => { row.unexpected = 'extra'; },
    (row) => { row.goal = 'unknown-goal'; },
    (row) => { row.deadline = 'tomorrow'; },
    (row) => { row.daily_minutes = 7; },
    (row) => { row.speaking_comfort = 'fluent'; },
    (row) => { row.onboarding_completed = true; },
    (row) => { row.diagnostic_status = 'complete'; },
    (row) => { row.goal_detail = { text: 'private' }; },
  ]) {
    const row = validRow();
    mutate(row);
    assert.equal(validator.isPersistedLearnerProfileRow(row), false);
  }
});

test('rejects inconsistent language pairs and incomplete completed profiles', () => {
  const missingName = validRow();
  missingName.native_language_name = null;
  assert.equal(validator.isPersistedLearnerProfileRow(missingName), false);

  const incomplete = validRow();
  incomplete.goal = null;
  assert.equal(validator.isPersistedLearnerProfileRow(incomplete), false);
});

test('repository returns a safe corruption error and never mutates invalid rows', async () => {
  const invalid = validRow();
  invalid.goal = 'invalid';
  const database = createDatabase(invalid);
  const repository = createRepository(database);

  await assert.rejects(repository.loadLearnerProfile(), (error) => {
    assert.equal(error.code, 'DATABASE_CORRUPT');
    assert.equal(error.category, 'database');
    assert.equal(error.retryable, false);
    assert.equal(error.safeMessageKey, 'storage.learnerProfileCorrupt');
    assert.equal(error.context.feature, 'profile');
    assert.equal(Object.hasOwn(error.context, 'profileText'), false);
    return true;
  });
  assert.equal(database.calls.filter((call) => call.kind === 'write' || call.kind === 'transaction').length, 0);
});

test('repository maps valid persisted profile without writes', async () => {
  const database = createDatabase(validRow());
  const repository = createRepository(database);
  const profile = await repository.loadLearnerProfile();
  assert.equal(profile.draft.goal, 'everyday');
  assert.equal(profile.draft.dailyMinutes, 15);
  assert.equal(profile.onboardingCompleted, true);
  assert.equal(database.calls.filter((call) => call.kind === 'write' || call.kind === 'transaction').length, 0);
});
