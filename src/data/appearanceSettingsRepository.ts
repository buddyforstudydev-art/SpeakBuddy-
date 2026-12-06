import { getDatabase } from './database';

export type AppearancePreference = 'system' | 'light' | 'dark';

export function isAppearancePreference(value: unknown): value is AppearancePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}

/**
 * Appearance is an app preference, not learner progress. It is stored separately
 * from the learner profile and is preserved when learner data is deleted.
 */
export async function getAppearancePreference(): Promise<AppearancePreference> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ color_scheme: string }>(
    'SELECT color_scheme FROM local_appearance_settings WHERE setting_id = 1',
  );

  if (!row) return 'system';
  if (!isAppearancePreference(row.color_scheme)) {
    throw new Error('The saved appearance preference is invalid.');
  }
  return row.color_scheme;
}

export async function saveAppearancePreference(
  preference: AppearancePreference,
): Promise<void> {
  if (!isAppearancePreference(preference)) {
    throw new Error('Choose System, Light or Dark appearance.');
  }

  const database = await getDatabase();
  await database.withTransactionAsync(async () => {
    await database.runAsync(
      'INSERT INTO local_appearance_settings (setting_id, color_scheme, updated_at) VALUES (1, ?, ?) ON CONFLICT(setting_id) DO UPDATE SET color_scheme = excluded.color_scheme, updated_at = excluded.updated_at',
      preference,
      new Date().toISOString(),
    );
  });
}
