import { createApplicationError } from '../domain/applicationError';
import { getDatabase } from './database';

export type AppearancePreference = 'system' | 'light' | 'dark';

export function isAppearancePreference(value: unknown): value is AppearancePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function invalidAppearancePreference() {
  return createApplicationError({
    code: 'VALIDATION_FAILED',
    category: 'validation',
    recoverability: 'user_action',
    retryable: false,
    correlationId: 'appearance-preference-input',
    safeMessageKey: 'validation.appearancePreferenceInvalid',
    context: { feature: 'settings' },
  });
}

/**
 * Parses the exact persisted projection. Unknown columns or values indicate
 * corrupted local state; the repository never repairs or overwrites that row.
 */
export function parsePersistedAppearancePreferenceRow(value: unknown): AppearancePreference {
  if (
    !isRecord(value) ||
    Object.keys(value).length !== 1 ||
    !Object.hasOwn(value, 'color_scheme') ||
    !isAppearancePreference(value.color_scheme)
  ) {
    throw createApplicationError({
      code: 'DATABASE_CORRUPT',
      category: 'database',
      recoverability: 'terminal_for_feature',
      retryable: false,
      correlationId: 'appearance-preference-row',
      safeMessageKey: 'storage.appearancePreferenceCorrupt',
      context: { feature: 'settings' },
    });
  }

  return value.color_scheme;
}

/**
 * Appearance is an app preference, not learner progress. It is stored separately
 * from the learner profile and is preserved when learner data is deleted.
 */
export async function getAppearancePreference(): Promise<AppearancePreference> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<unknown>(
    'SELECT color_scheme FROM local_appearance_settings WHERE setting_id = 1',
  );

  return row === null ? 'system' : parsePersistedAppearancePreferenceRow(row);
}

export async function saveAppearancePreference(
  preference: AppearancePreference,
): Promise<void> {
  if (!isAppearancePreference(preference)) throw invalidAppearancePreference();

  const database = await getDatabase();
  await database.withTransactionAsync(async () => {
    await database.runAsync(
      'INSERT INTO local_appearance_settings (setting_id, color_scheme, updated_at) VALUES (1, ?, ?) ON CONFLICT(setting_id) DO UPDATE SET color_scheme = excluded.color_scheme, updated_at = excluded.updated_at',
      preference,
      new Date().toISOString(),
    );
  });
}
