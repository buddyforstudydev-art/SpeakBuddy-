import type { SQLiteDatabase } from 'expo-sqlite';
import { createApplicationError } from '../domain/applicationError';
import {
  DEFAULT_LOCAL_REMINDER_SETTINGS,
  isValidLocalReminderSettings,
  type LocalReminderSettings,
} from '../domain/localReminder';
import { getDatabase } from './database';

type PersistedLocalReminderRow = Readonly<{ enabled: 0 | 1; hour: number; minute: number; notification_id: string | null }>;
const ROW_KEYS = ['enabled', 'hour', 'minute', 'notification_id'] as const;

export function isPersistedLocalReminderRow(value: unknown): value is PersistedLocalReminderRow {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const row = value as Record<string, unknown>;
  const keys = Object.keys(row);
  if (keys.length !== ROW_KEYS.length || keys.some((key) => !ROW_KEYS.includes(key as typeof ROW_KEYS[number]))) return false;
  if (row.enabled !== 0 && row.enabled !== 1) return false;
  if (!Number.isInteger(row.hour) || (row.hour as number) < 0 || (row.hour as number) > 23) return false;
  if (!Number.isInteger(row.minute) || (row.minute as number) < 0 || (row.minute as number) > 59) return false;
  if (row.enabled === 1) {
    return typeof row.notification_id === 'string' && row.notification_id.trim().length > 0 && row.notification_id.length <= 200;
  }
  return row.notification_id === null;
}

export function parsePersistedLocalReminderRow(value: unknown): LocalReminderSettings {
  if (!isPersistedLocalReminderRow(value)) {
    throw createApplicationError({
      code: 'DATABASE_CORRUPT', category: 'database', recoverability: 'terminal_for_feature',
      retryable: false, correlationId: 'local-reminder-row',
      safeMessageKey: 'storage.localReminderCorrupt',
      context: { feature: 'settings', route: '/reminders' },
    });
  }
  const settings: LocalReminderSettings = {
    enabled: value.enabled === 1, hour: value.hour, minute: value.minute, notificationId: value.notification_id,
  };
  if (!isValidLocalReminderSettings(settings)) {
    throw createApplicationError({
      code: 'DATABASE_CORRUPT', category: 'database', recoverability: 'terminal_for_feature',
      retryable: false, correlationId: 'local-reminder-row',
      safeMessageKey: 'storage.localReminderCorrupt',
      context: { feature: 'settings', route: '/reminders' },
    });
  }
  return settings;
}

export function createLocalReminderRepository(getDatabaseConnection: () => Promise<SQLiteDatabase>) {
  async function getSettings(databaseOverride?: SQLiteDatabase): Promise<LocalReminderSettings> {
    const database = databaseOverride ?? await getDatabaseConnection();
    const row = await database.getFirstAsync<unknown>(
      'SELECT enabled, hour, minute, notification_id FROM local_reminder_settings WHERE reminder_id = 1',
    );
    return row ? parsePersistedLocalReminderRow(row) : { ...DEFAULT_LOCAL_REMINDER_SETTINGS };
  }

  async function saveSettings(settings: LocalReminderSettings): Promise<void> {
    if (!isValidLocalReminderSettings(settings)) throw new RangeError('Invalid local reminder settings.');
    const database = await getDatabaseConnection();
    await database.runAsync(
      'INSERT INTO local_reminder_settings (reminder_id, enabled, hour, minute, notification_id, updated_at) VALUES (1, ?, ?, ?, ?, ?) ON CONFLICT(reminder_id) DO UPDATE SET enabled = excluded.enabled, hour = excluded.hour, minute = excluded.minute, notification_id = excluded.notification_id, updated_at = excluded.updated_at',
      settings.enabled ? 1 : 0, settings.hour, settings.minute, settings.notificationId, new Date().toISOString(),
    );
  }
  return { getSettings, saveSettings };
}

const repository = createLocalReminderRepository(getDatabase);
export const getLocalReminderSettings = repository.getSettings;
export const saveLocalReminderSettings = repository.saveSettings;
