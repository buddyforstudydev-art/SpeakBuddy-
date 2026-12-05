export type LocalReminderTime = Readonly<{ hour: number; minute: number }>;
export type LocalReminderSettings = Readonly<LocalReminderTime & { enabled: boolean; notificationId: string | null }>;

export const DEFAULT_LOCAL_REMINDER_SETTINGS: LocalReminderSettings = {
  enabled: false,
  hour: 19,
  minute: 0,
  notificationId: null,
};

export function isValidReminderTime(value: unknown): value is LocalReminderTime {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const candidate = value as Record<string, unknown>;
  return Number.isInteger(candidate.hour) && (candidate.hour as number) >= 0 &&
    (candidate.hour as number) <= 23 && Number.isInteger(candidate.minute) &&
    (candidate.minute as number) >= 0 && (candidate.minute as number) <= 59;
}

export function isValidLocalReminderSettings(value: unknown): value is LocalReminderSettings {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const candidate = value as Record<string, unknown>;
  if (!isValidReminderTime({ hour: candidate.hour as number, minute: candidate.minute as number }) || typeof candidate.enabled !== 'boolean') return false;
  if (candidate.enabled) {
    return typeof candidate.notificationId === 'string' &&
      candidate.notificationId.trim().length > 0 && candidate.notificationId.length <= 200;
  }
  return candidate.notificationId === null;
}

export function formatReminderTime(value: LocalReminderTime): string {
  if (!isValidReminderTime(value)) throw new RangeError('Invalid local reminder time.');
  const hour = value.hour % 12 || 12;
  return `${hour}:${String(value.minute).padStart(2, '0')} ${value.hour < 12 ? 'AM' : 'PM'}`;
}
