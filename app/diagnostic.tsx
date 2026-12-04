import { useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { deferDiagnostic } from '@/data/learnerProfileRepository';

const tasks = [
  { title: 'Personal response', time: '20 sec', detail: 'Answer a simple question about yourself.' },
  { title: 'Read aloud', time: '25 sec', detail: 'Read a short, familiar passage.' },
  { title: 'Listening response', time: '30 sec', detail: 'Listen to a question and respond.' },
  { title: 'Describe', time: '45 sec', detail: 'Describe a familiar activity or scene.' },
  { title: 'Follow-up', time: '40 sec', detail: 'Continue with a short real-life response.' },
];

export default function DiagnosticScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);

  async function continueWithoutAssessment() {
    if (saving) return;
    setSaving(true);
    setSaveError(false);
    try {
      await deferDiagnostic();
      router.replace('/(tabs)/learn');
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="caption" muted>YOUR NEXT STEP</AppText>
        <AppText variant="display">A short speaking check will help us choose your starting point.</AppText>
        <AppText muted>
          The planned diagnostic takes about three minutes. It is an estimate for learning placement, not an official CEFR exam.
        </AppText>
      </View>
      <GlassCard>
        <View style={styles.taskHeader}>
          <AppText variant="h3">What it will include</AppText>
          <AppText variant="caption" muted>ABOUT 3 MIN</AppText>
        </View>
        {tasks.map((task, index) => (
          <View key={task.title} style={styles.task}>
            <View style={[styles.number, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
              <AppText variant="caption">{index + 1}</AppText>
            </View>
            <View style={styles.taskCopy}>
              <AppText>{task.title}</AppText>
              <AppText variant="bodySmall" muted>{task.detail}</AppText>
            </View>
            <AppText variant="caption" muted>{task.time}</AppText>
          </View>
        ))}
      </GlassCard>
      <View style={[styles.notice, { borderColor: colors.warning, backgroundColor: colors.glass }]}>
        <AppText variant="h3">Speech assessment is not active in this build</AppText>
        <AppText muted>
          The on-device speech engine and scoring pipeline are not connected yet. We will not request microphone access, record audio or assign a level until the assessment can run locally and report evidence reliably.
        </AppText>
      </View>
      {saveError ? (
        <StatePanel
          state="error"
          title="Your diagnostic choice could not be saved"
          description="Your onboarding answers remain saved. Retry to continue without the assessment."
          actionLabel="Try again"
          onAction={() => { void continueWithoutAssessment(); }}
        />
      ) : null}
      <View style={styles.footer}>
        <PrimaryButton
          label="Continue to Learn"
          loading={saving}
          disabled={saving}
          onPress={continueWithoutAssessment}
        />
        <AppText variant="caption" muted style={styles.caption}>
          Your onboarding answers are saved. You can complete the speaking check when it becomes available.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 10, paddingTop: 12 },
  taskHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  task: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  number: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  taskCopy: { flex: 1, gap: 2 },
  notice: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 8 },
  footer: { gap: 10 },
  caption: { textAlign: 'center' },
});
