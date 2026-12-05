import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { normalizeLearnerReturnPath } from '@/navigation/learnerRouteAccess';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

const steps = [
  {
    number: '01',
    title: 'Tell us what matters to you',
    detail: 'Choose your goal, practice time, language and current speaking comfort.',
    icon: 'options-outline' as const,
  },
  {
    number: '02',
    title: 'Explore your learning space',
    detail: 'See sample lessons, vocabulary and practice activities in the app.',
    icon: 'book-outline' as const,
  },
  {
    number: '03',
    title: 'Build a steady routine',
    detail: 'Your answers are kept on this device in the current preview build.',
    icon: 'calendar-outline' as const,
  },
];

export default function WelcomeScreen() {
  const { colors } = useSpeakBuddyTheme();
  const params = useLocalSearchParams<{ next?: string | string[] }>();
  const next = normalizeLearnerReturnPath(params.next);
  const privacyHref = next ? `/privacy?next=${encodeURIComponent(next)}` : '/privacy';
  const [showHowItWorks, setShowHowItWorks] = useState(false);

  return (
    <Screen>
      <View style={styles.brand}>
        <View style={[styles.mark, { backgroundColor: colors.violet }]}>
          <AppText variant="h1" style={styles.markText}>B</AppText>
        </View>
        <AppText variant="h2">SpeakBuddy</AppText>
        <AppText variant="caption" muted>YOUR ENGLISH PRACTICE COMPANION</AppText>
      </View>

      <View style={styles.hero}>
        <AppText variant="display">Build confidence, one conversation at a time.</AppText>
        <AppText variant="bodyLarge" muted>
          Make room for small, practical steps towards speaking English more comfortably.
        </AppText>
      </View>

      <GlassCard style={styles.promiseCard}>
        <View style={styles.promiseHeading}>
          <Ionicons name="sparkles-outline" size={21} color={colors.gold} />
          <AppText variant="h3">A place to practise at your pace</AppText>
        </View>
        <View style={styles.promiseRow}>
          <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
          <AppText style={styles.flex}>Start with your own goal and current comfort level.</AppText>
        </View>
        <View style={styles.promiseRow}>
          <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
          <AppText style={styles.flex}>Choose a daily practice target that feels realistic.</AppText>
        </View>
        <View style={styles.promiseRow}>
          <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
          <AppText style={styles.flex}>Try the current sample experience without creating an account.</AppText>
        </View>
      </GlassCard>

      <View style={styles.explainer}>
        <PrimaryButton
          label={showHowItWorks ? 'Hide how it works' : 'How SpeakBuddy works'}
          variant="secondary"
          onPress={() => setShowHowItWorks((current) => !current)}
          accessibilityState={{ expanded: showHowItWorks }}
        />
        {showHowItWorks ? (
          <GlassCard style={styles.explainerCard}>
            <AppText variant="h3">A simple start</AppText>
            {steps.map((step) => (
              <View key={step.number} style={styles.explainerRow}>
                <View style={[styles.number, { backgroundColor: colors.glassStrong }]}>
                  <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>
                    {step.number}
                  </AppText>
                </View>
                <View style={styles.explainerCopy}>
                  <AppText variant="bodyLarge" style={styles.stepTitle}>{step.title}</AppText>
                  <AppText variant="bodySmall" muted>{step.detail}</AppText>
                </View>
              </View>
            ))}
            <AppText variant="caption" muted>
              In this build, speech assessment, live AI conversations and production lesson downloads are not active.
            </AppText>
          </GlassCard>
        ) : null}
      </View>

      <View style={styles.footer}>
        <PrimaryButton label="Get started" size="large" onPress={() => router.push(privacyHref)} />
        <PrimaryButton label="Read the privacy notice" variant="ghost" onPress={() => router.push(privacyHref)} />
        <AppText variant="caption" muted style={styles.caption}>
          Five quick answers · No account required
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { alignItems: 'center', gap: spacing.xs, paddingTop: spacing.sm },
  mark: { width: 64, height: 64, borderRadius: radius.xl, alignItems: 'center', justifyContent: 'center' },
  markText: { color: '#FFFFFF' },
  hero: { gap: spacing.md, paddingTop: spacing.sm },
  promiseCard: { gap: spacing.md },
  promiseHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  promiseRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  flex: { flex: 1 },
  explainer: { gap: spacing.md },
  explainerCard: { gap: spacing.md },
  explainerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  number: { width: 36, height: 36, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  explainerCopy: { flex: 1, gap: spacing.xs },
  stepTitle: { fontWeight: '700' },
  footer: { gap: spacing.sm, paddingTop: spacing.xs },
  caption: { textAlign: 'center' },
});
