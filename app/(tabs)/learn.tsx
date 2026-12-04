import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { loadLearnerProfile } from '@/data/learnerProfileRepository';
import { getDemoTodaySnapshot } from '@/data/demoLearningRepository';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function LearnScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [dailyMinutes, setDailyMinutes] = useState(10);
  const [profileReady, setProfileReady] = useState(false);
  const [profileError, setProfileError] = useState(false);
  const snapshot = getDemoTodaySnapshot(dailyMinutes);

  const loadProfile = useCallback(async () => {
    setProfileError(false);
    try {
      const profile = await loadLearnerProfile();
      setDailyMinutes(profile?.draft.dailyMinutes ?? 10);
      setProfileReady(true);
    } catch {
      setProfileError(true);
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  if (profileError) {
    return (
      <Screen>
        <StatePanel
          state="error"
          title="Your learning space could not load"
          description="Your saved onboarding answers were not changed. Try opening your local learner profile again."
          actionLabel="Try again"
          onAction={() => { void loadProfile(); }}
        />
      </Screen>
    );
  }

  if (!profileReady) {
    return (
      <Screen>
        <StatePanel
          state="loading"
          title="Preparing your learning space"
          description="Opening your saved preferences on this device."
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headingCopy}>
          <AppText variant="caption" muted>YOUR DAILY PRACTICE</AppText>
          <AppText variant="h1">A little English, every day.</AppText>
          <AppText muted>Build confidence one useful conversation at a time.</AppText>
        </View>
        <View style={[styles.goalPill, { backgroundColor: colors.glass, borderColor: colors.border }]}>
          <Ionicons name="time-outline" size={16} color={colors.gold} />
          <AppText variant="bodySmall">{dailyMinutes} min goal</AppText>
        </View>
      </View>

      <GlassCard style={styles.heroCard}>
        <View style={styles.previewRow}>
          <View style={[styles.previewDot, { backgroundColor: colors.violet }]} />
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>
            {snapshot.label}
          </AppText>
        </View>
        <AppText variant="caption" muted>TODAY&apos;S SAMPLE STEP</AppText>
        <AppText variant="h2">{snapshot.suggestedLesson.title}</AppText>
        <AppText muted>{snapshot.suggestedLesson.recommendationReason}</AppText>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={16} color={colors.secondary} />
            <AppText variant="bodySmall" muted>{snapshot.suggestedLesson.durationMinutes} minutes</AppText>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="chatbubble-ellipses-outline" size={16} color={colors.secondary} />
            <AppText variant="bodySmall" muted>6 activity previews</AppText>
          </View>
        </View>
        <PrimaryButton
          label="Open sample lesson"
          onPress={() => router.push('/lesson/intro-basics')}
        />
        <AppText variant="caption" muted>
          {snapshot.note}
        </AppText>
      </GlassCard>

      <View style={styles.section}>
        <SectionHeader
          title="Your learning path"
          description="A four-week outline to help you build everyday speaking skills."
          actionLabel="View path"
          onAction={() => router.push('/path')}
        />
        <GlassCard>
          <View style={styles.rowBetween}>
            <View style={styles.pathIcon}>
              <Ionicons name="map-outline" size={22} color={colors.gold} />
            </View>
            <View style={styles.pathCopy}>
              <AppText variant="bodyLarge">Week 1 · First conversations</AppText>
              <AppText variant="bodySmall" muted>Introductions, greetings and simple questions</AppText>
            </View>
            <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>PREVIEW</AppText>
          </View>
          <ProgressBar value={0} label="Sample path progress" />
          <PrimaryButton
            label="Explore your path"
            variant="secondary"
            onPress={() => router.push('/path')}
          />
        </GlassCard>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Choose how to practise" description="Explore the available learning areas." />
        <View style={styles.quickGrid}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open speaking practice"
            onPress={() => router.navigate('/(tabs)/practice')}
            style={({ pressed }) => [
              styles.quickCard,
              { backgroundColor: colors.glass, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="mic-outline" size={22} color={colors.violet} />
            </View>
            <AppText variant="bodyLarge">Practice</AppText>
            <AppText variant="bodySmall" muted>Guided and conversation previews</AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open vocabulary"
            onPress={() => router.navigate('/(tabs)/words')}
            style={({ pressed }) => [
              styles.quickCard,
              { backgroundColor: colors.glass, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="book-outline" size={22} color={colors.gold} />
            </View>
            <AppText variant="bodyLarge">Words</AppText>
            <AppText variant="bodySmall" muted>Build useful everyday vocabulary</AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open sample vocabulary review"
            onPress={() => router.push('/words/review')}
            style={({ pressed }) => [
              styles.quickCard,
              { backgroundColor: colors.glass, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="layers-outline" size={22} color={colors.violet} />
            </View>
            <AppText variant="bodyLarge">Sample review</AppText>
            <AppText variant="bodySmall" muted>Explore five sample words</AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open learning progress"
            onPress={() => router.navigate('/(tabs)/progress')}
            style={({ pressed }) => [
              styles.quickCard,
              { backgroundColor: colors.glass, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="analytics-outline" size={22} color={colors.gold} />
            </View>
            <AppText variant="bodyLarge">Progress</AppText>
            <AppText variant="bodySmall" muted>Review available learning evidence</AppText>
          </Pressable>
        </View>
      </View>

      <View style={styles.section}>
        <GlassCard style={styles.buddyCard}>
          <View style={[styles.buddyOrb, { backgroundColor: colors.violet }]}>
            <AppText variant="h2" style={{ color: '#FFFFFF' }}>B</AppText>
          </View>
          <View style={styles.buddyCopy}>
            <AppText variant="h3">Meet Buddy</AppText>
            <AppText muted>
              Your future on-device speaking partner. Voice and AI conversation are not connected in this build.
            </AppText>
          </View>
        </GlassCard>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.md },
  headingCopy: { gap: spacing.xs },
  goalPill: {
    minHeight: 40,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  heroCard: { gap: spacing.md },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  previewDot: { width: 7, height: 7, borderRadius: radius.pill },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  section: { gap: spacing.md },
  rowBetween: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pathIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  pathCopy: { flex: 1, gap: 2 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  quickCard: { flexGrow: 1, flexBasis: '45%', minWidth: 128, borderWidth: 1, borderRadius: radius.lg, padding: spacing.card, gap: spacing.sm },
  quickIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  buddyCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  buddyOrb: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  buddyCopy: { flex: 1, gap: spacing.xs },
});
