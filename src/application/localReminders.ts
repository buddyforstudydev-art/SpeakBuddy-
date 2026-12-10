import { createApplicationError } from '@/domain/applicationError';
import { isValidReminderTime, type LocalReminderSettings, type LocalReminderTime } from '@/domain/localReminder';
import { getLocalReminderSettings, saveLocalReminderSettings } from '@/data/localReminderRepository';
import { localNotificationScheduler } from '@/data/localNotificationScheduler';

type Permission = { state: 'granted' | 'denied' | 'unsupported'; canAskAgain: boolean };
type Repository = { getSettings(): Promise<LocalReminderSettings>; saveSettings(value: LocalReminderSettings): Promise<void> };
type Scheduler = {
  isSupported(): boolean;
  getPermission(): Promise<Permission>;
  requestPermission(): Promise<Permission>;
  schedule(hour: number, minute: number): Promise<string>;
  isScheduled(id: string): Promise<boolean>;
  cancel(id: string): Promise<void>;
};

export type LocalReminderSnapshot = Readonly<{
  settings: LocalReminderSettings;
  supported: boolean;
  permission: Permission['state'];
  canAskAgain: boolean;
  scheduled: boolean;
  active: boolean;
}>;

export function createLocalReminderService(repository: Repository, scheduler: Scheduler) {
  // Serialize OS scheduling and SQLite writes so overlapping user actions cannot
  // persist stale notification IDs or cancel a newer reminder.
  let mutationQueue: Promise<void> = Promise.resolve();
  function serializeMutation<T>(operation: () => Promise<T>): Promise<T> {
    const result = mutationQueue.then(operation, operation);
    mutationQueue = result.then(() => undefined, () => undefined);
    return result;
  }
  async function getSnapshot(): Promise<LocalReminderSnapshot> {
    // Observe a committed reminder state, never the gap between OS and SQLite mutations.
    await mutationQueue;
    const settings = await repository.getSettings();
    if (!scheduler.isSupported()) {
      return { settings, supported: false, permission: 'unsupported', canAskAgain: false, scheduled: false, active: false };
    }
    const permission = await scheduler.getPermission();
    const scheduled = Boolean(settings.enabled && settings.notificationId && await scheduler.isScheduled(settings.notificationId));
    return {
      settings, supported: true, permission: permission.state, canAskAgain: permission.canAskAgain,
      scheduled, active: settings.enabled && scheduled && permission.state === 'granted',
    };
  }

  async function enableUnsafe() {
    if (!scheduler.isSupported()) return { status: 'unsupported' as const };
    const permission = await scheduler.requestPermission();
    if (permission.state !== 'granted') {
      return { status: permission.state === 'unsupported' ? 'unsupported' as const : 'permission-denied' as const, canAskAgain: permission.canAskAgain };
    }
    const current = await repository.getSettings();
    if (current.enabled && current.notificationId && await scheduler.isScheduled(current.notificationId)) {
      return { status: 'enabled' as const };
    }
    const notificationId = await scheduler.schedule(current.hour, current.minute);
    try {
      await repository.saveSettings({ enabled: true, hour: current.hour, minute: current.minute, notificationId });
    } catch (error) {
      try { await scheduler.cancel(notificationId); } catch { /* Preserve the original persistence error. */ }
      throw error;
    }
    let cleanupWarning = false;
    if (current.notificationId && current.notificationId !== notificationId) {
      try { await scheduler.cancel(current.notificationId); } catch { cleanupWarning = true; }
    }
    return { status: 'enabled' as const, cleanupWarning };
  }

  async function disableUnsafe() {
    const current = await repository.getSettings();
    try {
      if (current.notificationId) await scheduler.cancel(current.notificationId);
      await repository.saveSettings({
        enabled: false,
        hour: current.hour,
        minute: current.minute,
        notificationId: null,
      });
    } catch (originalError) {
      // Cancellation and SQLite persistence cannot share a transaction. If
      // the OS schedule was removed but the local save failed, restore a new
      // schedule ID and persist it so the enabled row remains truthful.
      if (current.enabled) {
        try {
          const stillScheduled = current.notificationId
            ? await scheduler.isScheduled(current.notificationId)
            : false;
          if (!stillScheduled) {
            const replacementId = await scheduler.schedule(current.hour, current.minute);
            try {
              await repository.saveSettings({
                enabled: true,
                hour: current.hour,
                minute: current.minute,
                notificationId: replacementId,
              });
            } catch (restoreError) {
              try { await scheduler.cancel(replacementId); } catch {
                // Keep the persistence/recovery failure as the surfaced error.
              }
              throw restoreError;
            }
          }
        } catch {
          throw createApplicationError({
            code: 'DATABASE_WRITE_FAILED',
            category: 'database',
            recoverability: 'retry',
            retryable: true,
            correlationId: 'local-reminder-disable-reconciliation',
            safeMessageKey: 'storage.localReminderReconciliationFailed',
            context: { feature: 'settings', route: '/reminders' },
          });
        }
      }
      throw originalError;
    }
    return { status: 'disabled' as const };
  }

  async function updateTimeUnsafe(time: LocalReminderTime) {
    if (!isValidReminderTime(time)) throw new RangeError('Invalid local reminder time.');
    const current = await repository.getSettings();
    if (!current.enabled) {
      await repository.saveSettings({ enabled: false, hour: time.hour, minute: time.minute, notificationId: null });
      return { status: 'updated' as const };
    }
    if (!scheduler.isSupported()) return { status: 'unsupported' as const };
    const permission = await scheduler.getPermission();
    if (permission.state !== 'granted') {
      return { status: permission.state === 'unsupported' ? 'unsupported' as const : 'permission-denied' as const, canAskAgain: permission.canAskAgain };
    }
    const notificationId = await scheduler.schedule(time.hour, time.minute);
    try {
      await repository.saveSettings({ enabled: true, hour: time.hour, minute: time.minute, notificationId });
    } catch (error) {
      try { await scheduler.cancel(notificationId); } catch { /* Preserve the original persistence error. */ }
      throw error;
    }
    let cleanupWarning = false;
    if (current.notificationId && current.notificationId !== notificationId) {
      try { await scheduler.cancel(current.notificationId); } catch { cleanupWarning = true; }
    }
    return { status: 'updated' as const, cleanupWarning };
  }

  return {
    getSnapshot,
    enable: () => serializeMutation(enableUnsafe),
    disable: () => serializeMutation(disableUnsafe),
    updateTime: (time: LocalReminderTime) => serializeMutation(() => updateTimeUnsafe(time)),
  };
}

const service = createLocalReminderService(
  { getSettings: getLocalReminderSettings, saveSettings: saveLocalReminderSettings },
  localNotificationScheduler,
);
export const getLocalReminderSnapshot = service.getSnapshot;
export const enableDailyReminder = service.enable;
export const disableDailyReminder = service.disable;
export const updateDailyReminderTime = service.updateTime;

export async function openLocalReminderSettings(): Promise<{ status: 'opened' | 'unsupported' }> {
  if (!localNotificationScheduler.isSupported()) return { status: 'unsupported' };
  await localNotificationScheduler.openAppSettings();
  return { status: 'opened' };
}
