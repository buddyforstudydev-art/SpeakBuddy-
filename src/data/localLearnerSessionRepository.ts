import type { SQLiteDatabase } from 'expo-sqlite';

import { createApplicationError } from '../domain/applicationError';
import { getDatabase } from './database';

type SessionState = 'active' | 'signed_out';

function sessionCorruptError() {
  return createApplicationError({
    code: 'DATABASE_CORRUPT',
    category: 'database',
    recoverability: 'terminal_for_feature',
    retryable: false,
    correlationId: 'local-learner-session-row',
    safeMessageKey: 'storage.localSessionCorrupt',
    context: { feature: 'session' },
  });
}

function parseSessionRow(value: unknown): SessionState {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value) ||
    Object.keys(value).length !== 1 ||
    !Object.hasOwn(value, 'is_active')
  ) {
    throw sessionCorruptError();
  }

  const active = (value as Record<string, unknown>).is_active;
  if (active !== 0 && active !== 1) throw sessionCorruptError();
  return active === 1 ? 'active' : 'signed_out';
}

/**
 * Activates the device-local session within a caller-owned SQLite transaction.
 *
 * The helper deliberately does not open or commit a transaction. This lets
 * onboarding commit the completed profile and its active-session marker as one
 * atomic unit. An existing marker is validated before it can be replaced.
 */
export async function activateLocalLearnerSessionInTransaction(
  database: SQLiteDatabase,
  now: string,
): Promise<void> {
  const row = await database.getFirstAsync<unknown>(
    'SELECT is_active FROM local_learner_session WHERE session_id = 1;',
  );
  if (row !== null) parseSessionRow(row);

  await database.runAsync(
    'INSERT INTO local_learner_session (session_id, is_active, updated_at) VALUES (1, 1, ?) ' +
    'ON CONFLICT(session_id) DO UPDATE SET is_active = 1, updated_at = excluded.updated_at;',
    now,
  );
}

/**
 * The local session is a convenience state for this installation, not an
 * authenticated identity or a security boundary. Missing rows intentionally
 * mean active so existing installations upgrade without forcing a sign-out.
 */
export function createLocalLearnerSessionRepository(
  getDatabaseConnection: () => Promise<SQLiteDatabase>,
) {
  async function readSessionState(database: SQLiteDatabase): Promise<SessionState> {
    const row = await database.getFirstAsync<unknown>(
      'SELECT is_active FROM local_learner_session WHERE session_id = 1;',
    );
    return row === null ? 'active' : parseSessionRow(row);
  }

  // Serialize session writes so a late sign-out cannot be overwritten by an
  // earlier Resume operation (or vice versa) that was still waiting on SQLite.
  let mutationQueue: Promise<void> = Promise.resolve();
  function serializeMutation<T>(operation: () => Promise<T>): Promise<T> {
    const result = mutationQueue.then(operation, operation);
    mutationQueue = result.then(() => undefined, () => undefined);
    return result;
  }

  async function isSessionActive(): Promise<boolean> {
    await mutationQueue;
    const database = await getDatabaseConnection();
    return (await readSessionState(database)) === 'active';
  }

  async function endSession(): Promise<void> {
    return serializeMutation(async () => {
      const database = await getDatabaseConnection();
      const now = new Date().toISOString();
      await database.withTransactionAsync(async () => {
        // Do not silently repair an invalid persisted marker during sign-out.
        await readSessionState(database);
        await database.runAsync(
          'INSERT INTO local_learner_session (session_id, is_active, updated_at) VALUES (1, 0, ?) ' +
          'ON CONFLICT(session_id) DO UPDATE SET is_active = 0, updated_at = excluded.updated_at;',
          now,
        );
      });
    });
  }

  async function resumeSession(): Promise<boolean> {
    return serializeMutation(async () => {
      const database = await getDatabaseConnection();
      let resumed = false;
      const now = new Date().toISOString();

      await database.withTransactionAsync(async () => {
        // Validate an existing marker before replacing it. A damaged row must not
        // be silently repaired by a Resume tap.
        await readSessionState(database);
        const profile = await database.getFirstAsync<{ learner_id: number }>(
          'SELECT learner_id FROM learner_profile WHERE learner_id = 1;',
        );
        if (!profile) return;

        await activateLocalLearnerSessionInTransaction(database, now);
        resumed = true;
      });

      return resumed;
    });
  }

  return { isSessionActive, endSession, resumeSession };
}

const repository = createLocalLearnerSessionRepository(getDatabase);

export const isLocalLearnerSessionActive = repository.isSessionActive;
export const endLocalLearnerSession = repository.endSession;
export const resumeLocalLearnerSession = repository.resumeSession;
