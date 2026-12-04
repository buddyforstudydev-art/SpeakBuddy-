import { router } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

export default function PronunciationPracticeScreen() {
  const { colors } = useSpeakBuddyTheme();

  return (
    <Screen>
      <View style={styles.header}>
        <PrimaryButton
          label="Back to Practice"
          variant="ghost"
          onPress={() => router.back()}
          accessibilityLabel="Go back to Practice"
        />
        <AppText variant="caption" muted>PRONUNCIATION PRACTICE</AppText>
        <AppText variant="h1">Speak clearly and comfortably.</AppText>
        <AppText muted>Focus on being understood. SpeakBuddy does not aim to remove your natural accent.</AppText>
      </View>

      <StatePanel
        state="notice"
        title="Word-level pronunciation checks are not connected"
        description="The app does not yet have an approved speech-recognition model, word timestamps or calibrated confidence thresholds in the learner flow. No microphone is requested and no pronunciation score is shown."
      />

      <GlassCard style={styles.previewCard}>
        <View style={styles.iconRow}>
          <Ionicons name="volume-high-outline" size={22} color={colors.violet} />
          <AppText variant="h3">Planned practice flow</AppText>
        </View>
        <View style={styles.step}>
          <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>01 · LISTEN</AppText>
          <AppText muted>Hear an approved reference word or phrase.</AppText>
        </View>
        <View style={styles.step}>
          <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>02 · TRY</AppText>
          <AppText muted>Choose to speak during an active, clearly indicated microphone session.</AppText>
        </View>
        <View style={styles.step}>
          <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>03 · REVIEW</AppText>
          <AppText muted>See a conservative word-level result only when recognition evidence is reliable.</AppText>
        </View>
        <AppText variant="caption" muted>Phoneme-level scoring is a later phase and is not part of this MVP preview.</AppText>
      </GlassCard>

      <PrimaryButton label="Explore sample words" onPress={() => router.replace('/(tabs)/words')} />
      <PrimaryButton label="Return to Practice" variant="secondary" onPress={() => router.replace('/(tabs)/practice')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  previewCard: { gap: spacing.md },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  step: { gap: spacing.xs },
});
