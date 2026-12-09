import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { normalizeLearnerReturnPath } from '@/navigation/learnerRouteAccess';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';
import { deferDiagnostic } from '@/application/learnerProfile';

const tasks = [
  { title: 'Personal response', time: '20 sec', detail: 'Answer a simple question about yourself.' },
  { title: 'Read aloud', time: '25 sec', detail: 'Read a short, familiar passage.' },
  { title: 'Listening response', time: '30 sec', detail: 'Listen to a question and respond.' },
  { title: 'Describe', time: '45 sec', detail: 'Describe a familiar activity or scene.' },
  { title: 'Follow-up', time: '40 sec', detail: 'Continue with a short real-life response.' },
];

export default function DiagnosticScreen() {
  const { colors } = useSpeakBuddyTheme();
  const params = useLocalSearchParams<{ next?: string | string[]; preview?: string | string[] }>();
  const next = normalizeLearnerReturnPath(params.next);
  const previewMode = __DEV__ && params.preview === '1';
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  async function continueWithoutAssessment() {
    if (saving) return;
    setSaving(true);
    setSaveError(false);
    try {
      if (!previewMode) await deferDiagnostic();
      router.replace(next ?? '/(tabs)/learn');
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <ScreenHeader
        eyebrow="YOUR NEXT STEP"
        title="Find a comfortable starting point."
        description="A short speaking check is planned to help shape a learning path around your current needs."
      />

      <GlassCard variant="soft" style={styles.durationCard}>
        <View style={[styles.durationIcon, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="time-outline" size={23} color={colors.gold} />
        </View>
        <View style={styles.durationCopy}>
          <AppText variant="caption" muted>PLANNED DIAGNOSTIC</AppText>
          <AppText variant="h3">About 3 minutes</AppText>
          <AppText variant="bodySmall" muted>
            It is intended as a learning placement estimate, not an exam or certificate.
          </AppText>
        </View>
      </GlassCard>

      <View style={styles.section}>
        <AppText variant="h3">What the check is designed to include</AppText>
        <AppText variant="bodySmall" muted>
          These are planned task types. No assessment is performed on this screen.
        </AppText>
        <GlassCard style={styles.taskCard}>
          {tasks.map((task, index) => (
            <View key={task.title} style={styles.task}>
              <View style={[styles.number, { backgroundColor: colors.glassStrong }]}>
                <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>
                  0{index + 1}
                </AppText>
              </View>
              <View style={styles.taskCopy}>
                <AppText variant="bodyLarge">{task.title}</AppText>
                <AppText variant="bodySmall" muted>{task.detail}</AppText>
              </View>
              <AppText variant="caption" muted>{task.time}</AppText>
            </View>
          ))}
        </GlassCard>
      </View>

      <StatePanel
        state="notice"
        title="The speaking assessment is not active yet"
        description="The approved speech-recognition and assessment pipeline is not connected to the learner app. No microphone permission is requested, no audio is recorded and no level is assigned in this build."
      />

      {saveError ? (
        <StatePanel
          state="error"
          title="Your choice could not be saved"
          description="Your onboarding answers remain saved. Retry to continue without the speaking check."
          actionLabel="Try again"
          onAction={() => { void continueWithoutAssessment(); }}
        />
      ) : null}

      {__DEV__ ? (
        <PrimaryButton
          label="Preview full diagnostic interface"
          variant="secondary"
          onPress={() => router.push('/dev/diagnostic-preview')}
        />
      ) : null}

      <View style={styles.footer}>
        <PrimaryButton
          label="Continue without speaking check"
          size="large"
          loading={saving}
          disabled={saving}
          onPress={continueWithoutAssessment}
        />
        <AppText variant="caption" muted style={styles.caption}>
          {previewMode
            ? 'Preview only: continuing returns to your existing learning space and does not change the saved diagnostic state.'
            : 'Your answers are saved on this device. You can explore the current sample learning experience without receiving a placement level.'}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  durationCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  durationIcon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  durationCopy: { flex: 1, gap: spacing.xs },
  section: { gap: spacing.sm },
  taskCard: { gap: spacing.md },
  task: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  number: { width: 32, height: 32, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  taskCopy: { flex: 1, gap: spacing.xs },
  footer: { gap: spacing.sm },
  caption: { textAlign: 'center' },
});
