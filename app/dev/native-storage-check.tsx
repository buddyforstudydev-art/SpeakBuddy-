import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import {
  runNativeStorageSelfTest,
  type NativeStorageSelfTestResult,
} from '@/data/nativeStorageSelfTest';

export default function NativeStorageCheckScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [result, setResult] = useState<NativeStorageSelfTestResult | null>(null);
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);

  const runChecks = useCallback(async () => {
    if (!__DEV__) return;
    setRunning(true);
    setError('');
    try {
      setResult(await runNativeStorageSelfTest());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Native storage checks could not complete.');
    } finally {
      setRunning(false);
    }
  }, []);

  useEffect(() => {
    void runChecks();
  }, [runChecks]);

  if (!__DEV__) return <Redirect href="/welcome" />;

  const passedCount = result?.checks.filter((check) => check.passed).length ?? 0;
  const failedCount = result?.checks.filter((check) => !check.passed).length ?? 0;

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="caption" muted>DEVELOPER QA · ANDROID</AppText>
        <AppText variant="display">Local storage validation</AppText>
        <AppText muted>
          Runs synthetic onboarding recovery checks against a separate SQLite database. Your real learner profile is not changed.
        </AppText>
      </View>

      <GlassCard>
        <AppText variant="h3">Runtime environment</AppText>
        <AppText>{Platform.OS} {Platform.Version ? `· API ${Platform.Version}` : ''}</AppText>
        {result?.supported === false ? (
          <AppText style={{ color: colors.warning }}>{result.restartDetail}</AppText>
        ) : null}
        {result?.supported ? (
          <>
            <AppText variant="h3" style={{ color: failedCount ? colors.error : colors.gold }}>
              {passedCount} passed · {failedCount} failed
            </AppText>
            {result.checks.map((check) => (
              <View key={check.id} style={styles.check}>
                <AppText style={{ color: check.passed ? colors.gold : colors.error }}>
                  {check.passed ? 'PASS' : 'FAIL'}
                </AppText>
                <View style={styles.checkCopy}>
                  <AppText>{check.label}</AppText>
                  <AppText variant="bodySmall" muted>{check.detail}</AppText>
                </View>
              </View>
            ))}
          </>
        ) : null}
        {running ? <ActivityIndicator color={colors.gold} /> : null}
        {error ? <AppText style={{ color: colors.error }}>{error}</AppText> : null}
      </GlassCard>

      {result?.supported ? (
        <GlassCard>
          <AppText variant="h3">Process-restart persistence</AppText>
          <AppText style={{ color: result.restartPersisted ? colors.gold : colors.warning }}>
            {result.restartPersisted ? 'RESTART CHECK PASSED' : 'RESTART CHECK NOT YET CONFIRMED'}
          </AppText>
          <AppText variant="bodySmall" muted>{result.restartDetail}</AppText>
          <AppText variant="bodySmall" muted>
            Last run: {new Date(result.completedAt).toLocaleString()}
          </AppText>
        </GlassCard>
      ) : null}

      <View style={styles.footer}>
        <PrimaryButton
          label={running ? 'Running checks…' : 'Run checks again'}
          disabled={running}
          onPress={() => void runChecks()}
        />
        <AppText variant="bodySmall" muted style={styles.instructions}>
          To verify Android process persistence: wait for this run to finish, force-stop SpeakBuddy from Android Settings, reopen the app, and open this check again from Welcome. Do not use Fast Refresh or the reload button for this step.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 10, paddingTop: 12 },
  check: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  checkCopy: { flex: 1, gap: 3 },
  footer: { gap: 12 },
  instructions: { textAlign: 'center' },
});
