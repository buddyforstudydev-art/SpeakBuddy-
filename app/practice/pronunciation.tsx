import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

const evidenceNeeds = [
  {
    id: 'recognition',
    title: 'Approved word recognition',
    description: 'A speech model reviewed for the supported device tiers and English varieties.',
  },
  {
    id: 'timestamps',
    title: 'Reliable word timing',
    description: 'Word-level timestamps and confidence checks before feedback is shown.',
  },
  {
    id: 'calibration',
    title: 'Careful feedback rules',
    description: 'Accepted Indian English variants and conservative handling of uncertain results.',
  },
];

export default function PronunciationPracticeScreen() {
  const { colors } = useSpeakBuddyTheme();

  return (
    <Screen>
      <PrimaryButton
        size="compact"
        label="Back to Practice"
        variant="ghost"
        onPress={() => router.replace('/(tabs)/practice')}
        accessibilityLabel="Return to Practice"
      />

      <ScreenHeader
        eyebrow="LANGUAGE SKILLS"
        title="Pronunciation"
        description="Focus on being understood. SpeakBuddy is not here to remove your natural accent."
      />

      <GlassCard variant="soft" style={styles.featureCard}>
        <View style={[styles.iconWrap, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="mic-outline" size={24} color={colors.violet} />
        </View>
        <View style={styles.featureCopy}>
          <AppText variant="caption" muted>FEATURE AVAILABILITY</AppText>
          <AppText variant="h3">Word-level checks are not connected</AppText>
          <AppText variant="bodySmall" muted>
            No pronunciation result is shown unless the app can recognize a word reliably and explain the evidence.
          </AppText>
        </View>
      </GlassCard>

      <StatePanel
        state="notice"
        title="Microphone practice is not active"
        description="This learner build has no approved speech-recognition model or calibrated word-level feedback. No microphone permission is requested and no pronunciation score is estimated."
      />

      <View style={styles.section}>
        <SectionHeader
          title="What makes feedback reliable"
          description="These checks must be ready before a learner result is shown."
        />
        {evidenceNeeds.map((item, index) => (
          <GlassCard key={item.id} style={styles.requirementCard}>
            <View style={[styles.number, { backgroundColor: colors.glassStrong }]}>
              <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>
                0{index + 1}
              </AppText>
            </View>
            <View style={styles.requirementCopy}>
              <AppText variant="h3">{item.title}</AppText>
              <AppText variant="bodySmall" muted>{item.description}</AppText>
            </View>
          </GlassCard>
        ))}
      </View>

      <GlassCard style={styles.noteCard}>
        <View style={styles.noteHeading}>
          <Ionicons name="heart-outline" size={20} color={colors.info} />
          <AppText variant="h3">Clarity, not accent removal</AppText>
        </View>
        <AppText variant="bodySmall" muted>
          English has many valid accents. Future feedback will focus on intelligibility and reliable evidence, not copying one accent.
        </AppText>
      </GlassCard>

      <View style={styles.footer}>
        <PrimaryButton label="Explore sample words" onPress={() => router.replace('/(tabs)/words')} />
        <PrimaryButton label="Return to Practice" variant="secondary" onPress={() => router.replace('/(tabs)/practice')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  featureCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  iconWrap: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  featureCopy: { flex: 1, gap: spacing.xs },
  section: { gap: spacing.md },
  requirementCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  number: { width: 34, height: 34, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  requirementCopy: { flex: 1, gap: spacing.xs },
  noteCard: { gap: spacing.sm },
  noteHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  footer: { gap: spacing.sm },
});
