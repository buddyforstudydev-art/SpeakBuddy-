import { useCallback, useRef } from 'react';
import { useFocusEffect } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { LanguageWorldCard } from '@/components/LanguageWorldCard';
import { getDailyPracticeMinutes } from '@/application/learnerProfile';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { getLanguageWorldPreview, getTodayLearningPreview } from '@/application/learningPreview';
import { getResumableLessonPreview } from '@/application/lessonAttempt';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function LearnScreen() {
  const { colors, mode } = useSpeakBuddyTheme();
  const heroTextColor = mode === 'light' ? '#FFFFFF' : '#0A0C12';
  const heroMutedColor = mode === 'light' ? '#F3F0FF' : '#19142F';
  const loadDailyMinutes = useCallback(() => getDailyPracticeMinutes(10), []);
  const { state, retry } = useAsyncResource(loadDailyMinutes);
  const loadResumableLesson = useCallback(() => getResumableLessonPreview(), []);
  const resumable = useAsyncResource(loadResumableLesson);
  const hasFocusedOnce = useRef(false);

  useFocusEffect(useCallback(() => {
    if (!hasFocusedOnce.current) {
      hasFocusedOnce.current = true;
      return;
    }
    retry();
    resumable.retry();
  }, [retry, resumable.retry]));
  const dailyMinutes = state.status === 'success' ? state.value : 10;
  const snapshot = getTodayLearningPreview(dailyMinutes);
  const languageWorld = getLanguageWorldPreview();
  const resumableLesson = resumable.state.status === 'success' ? resumable.state.value : null;

  if (state.status === 'error') {
    return (
      <Screen>
        <StatePanel
          state="error"
          title="Your learning space could not load"
          description="Your saved onboarding answers were not changed. Try opening your local learner profile again."
          actionLabel="Try again"
          onAction={retry}
        />
      </Screen>
    );
  }

  if (state.status === 'loading') {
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
      <ScreenHeader
        eyebrow="YOUR DAILY PRACTICE"
        title="A little English, every day."
        description="Build confidence one useful conversation at a time."
        trailing={
          <View style={[styles.goalPill, { backgroundColor: colors.glass, borderColor: colors.border }]}>
            <Ionicons name="time-outline" size={16} color={colors.gold} />
            <AppText variant="bodySmall">{dailyMinutes} min goal</AppText>
          </View>
        }
      />

      {resumableLesson ? (
        <GlassCard variant="soft" style={styles.resumeCard}>
          <View style={styles.resumeCopy}>
            <AppText variant="caption" muted>CONTINUE WHERE YOU LEFT OFF</AppText>
            <AppText variant="h3">{resumableLesson.lessonTitle}</AppText>
            <AppText variant="bodySmall" muted>
              {resumableLesson.currentActivityTitle} · {resumableLesson.completedActivityCount} of {resumableLesson.totalActivityCount} activities completed
            </AppText>
            <AppText variant="caption" muted>Saved on this device. Sample responses are not stored.</AppText>
          </View>
          <PrimaryButton
            size="large"
            label="Continue sample lesson"
            onPress={() => router.push(`/lesson/player/${resumableLesson.lessonId}`)}
          />
        </GlassCard>
      ) : null}

      {resumable.state.status === 'error' ? (
        <StatePanel
          state="error"
          title="Saved lesson progress is unavailable"
          description="Your learning space is still available, but the saved sample lesson could not be read. Try again to check your local progress."
          actionLabel="Retry"
          onAction={resumable.retry}
        />
      ) : null}

      <GlassCard
        variant="raised"
        style={{ ...styles.nextCard, backgroundColor: colors.violet, borderColor: colors.violet }}
      >
        <View style={styles.cardTopline}>
          <View style={[styles.sampleBadge, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="sparkles-outline" size={15} color={heroTextColor} />
            <AppText variant="caption" style={{ color: heroTextColor, fontWeight: '700' }}>
              TODAY&apos;S SAMPLE STEP
            </AppText>
          </View>
          <AppText variant="caption" style={{ color: heroTextColor, fontWeight: '700' }}>6 ACTIVITY PREVIEWS</AppText>
        </View>

        <AppText variant="h2" style={{ color: heroTextColor }}>{snapshot.suggestedLesson.title}</AppText>
        <AppText style={{ color: heroMutedColor }}>{snapshot.suggestedLesson.recommendationReason}</AppText>

        <View style={styles.metaRow}>
          <View style={[styles.metaPill, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="time-outline" size={16} color={heroTextColor} />
            <AppText variant="bodySmall" style={{ color: heroTextColor }}>{snapshot.suggestedLesson.durationMinutes} min</AppText>
          </View>
          <View style={[styles.metaPill, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="chatbubble-ellipses-outline" size={16} color={heroTextColor} />
            <AppText variant="bodySmall" style={{ color: heroTextColor }}>Sample lesson</AppText>
          </View>
        </View>

        <PrimaryButton
          size="large"
          label="Open sample lesson"
          onPress={() => router.push('/lesson/intro-basics')}
        />
        <AppText variant="caption" style={{ color: heroMutedColor }}>{snapshot.note}</AppText>
      </GlassCard>

      <LanguageWorldCard
        world={languageWorld}
        onStartMission={(missionId) => router.push(`/language/mission/${missionId}`)}
        onBrowseWorld={(worldId) => router.push(`/language/${worldId}`)}
      />

      <View style={styles.section}>
        <SectionHeader
          title="Your learning path"
          description="A fixed four-week outline for everyday speaking."
          actionLabel="View path"
          onAction={() => router.push('/path')}
        />
        <GlassCard variant="soft" style={styles.pathCard}>
          <View style={[styles.pathIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="map-outline" size={23} color={colors.gold} />
          </View>
          <View style={styles.pathCopy}>
            <AppText variant="caption" muted>WEEK 1 · SAMPLE OUTLINE</AppText>
            <AppText variant="h3">First conversations</AppText>
            <AppText variant="bodySmall" muted>Introductions, greetings and simple questions</AppText>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.tertiary} />
        </GlassCard>
        <PrimaryButton
          variant="secondary"
          label="Explore the four-week path"
          onPress={() => router.push('/path')}
        />
      </View>

      <GlassCard variant="soft" style={styles.weeklyReviewCard}>
        <View style={styles.weeklyReviewHeading}>
          <View style={[styles.weeklyReviewIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="calendar-outline" size={22} color={colors.gold} />
          </View>
          <View style={styles.pathCopy}>
            <AppText variant="caption" muted>WEEKLY CHECK-IN</AppText>
            <AppText variant="h3">Reflect on your learning</AppText>
            <AppText variant="bodySmall" muted>Review approved activity and choose a focus for your next practice sessions.</AppText>
          </View>
        </View>
        <PrimaryButton
          size="large"
          variant="secondary"
          label="Open weekly review"
          onPress={() => router.push('/weekly-review')}
        />
      </GlassCard>

      <View style={styles.section}>
        <SectionHeader title="Choose how to practise" description="Jump into another learning area." />
        <View style={styles.quickGrid}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open speaking practice"
            onPress={() => router.navigate('/(tabs)/practice')}
            style={({ pressed }) => [
              styles.quickCard,
              { backgroundColor: colors.glass, borderColor: colors.border, opacity: pressed ? 0.82 : 1 },
            ]}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="mic-outline" size={22} color={colors.violet} />
            </View>
            <AppText variant="bodyLarge">Practice</AppText>
            <AppText variant="bodySmall" muted>Speaking and language skills</AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open vocabulary"
            onPress={() => router.navigate('/(tabs)/words')}
            style={({ pressed }) => [
              styles.quickCard,
              { backgroundColor: colors.glass, borderColor: colors.border, opacity: pressed ? 0.82 : 1 },
            ]}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="book-outline" size={22} color={colors.gold} />
            </View>
            <AppText variant="bodyLarge">Words</AppText>
            <AppText variant="bodySmall" muted>Explore sample vocabulary</AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open sample vocabulary review"
            onPress={() => router.push('/words/review')}
            style={({ pressed }) => [
              styles.quickCard,
              { backgroundColor: colors.glass, borderColor: colors.border, opacity: pressed ? 0.82 : 1 },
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
              { backgroundColor: colors.glass, borderColor: colors.border, opacity: pressed ? 0.82 : 1 },
            ]}
          >
            <View style={[styles.quickIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="analytics-outline" size={22} color={colors.gold} />
            </View>
            <AppText variant="bodyLarge">Progress</AppText>
            <AppText variant="bodySmall" muted>View available learning evidence</AppText>
          </Pressable>
        </View>
      </View>

      <GlassCard style={styles.buddyCard}>
        <View style={[styles.buddyOrb, { backgroundColor: colors.violet }]}>
          <AppText variant="h2" style={{ color: '#FFFFFF' }}>B</AppText>
        </View>
        <View style={styles.buddyCopy}>
          <AppText variant="h3">Meet Buddy</AppText>
          <AppText muted>Your future on-device speaking partner. Voice and AI conversation are not connected in this build.</AppText>
        </View>
      </GlassCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  nextCard: { gap: spacing.md, padding: spacing.xl },
  resumeCard: { gap: spacing.md, padding: spacing.xl },
  resumeCopy: { gap: spacing.xs },
  cardTopline: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  sampleBadge: { minHeight: 32, borderRadius: radius.pill, paddingHorizontal: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  metaPill: { minHeight: 36, borderRadius: radius.pill, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  section: { gap: spacing.md },
  pathCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  pathIcon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  pathCopy: { flex: 1, gap: spacing.xs },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  quickCard: { flexGrow: 1, flexBasis: '45%', minWidth: 128, borderWidth: 1, borderRadius: radius.lg, padding: spacing.card, gap: spacing.sm },
  quickIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  weeklyReviewCard: { gap: spacing.md },
  weeklyReviewHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  weeklyReviewIcon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  buddyCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  buddyOrb: { width: 56, height: 56, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  buddyCopy: { flex: 1, gap: spacing.xs },
});
