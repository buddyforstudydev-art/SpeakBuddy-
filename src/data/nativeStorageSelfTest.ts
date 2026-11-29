import { Platform } from 'react-native';

import { canEnterLearnerTabs, resolveInitialDestination } from '@/navigation/guards';
import { openIsolatedDatabaseForTesting } from './database';
import { createLearnerProfileRepository } from './learnerProfileRepository';
import type { OnboardingDraft } from './onboarding';

const DATABASE_NAME = 'speakbuddy-native-qa.db';
const runtimeSessionId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export type NativeStorageCheck = {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
};

export type NativeStorageSelfTestResult = {
  supported: boolean;
  platform: string;
  restartPersisted: boolean;
  restartDetail: string;
  checks: NativeStorageCheck[];
  completedAt: string;
};

const partialDraft: OnboardingDraft = {
  goal: 'education',
  goalDetail: 'Synthetic QA profile',
  deadline: 'three_months',
  dailyMinutes: 10,
  nativeLanguage: null,
  speakingComfort: null,
};

const completeDraft: OnboardingDraft = {
  ...partialDraft,
  nativeLanguage: { code: 'hi', name: 'Hindi · हिन्दी' },
  speakingComfort: 'words_only',
};

function sameDraft(left: OnboardingDraft, right: OnboardingDraft): boolean {
  return left.goal === right.goal &&
    left.goalDetail === right.goalDetail &&
    left.deadline === right.deadline &&
    left.dailyMinutes === right.dailyMinutes &&
    left.nativeLanguage?.code === right.nativeLanguage?.code &&
    left.nativeLanguage?.name === right.nativeLanguage?.name &&
    left.speakingComfort === right.speakingComfort;
}

export async function runNativeStorageSelfTest(): Promise<NativeStorageSelfTestResult> {
  if (!__DEV__) {
    throw new Error('Native storage self-test is available only in development builds.');
  }

  if (Platform.OS !== 'android') {
    return {
      supported: false,
      platform: Platform.OS,
      restartPersisted: false,
      restartDetail: 'Run this check in an Android development build; the production learner database was not opened.',
      checks: [],
      completedAt: new Date().toISOString(),
    };
  }

  const database = await openIsolatedDatabaseForTesting(DATABASE_NAME);
  const repository = createLearnerProfileRepository(async () => database);

  await database.execAsync(
    'CREATE TABLE IF NOT EXISTS native_qa_checkpoint (checkpoint_id INTEGER PRIMARY KEY NOT NULL CHECK (checkpoint_id = 1), runtime_session_id TEXT NOT NULL, updated_at TEXT NOT NULL);',
  );

  const previousCheckpoint = await database.getFirstAsync<{
    runtime_session_id: string;
  }>(
    'SELECT runtime_session_id FROM native_qa_checkpoint WHERE checkpoint_id = 1',
  );

  const previousProfile = await repository.loadLearnerProfile();
  const restartPersisted = Boolean(
    previousCheckpoint &&
    previousCheckpoint.runtime_session_id !== runtimeSessionId &&
    previousProfile?.onboardingCompleted &&
    previousProfile.diagnosticStatus === 'deferred',
  );

  const checks: NativeStorageCheck[] = [];
  const addCheck = (id: string, label: string, passed: boolean, detail: string) => {
    checks.push({ id, label, passed, detail });
  };

  try {
    await database.runAsync('DELETE FROM learner_profile WHERE learner_id = 1');

    await repository.saveOnboardingDraft(partialDraft);
    const restoredDraft = await repository.loadLearnerProfile();
    addCheck(
      'partial-draft',
      'Save and restore incomplete answers',
      Boolean(restoredDraft && sameDraft(restoredDraft.draft, partialDraft) && !restoredDraft.onboardingCompleted),
      'A synthetic partial onboarding draft was written to and read back from the isolated SQLite database.',
    );

    let rejectedIncompleteCompletion = false;
    try {
      await repository.completeOnboarding(partialDraft);
    } catch {
      rejectedIncompleteCompletion = true;
    }
    const afterRejectedCompletion = await repository.loadLearnerProfile();
    addCheck(
      'incomplete-blocked',
      'Reject incomplete onboarding completion',
      rejectedIncompleteCompletion && afterRejectedCompletion?.onboardingCompleted === false,
      'Missing required answers must not mark the learner profile as complete.',
    );

    await repository.completeOnboarding(completeDraft);
    const completedProfile = await repository.loadLearnerProfile();
    addCheck(
      'complete-profile',
      'Persist all five onboarding answers',
      Boolean(completedProfile && sameDraft(completedProfile.draft, completeDraft) && completedProfile.onboardingCompleted),
      'All required answers and the completion flag were read back from SQLite.',
    );

    const completedGuard = resolveInitialDestination(completedProfile);
    addCheck(
      'diagnostic-route',
      'Route completed learner to diagnostic',
      completedGuard === '/diagnostic',
      `Resolved destination: ${completedGuard}`,
    );

    await repository.deferDiagnostic();
    const deferredProfile = await repository.loadLearnerProfile();
    const deferredGuard = deferredProfile ? resolveInitialDestination(deferredProfile) : '/welcome';
    addCheck(
      'deferred-route',
      'Persist diagnostic deferral and open Learn',
      Boolean(deferredProfile?.diagnosticStatus === 'deferred' && deferredGuard === '/(tabs)/learn'),
      `Resolved destination after deferral: ${deferredGuard}`,
    );

    addCheck(
      'tab-access-guard',
      'Keep incomplete profiles out of learner tabs',
      !canEnterLearnerTabs(false) && canEnterLearnerTabs(true),
      'The shared tab guard denies incomplete profiles and permits completed profiles.',
    );
  } finally {
    await database.runAsync(
      'INSERT INTO native_qa_checkpoint (checkpoint_id, runtime_session_id, updated_at) VALUES (1, ?, ?) ON CONFLICT(checkpoint_id) DO UPDATE SET runtime_session_id = excluded.runtime_session_id, updated_at = excluded.updated_at',
      runtimeSessionId,
      new Date().toISOString(),
    );
  }

  return {
    supported: true,
    platform: Platform.OS,
    restartPersisted,
    restartDetail: previousCheckpoint
      ? restartPersisted
        ? 'The previous run’s completed synthetic profile survived into a new JavaScript runtime session.'
        : 'A previous QA checkpoint exists, but an app-process restart has not been confirmed. Force-stop Android and reopen this screen without using Fast Refresh.'
      : 'No previous QA run exists yet. Run once, force-stop the app, then reopen this screen to verify persistence across process restart.',
    checks,
    completedAt: new Date().toISOString(),
  };
}
