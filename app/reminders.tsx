import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { router } from 'expo-router';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import {
  disableDailyReminder, enableDailyReminder, getLocalReminderSnapshot, openLocalReminderSettings,
  updateDailyReminderTime, type LocalReminderSnapshot,
} from '@/application/localReminders';
import { formatReminderTime } from '@/domain/localReminder';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

function shiftTime(hour: number, minute: number, delta: number) {
  const total = (hour * 60 + minute + delta + 1440) % 1440;
  return { hour: Math.floor(total / 60), minute: total % 60 };
}

export default function RemindersScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [snapshot, setSnapshot] = useState<LocalReminderSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const mountedRef = useRef(false);
  const snapshotRequestRef = useRef(0);
  const actionInFlightRef = useRef(false);

  const refresh = useCallback(async () => {
    const requestId = ++snapshotRequestRef.current;
    const value = await getLocalReminderSnapshot();
    if (mountedRef.current && requestId === snapshotRequestRef.current) {
      setSnapshot(value);
    }
    return value;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void refresh().catch(() => {
      if (mountedRef.current) setError(true);
    }).finally(() => {
      if (mountedRef.current) setLoading(false);
    });
    return () => {
      mountedRef.current = false;
      // Invalidate any read that resolves after this screen leaves the tree.
      snapshotRequestRef.current += 1;
    };
  }, [refresh]);

  const handleEnabledChange = useCallback(async (enabled: boolean) => {
    // Close the rapid-event window before React can render the busy state.
    if (actionInFlightRef.current) return;
    actionInFlightRef.current = true;
    if (mountedRef.current) {
      setBusy(true);
      setError(false);
      setMessage(null);
    }
    try {
      const result = enabled ? await enableDailyReminder() : await disableDailyReminder();
      await refresh();
      if (!mountedRef.current) return;
      if (result.status === 'permission-denied') {
        setMessage(result.canAskAgain
          ? 'Notifications were not enabled. You can try turning the reminder on again.'
          : 'Notification permission is blocked. Open app settings to allow notifications.');
      } else if (result.status === 'unsupported') {
        setMessage('Local reminders are available only in the installed Android or iOS app.');
      } else if ('cleanupWarning' in result && result.cleanupWarning) {
        setMessage('Your new reminder is saved, but an older schedule could not be removed. Review app notifications in system settings.');
      } else {
        setMessage(enabled ? 'Your daily reminder is on.' : 'Your daily reminder is off.');
      }
    } catch {
      if (mountedRef.current) setError(true);
    } finally {
      actionInFlightRef.current = false;
      if (mountedRef.current) setBusy(false);
    }
  }, [refresh]);

  const handleTimeChange = useCallback(async (delta: number) => {
    if (!snapshot || actionInFlightRef.current) return;
    actionInFlightRef.current = true;
    const time = shiftTime(snapshot.settings.hour, snapshot.settings.minute, delta);
    if (mountedRef.current) {
      setBusy(true);
      setError(false);
      setMessage(null);
    }
    try {
      const result = await updateDailyReminderTime(time);
      await refresh();
      if (!mountedRef.current) return;
      if (result.status === 'permission-denied') {
        setMessage('The time was not changed because notification permission is unavailable.');
      } else if (result.status === 'unsupported') {
        setMessage('Local reminders are unavailable on this platform.');
      } else if ('cleanupWarning' in result && result.cleanupWarning) {
        setMessage('The new time is saved, but an older schedule could not be removed. Review app notifications in system settings.');
      } else {
        setMessage(`Reminder time saved as ${formatReminderTime(time)}.`);
      }
    } catch {
      if (mountedRef.current) setError(true);
    } finally {
      actionInFlightRef.current = false;
      if (mountedRef.current) setBusy(false);
    }
  }, [refresh, snapshot]);

  const openSystemSettings = useCallback(async () => {
    try {
      const result = await openLocalReminderSettings();
      if (mountedRef.current && result.status === 'unsupported') {
        setMessage('System notification settings are unavailable on this platform.');
      }
    } catch {
      if (mountedRef.current) {
        setMessage('Open Android Settings, find SpeakBuddy, then allow notifications.');
      }
    }
  }, []);

  const active = snapshot?.active ?? false;
  const savedButInactive = Boolean(snapshot?.settings.enabled && !snapshot.active);
  const timeLabel = snapshot ? formatReminderTime(snapshot.settings) : '7:00 PM';

  return (
    <Screen>
      <PrimaryButton label="Back to Settings" size="compact" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back to Settings" />
      <ScreenHeader
        eyebrow="YOUR DAILY ROUTINE"
        title="Daily reminder"
        description="Choose a gentle time for SpeakBuddy to remind you to practise. The reminder is scheduled on this device."
      />
      {loading ? (
        <StatePanel state="loading" title="Checking reminder settings" description="Reading your saved reminder and notification permission." />
      ) : error ? (
        <StatePanel state="error" title="Reminder settings are unavailable" description="SpeakBuddy could not read or update your local reminder. Your learner profile has not been changed." actionLabel="Try again" onAction={() => { setError(false); setLoading(true); void refresh().catch(() => setError(true)).finally(() => setLoading(false)); }} />
      ) : snapshot ? (
        <>
          {!snapshot.supported ? (
            <StatePanel state="notice" title="Local reminders require the installed app" description="This platform does not support the device-local notification scheduler used by SpeakBuddy." />
          ) : null}
          <GlassCard style={styles.reminderCard}>
            <View style={styles.switchRow}>
              <View style={styles.flex}>
                <AppText variant="h3">Daily practice reminder</AppText>
                <AppText variant="bodySmall" muted>{active ? 'On · scheduled on this device' : 'Off · no reminder will be delivered'}</AppText>
              </View>
              <Switch
                value={active}
                onValueChange={(value) => { void handleEnabledChange(value); }}
                disabled={busy || !snapshot.supported}
                accessibilityRole="switch"
                aria-checked={active}
                accessibilityLabel="Daily practice reminder"
                accessibilityHint="Schedules one local reminder each day at the selected time."
                accessibilityState={{ checked: active, disabled: busy || !snapshot.supported }}
                trackColor={{ false: colors.tertiary, true: colors.success }}
                thumbColor={colors.raised}
              />
            </View>
            <View style={styles.divider} />
            <AppText variant="caption" muted>REMIND ME EVERY DAY AT</AppText>
            <AppText variant="display" style={styles.time}>{timeLabel}</AppText>
            <View style={styles.timeControls}>
              <View style={styles.flex}>
                <PrimaryButton label="Earlier · 15 min" variant="secondary" size="compact" disabled={busy || !snapshot.supported} onPress={() => { void handleTimeChange(-15); }} />
              </View>
              <View style={styles.flex}>
                <PrimaryButton label="Later · 15 min" variant="secondary" size="compact" disabled={busy || !snapshot.supported} onPress={() => { void handleTimeChange(15); }} />
              </View>
            </View>
            <AppText variant="caption" muted>Time is saved locally. Changing it reschedules the reminder when notifications are allowed.</AppText>
          </GlassCard>
          {savedButInactive ? (
            <StatePanel
              state="notice"
              title="Your reminder needs attention"
              description={snapshot.permission === 'denied'
                ? 'Notification permission is off. Allow notifications for SpeakBuddy in Android app settings, then turn the reminder on again.'
                : 'The saved reminder is no longer scheduled. Turn it on again to create a new daily schedule.'}
              actionLabel={snapshot.permission === 'denied' && !snapshot.canAskAgain ? 'Open app settings' : 'Turn reminder on'}
              onAction={() => {
                if (snapshot.permission === 'denied' && !snapshot.canAskAgain) void openSystemSettings();
                else void handleEnabledChange(true);
              }}
            />
          ) : null}
          {snapshot.permission === 'denied' && !savedButInactive ? (
            <StatePanel state="notice" title="Notifications are not allowed" description="SpeakBuddy will keep the reminder off until notification permission is granted." />
          ) : null}
          {message ? <StatePanel state="notice" title="Reminder update" description={message} /> : null}
          <GlassCard style={styles.infoCard}>
            <AppText variant="h3">What this reminder does</AppText>
            <AppText variant="bodySmall" muted>It creates one repeating local notification and opens your Learn screen when tapped. It does not use push notifications or send your activity to a server.</AppText>
          </GlassCard>
          <StatePanel state="notice" title="Reminder and practice streaks are separate" description="A reminder never counts as practice. Only a completed required activity in an approved lesson qualifies for a practice day. Sample previews do not count." />
          {error ? <PrimaryButton label="Retry" variant="secondary" onPress={() => { setError(false); setLoading(true); void refresh().catch(() => setError(true)).finally(() => setLoading(false)); }} /> : null}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  reminderCard: { gap: spacing.md },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(128,128,128,0.28)' },
  time: { fontVariant: ['tabular-nums'], textAlign: 'center', marginVertical: spacing.xs },
  timeControls: { flexDirection: 'row', gap: spacing.sm },
  infoCard: { gap: spacing.xs },
});
