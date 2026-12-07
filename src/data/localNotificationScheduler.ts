import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

const CHANNEL_ID = 'speakbuddy-daily-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
  }),
});

export type ReminderPermission = Readonly<{ state: 'granted' | 'denied' | 'unsupported'; canAskAgain: boolean }>;

function isSupported(): boolean {
  return Platform.OS === 'android' || Platform.OS === 'ios';
}

async function readPermission(): Promise<ReminderPermission> {
  if (!isSupported()) return { state: 'unsupported', canAskAgain: false };
  const value = await Notifications.getPermissionsAsync();
  return { state: value.granted ? 'granted' : 'denied', canAskAgain: value.canAskAgain };
}

async function requestPermission(): Promise<ReminderPermission> {
  if (!isSupported()) return { state: 'unsupported', canAskAgain: false };
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Daily practice reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 180, 120, 180],
    });
  }
  const current = await readPermission();
  if (current.state !== 'denied' || !current.canAskAgain) return current;
  const requested = await Notifications.requestPermissionsAsync();
  return { state: requested.granted ? 'granted' : 'denied', canAskAgain: requested.canAskAgain };
}

async function schedule(hour: number, minute: number): Promise<string> {
  const trigger: Notifications.NotificationTriggerInput = Platform.OS === 'android'
    ? { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL_ID }
    : { type: Notifications.SchedulableTriggerInputTypes.CALENDAR, hour, minute, repeats: true };

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'A little English practice?',
      body: 'Your SpeakBuddy practice reminder is ready.',
      data: { destination: 'learn' },
      sound: 'default',
      priority: Notifications.AndroidNotificationPriority.DEFAULT,
    },
    trigger,
  });
}

async function isScheduled(identifier: string): Promise<boolean> {
  const items = await Notifications.getAllScheduledNotificationsAsync();
  return items.some((item) => item.identifier === identifier);
}

async function cancel(identifier: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(identifier);
}

async function openAppSettings(): Promise<void> {
  await Linking.openSettings();
}

export type LocalNotificationInteraction = Readonly<{
  destination: 'learn';
  interactionId: string;
}>;

function parseNotificationInteraction(
  response: Notifications.NotificationResponse | null,
): LocalNotificationInteraction | null {
  if (!response || response.notification.request.content.data?.destination !== 'learn') return null;
  const requestId = response.notification.request.identifier;
  const responseDate = response.notification.date;
  return {
    destination: 'learn',
    interactionId: requestId + ':' + String(responseDate) + ':' + response.actionIdentifier,
  };
}

function addResponseListener(
  listener: (interaction: LocalNotificationInteraction | null) => void,
): { remove(): void } {
  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    listener(parseNotificationInteraction(response));
  });
  return { remove: () => subscription.remove() };
}

async function getLastResponse(): Promise<LocalNotificationInteraction | null> {
  return parseNotificationInteraction(await Notifications.getLastNotificationResponseAsync());
}

async function clearLastResponse(): Promise<void> {
  await Notifications.clearLastNotificationResponseAsync();
}

export const localNotificationScheduler = {
  isSupported, getPermission: readPermission, requestPermission, schedule, isScheduled, cancel,
  openAppSettings, addResponseListener, getLastResponse, clearLastResponse,
};
