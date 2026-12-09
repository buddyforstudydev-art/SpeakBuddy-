import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const validDraft = {
  goal: 'work',
  goalDetail: '',
  deadline: 'three_months',
  dailyMinutes: 15,
  nativeLanguage: { code: 'hi', name: 'Hindi' },
  speakingComfort: 'simple_sentences',
};

const initialRow = {
  goal: 'everyday',
  goal_detail: null,
  deadline: 'six_months',
  daily_minutes: 10,
  native_language_code: 'hi',
  native_language_name: 'Hindi',
  speaking_comfort: 'words_only',
  onboarding_completed: 1,
  diagnostic_status: 'deferred',
};

function loadRepository(database) {
  const source = readFileSync(new URL('../src/data/learnerProfileRepository.ts', import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  runInNewContext(compiled.outputText, {
    exports: module.exports,
    module,
    require: (id) => {
      if (id === './database') return { getDatabase: async () => database };
      if (id === './localLearnerSessionRepository') {
        return { activateLocalLearnerSessionInTransaction: async () => {} };
      }
      if (id === './learnerProfileValidator') {
        const allowedLanguages = {
          hi: ['Hindi', 'Hindi · हिन्दी'],
          mr: ['Marathi', 'Marathi · मराठी'],
        };
        const isLanguage = (language) => {
          if (!language || typeof language !== 'object' || Array.isArray(language)) return false;
          const keys = Object.keys(language);
          if (keys.length !== 2 || !keys.includes('code') || !keys.includes('name')) return false;
          if (typeof language.code !== 'string' || typeof language.name !== 'string') return false;
          if (language.name.trim().length < 2 || language.name.length > 100) return false;
          return language.code === 'other' || Boolean(allowedLanguages[language.code]?.includes(language.name));
        };
        const isValidDraft = (draft) => Boolean(
          draft && typeof draft === 'object' && !Array.isArray(draft) &&
          Object.keys(draft).length === 6 &&
          ['everyday', 'education', 'interviews', 'work', 'fluency', 'other'].includes(draft.goal) &&
          typeof draft.goalDetail === 'string' && draft.goalDetail.length <= 500 &&
          ['asap', 'one_month', 'three_months', 'six_months', 'none'].includes(draft.deadline) &&
          [5, 10, 15, 20, 30].includes(draft.dailyMinutes) &&
          isLanguage(draft.nativeLanguage) &&
          ['not_speaking', 'words_only', 'simple_sentences', 'short_conversation', 'hesitant', 'comfortable'].includes(draft.speakingComfort)
        );
        return {
          parsePersistedLearnerProfileRow: () => { throw new Error('Unexpected profile read'); },
          isValidOnboardingDraft: isValidDraft,
          isCompleteOnboardingDraft: (draft) => Boolean(
            isValidDraft(draft) && draft.goal && draft.deadline && draft.dailyMinutes &&
            draft.nativeLanguage && draft.speakingComfort
          ),
        };
      }
      if (id === '../domain/applicationError') return { createApplicationError: (descriptor) => ({ ...descriptor }) };
      if (id === './onboarding') {
        return {
          isOnboardingDraftComplete: (draft) => Boolean(
            draft.goal && draft.deadline && draft.dailyMinutes &&
            draft.nativeLanguage?.code && draft.nativeLanguage.name.trim() &&
            draft.speakingComfort,
          ),
          learningGoals: ['everyday', 'education', 'interviews', 'work', 'fluency', 'other'].map((value) => ({ value })),
          deadlines: ['asap', 'one_month', 'three_months', 'six_months', 'none'].map((value) => ({ value })),
          dailyMinutesOptions: [5, 10, 15, 20, 30],
          comfortOptions: ['not_speaking', 'words_only', 'simple_sentences', 'short_conversation', 'hesitant', 'comfortable'].map((value) => ({ value })),
          nativeLanguages: [
            { code: 'hi', name: 'Hindi · हिन्दी' },
            { code: 'mr', name: 'Marathi · मराठी' },
          ],
        };
      }
      throw new Error('Unexpected import: ' + id);
    },
    Date,
    Boolean,
    String,
    RegExp,
    Error,
  });
  return module.exports.createLearnerProfileRepository;
}

function createDatabase({ onboardingCompleted = 1, failUpdate = false, rowExists = true } = {}) {
  let row = rowExists ? { ...initialRow, onboarding_completed: onboardingCompleted } : null;
  let inTransaction = false;
  const calls = [];
  const database = {
    async getFirstAsync(sql) {
      calls.push({ type: 'read', sql, inTransaction });
      if (sql.includes('SELECT onboarding_completed')) {
        return row ? { onboarding_completed: row.onboarding_completed } : null;
      }
      throw new Error('Unexpected read query: ' + sql);
    },
    async runAsync(sql, ...args) {
      calls.push({ type: 'write', sql, args, inTransaction });
      if (!sql.startsWith('UPDATE learner_profile SET goal =')) throw new Error('Unexpected write: ' + sql);
      if (failUpdate) throw new Error('Simulated preference write failure');
      if (!row || row.onboarding_completed !== 1) return { changes: 0 };
      row = {
        ...row,
        goal: args[0],
        goal_detail: args[1],
        deadline: args[2],
        daily_minutes: args[3],
        native_language_code: args[4],
        native_language_name: args[5],
        speaking_comfort: args[6],
        updated_at: args[7],
      };
      return { changes: 1 };
    },
    async withTransactionAsync(callback) {
      calls.push({ type: 'begin' });
      const before = row ? { ...row } : null;
      inTransaction = true;
      try {
        await callback();
        calls.push({ type: 'commit' });
      } catch (error) {
        row = before;
        calls.push({ type: 'rollback' });
        throw error;
      } finally {
        inTransaction = false;
      }
    },
    getRow: () => row,
    getCalls: () => calls,
  };
  return database;
}

test('updates all learner preferences transactionally and preserves onboarding and diagnostic state', async () => {
  const database = createDatabase();
  const createRepository = loadRepository(database);
  const repository = createRepository(async () => database);
  await repository.updateLearnerPreferences(validDraft);

  const saved = database.getRow();
  assert.equal(saved.goal, 'work');
  assert.equal(saved.deadline, 'three_months');
  assert.equal(saved.daily_minutes, 15);
  assert.equal(saved.native_language_code, 'hi');
  assert.equal(saved.speaking_comfort, 'simple_sentences');
  assert.equal(saved.onboarding_completed, 1);
  assert.equal(saved.diagnostic_status, 'deferred');
  assert.deepEqual(database.getCalls().map((call) => call.type), ['begin', 'read', 'write', 'commit']);
  assert.equal(database.getCalls().filter((call) => call.type === 'read' || call.type === 'write').every((call) => call.inTransaction), true);
});

test('rolls back when the preference update fails', async () => {
  const database = createDatabase({ failUpdate: true });
  const repository = loadRepository(database)(async () => database);
  await assert.rejects(repository.updateLearnerPreferences(validDraft), /Simulated preference write failure/);
  assert.equal(database.getRow().goal, 'everyday');
  assert.equal(database.getRow().daily_minutes, 10);
  assert.deepEqual(database.getCalls().map((call) => call.type), ['begin', 'read', 'write', 'rollback']);
});

test('refuses to edit when no completed learner profile exists', async () => {
  for (const options of [{ rowExists: false }, { onboardingCompleted: 0 }]) {
    let connectionCount = 0;
    const database = createDatabase(options);
    const repository = loadRepository(database)(async () => { connectionCount += 1; return database; });
    await assert.rejects(repository.updateLearnerPreferences(validDraft), /completed learner profile is required/);
    assert.equal(connectionCount, 1);
    assert.deepEqual(database.getCalls().map((call) => call.type), ['begin', 'read', 'rollback']);
  }
});

test('accepts allowlisted language codes with localized or legacy English labels', async () => {
  for (const nativeLanguage of [
    { code: 'hi', name: 'Hindi' },
    { code: 'hi', name: 'Hindi · हिन्दी' },
    { code: 'mr', name: 'Marathi' },
    { code: 'mr', name: 'Marathi · मराठी' },
    { code: 'other', name: 'Konkani' },
  ]) {
    const database = createDatabase();
    const repository = loadRepository(database)(async () => database);
    await repository.updateLearnerPreferences({ ...validDraft, nativeLanguage });
    assert.equal(database.getRow().native_language_code, nativeLanguage.code);
  }
});

test('rejects invalid values before opening the database', async () => {
  let connectionCount = 0;
  const database = createDatabase();
  const repository = loadRepository(database)(async () => { connectionCount += 1; return database; });
  const invalidDrafts = [
    { ...validDraft, goal: 'unknown' },
    { ...validDraft, deadline: 'unknown' },
    { ...validDraft, dailyMinutes: 12 },
    { ...validDraft, speakingComfort: 'unknown' },
    { ...validDraft, nativeLanguage: { code: 'other', name: ' ' } },
    { ...validDraft, nativeLanguage: { code: 'xx', name: 'Unknown' } },
    { ...validDraft, nativeLanguage: { code: 'hi', name: 'Unrelated language label' } },
    { ...validDraft, goalDetail: 'x'.repeat(501) },
  ];
  for (const invalid of invalidDrafts) {
    await assert.rejects(repository.updateLearnerPreferences(invalid), (error) =>
      error.code === 'VALIDATION_FAILED' &&
      error.safeMessageKey === 'validation.learnerPreferencesInvalid' &&
      error.context.feature === 'profile');
  }
  assert.equal(connectionCount, 0);
});

test('profile edit route uses the local update facade and states that plans/diagnostics are not recalculated', () => {
  const screen = readFileSync(new URL('../app/profile/edit.tsx', import.meta.url), 'utf8');
  const repository = readFileSync(new URL('../src/data/learnerProfileRepository.ts', import.meta.url), 'utf8');
  assert.match(repository, /withTransactionAsync/);
  assert.match(screen, /updateLearnerPreferences/);
  assert.match(screen, /Save preferences/);
  assert.match(screen, /Cancel editing preferences/);
  assert.match(screen, /do not change a diagnostic result/);
  assert.match(screen, /new learning plan/);
});
