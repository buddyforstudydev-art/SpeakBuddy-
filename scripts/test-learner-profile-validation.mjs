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

const onboarding = compileModule('src/data/onboarding.ts');
const applicationError = {
  createApplicationError: (descriptor) => ({ ...descriptor }),
};
const validator = compileModule('src/data/learnerProfileValidator.ts', {
  '../domain/applicationError': applicationError,
  './localLearnerSessionRepository': { activateLocalLearnerSessionInTransaction: async () => {} },
  './onboarding': onboarding,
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
    './learnerProfileValidator': validator,
    '../domain/applicationError': applicationError,
  './localLearnerSessionRepository': { activateLocalLearnerSessionInTransaction: async () => {} },
  });
  return repositoryModule.createLearnerProfileRepository(async () => database);
}


test('runtime onboarding draft validator accepts safe partial drafts and complete allowlisted values', () => {
  assert.equal(validator.isValidOnboardingDraft(onboarding.emptyOnboardingDraft), true);
  assert.equal(validator.isCompleteOnboardingDraft(onboarding.emptyOnboardingDraft), false);

  const partial = {
    ...onboarding.emptyOnboardingDraft,
    goal: 'interviews',
    goalDetail: 'Prepare for technical interviews',
  };
  assert.equal(validator.isValidOnboardingDraft(partial), true);
  assert.equal(validator.isCompleteOnboardingDraft(partial), false);

  const complete = {
    ...partial,
    deadline: 'three_months',
    dailyMinutes: 15,
    nativeLanguage: { code: 'hi', name: 'Hindi' },
    speakingComfort: 'simple_sentences',
  };
  assert.equal(validator.isValidOnboardingDraft(complete), true);
  assert.equal(validator.isCompleteOnboardingDraft(complete), true);

  const customLanguage = { ...complete, nativeLanguage: { code: 'other', name: 'Konkani' } };
  assert.equal(validator.isCompleteOnboardingDraft(customLanguage), true);
});

test('runtime onboarding validator rejects unknown keys, invalid enums and malformed nested language values', () => {
  const valid = {
    goal: 'everyday',
    goalDetail: '',
    deadline: 'three_months',
    dailyMinutes: 15,
    nativeLanguage: { code: 'hi', name: 'Hindi · हिन्दी' },
    speakingComfort: 'simple_sentences',
  };
  const invalidDrafts = [
    { ...valid, extra: true },
    { ...valid, goal: 'unknown' },
    { ...valid, deadline: 'tomorrow' },
    { ...valid, dailyMinutes: 12 },
    { ...valid, speakingComfort: 'fluent' },
    { ...valid, goalDetail: 'x'.repeat(501) },
    { ...valid, nativeLanguage: { code: 'xx', name: 'Unknown' } },
    { ...valid, nativeLanguage: { code: 'hi', name: 'Unrelated language' } },
    { ...valid, nativeLanguage: { code: 'hi', name: 'Hindi', extra: 'field' } },
    { ...valid, nativeLanguage: ['hi', 'Hindi'] },
    { ...valid, nativeLanguage: { code: 'other', name: ' ' } },
  ];

  for (const invalid of invalidDrafts) {
    assert.equal(validator.isValidOnboardingDraft(invalid), false);
    assert.equal(validator.isCompleteOnboardingDraft(invalid), false);
  }
});

test('saveOnboardingDraft rejects invalid values before opening SQLite and accepts valid partial drafts', async () => {
  let connectionRequests = 0;
  const writes = [];
  const database = {
    async runAsync(sql, ...params) { writes.push({ sql, params }); },
  };
  const repositoryModule = compileModule('src/data/learnerProfileRepository.ts', {
    './database': { getDatabase: async () => database },
    './learnerProfileValidator': validator,
    '../domain/applicationError': applicationError,
  './localLearnerSessionRepository': { activateLocalLearnerSessionInTransaction: async () => {} },
  });
  const repository = repositoryModule.createLearnerProfileRepository(async () => {
    connectionRequests += 1;
    return database;
  });

  await assert.rejects(
    repository.saveOnboardingDraft({ ...onboarding.emptyOnboardingDraft, goal: 'invalid' }),
    (error) => error.code === 'VALIDATION_FAILED' &&
      error.safeMessageKey === 'validation.onboardingDraftInvalid' &&
      error.context.feature === 'onboarding',
  );
  assert.equal(connectionRequests, 0);
  assert.equal(writes.length, 0);

  await repository.saveOnboardingDraft({
    ...onboarding.emptyOnboardingDraft,
    goal: 'education',
  });
  assert.equal(connectionRequests, 1);
  assert.equal(writes.length, 1);
  assert.match(writes[0].sql, /INSERT INTO learner_profile/);
});

test('complete onboarding and preference editing reject malformed data before opening SQLite', async () => {
  let connectionRequests = 0;
  const database = {};
  const repositoryModule = compileModule('src/data/learnerProfileRepository.ts', {
    './database': { getDatabase: async () => database },
    './learnerProfileValidator': validator,
    '../domain/applicationError': applicationError,
  './localLearnerSessionRepository': { activateLocalLearnerSessionInTransaction: async () => {} },
  });
  const repository = repositoryModule.createLearnerProfileRepository(async () => {
    connectionRequests += 1;
    return database;
  });
  const invalidComplete = {
    goal: 'invalid',
    goalDetail: '',
    deadline: 'three_months',
    dailyMinutes: 15,
    nativeLanguage: { code: 'hi', name: 'Hindi' },
    speakingComfort: 'simple_sentences',
  };

  await assert.rejects(repository.completeOnboarding(invalidComplete), (error) =>
    error.code === 'VALIDATION_FAILED' &&
    error.safeMessageKey === 'validation.onboardingDraftIncomplete');
  await assert.rejects(repository.updateLearnerPreferences(invalidComplete), (error) =>
    error.code === 'VALIDATION_FAILED' &&
    error.safeMessageKey === 'validation.learnerPreferencesInvalid');
  assert.equal(connectionRequests, 0);
});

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

test('rejects inconsistent or unsupported language pairs and incomplete completed profiles', () => {
  const missingName = validRow();
  missingName.native_language_name = null;
  assert.equal(validator.isPersistedLearnerProfileRow(missingName), false);

  const unsupportedCode = validRow();
  unsupportedCode.native_language_code = 'xx';
  unsupportedCode.native_language_name = 'Unknown';
  assert.equal(validator.isPersistedLearnerProfileRow(unsupportedCode), false);

  const mismatchedName = validRow();
  mismatchedName.native_language_name = 'Marathi';
  assert.equal(validator.isPersistedLearnerProfileRow(mismatchedName), false);

  const legacyEnglishLabel = validRow();
  legacyEnglishLabel.native_language_name = 'Hindi';
  assert.equal(validator.isPersistedLearnerProfileRow(legacyEnglishLabel), true);

  const customLanguage = validRow();
  customLanguage.native_language_code = 'other';
  customLanguage.native_language_name = 'Konkani';
  assert.equal(validator.isPersistedLearnerProfileRow(customLanguage), true);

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
