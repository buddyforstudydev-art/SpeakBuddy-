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

const plannedParts = [
  {
    id: 'conversation',
    number: '01',
    title: 'A short conversation',
    description: 'A focused everyday exchange with a clear listening goal.',
    icon: 'chatbubble-ellipses-outline' as const,
  },
  {
    id: 'captions',
    number: '02',
    title: 'Readable captions',
    description: 'On-screen text aligned with the spoken lesson.',
    icon: 'reader-outline' as const,
  },
  {
    id: 'replay',
    number: '03',
    title: 'Replay at your pace',
    description: 'Accessible replay and slower speech when the audio pack supports it.',
    icon: 'repeat-outline' as const,
  },
];

const requirements = [
  'Reviewed audio with verified source and licence information.',
  'Captions and transcripts checked against the lesson audio.',
  'Offline playback with accessible replay and speech-rate controls.',
];

export default function ListeningPracticeScreen() {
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
        title="Listening"
        description="Build confidence understanding spoken English in everyday situations."
      />

      <GlassCard variant="soft" style={styles.featureCard}>
        <View style={[styles.iconWrap, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="headset-outline" size={24} color={colors.gold} />
        </View>
        <View style={styles.featureCopy}>
          <AppText variant="caption" muted>FEATURE AVAILABILITY</AppText>
          <AppText variant="h3">Listening lessons are not ready in this build</AppText>
          <AppText variant="bodySmall" muted>
            We will only enable a lesson when its audio and captions have been reviewed and packaged for offline use.
          </AppText>
        </View>
      </GlassCard>

      <StatePanel
        state="notice"
        title="No listening audio is installed"
        description="This build contains no reviewed listening recordings. There is no play button because no lesson audio is available to play."
        actionLabel="Open Pack Manager"
        onAction={() => router.push('/packs')}
        secondaryLabel="Return to Practice"
        onSecondaryAction={() => router.replace('/(tabs)/practice')}
      />

      <View style={styles.section}>
        <SectionHeader
          title="What a lesson will include"
          description="Planned experience — not available yet."
        />
        {plannedParts.map((part) => (
          <GlassCard key={part.id} style={styles.plannedCard}>
            <View style={[styles.number, { backgroundColor: colors.glassStrong }]}>
              <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>
                {part.number}
              </AppText>
            </View>
            <View style={styles.plannedCopy}>
              <View style={styles.titleRow}>
                <AppText variant="h3" style={styles.flex}>{part.title}</AppText>
                <Ionicons name={part.icon} size={20} color={colors.tertiary} />
              </View>
              <AppText variant="bodySmall" muted>{part.description}</AppText>
            </View>
          </GlassCard>
        ))}
      </View>

      <GlassCard style={styles.requirementsCard}>
        <AppText variant="h3">Before this feature opens</AppText>
        {requirements.map((requirement, index) => (
          <View key={requirement} style={styles.requirementRow}>
            <Ionicons name="checkmark-circle-outline" size={19} color={colors.tertiary} />
            <AppText variant="bodySmall" muted style={styles.flex}>{requirement}</AppText>
          </View>
        ))}
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  featureCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  iconWrap: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  featureCopy: { flex: 1, gap: spacing.xs },
  section: { gap: spacing.md },
  plannedCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  number: { width: 34, height: 34, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  plannedCopy: { flex: 1, gap: spacing.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  requirementsCard: { gap: spacing.md },
  requirementRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
});
