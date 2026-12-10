import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getVerifiedProgressSummary } from '@/application/progressSummary';
import { getPracticeStreakSnapshot } from '@/application/streaks';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

const focusOptions = [
  { id: 'speaking', title: 'Speaking confidence', detail: 'Make time for short, guided speaking practice.', icon: 'mic-outline' },
  { id: 'vocabulary', title: 'Vocabulary revision', detail: 'Revisit useful words and phrases.', icon: 'book-outline' },
  { id: 'consistency', title: 'A steady routine', detail: 'Choose a realistic practice rhythm.', icon: 'calendar-outline' },
] as const;

type FocusId = typeof focusOptions[number]['id'];

export default function WeeklyReviewScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [focus, setFocus] = useState<FocusId>('speaking');
  const loadReview = useCallback(async () => {
    const [progress, streak] = await Promise.all([
      getVerifiedProgressSummary(),
      getPracticeStreakSnapshot(),
    ]);
    return { progress, streak };
  }, []);
  const { state, retry } = useAsyncResource(loadReview);
  const hasFocusedOnce = useRef(false);

  useFocusEffect(useCallback(() => {
    if (!hasFocusedOnce.current) {
      hasFocusedOnce.current = true;
      return;
    }
    retry();
  }, [retry]));

  const selectedFocus = focusOptions.find((option) => option.id === focus) ?? focusOptions[0];

  return (
    <Screen>
      <PrimaryButton label="Back to Today" size="compact" variant="ghost" onPress={() => router.replace('/(tabs)/learn')} />
      <ScreenHeader
        eyebrow="WEEKLY CHECK-IN"
        title="Take a moment to reflect."
        description="Review the learning evidence available on this device and choose a focus for your next practice sessions."
      />

      {state.status === 'loading' ? (
        <StatePanel state="loading" title="Preparing your review" description="Reading approved learning activity and practice consistency from this device." />
      ) : null}

      {state.status === 'error' ? (
        <StatePanel
          state="error"
          title="Your review could not be loaded"
          description="Your saved learning records have not been changed. Retry to read your local progress."
          actionLabel="Try again"
          onAction={retry}
        />
      ) : null}

      {state.status === 'success' ? (
        <>
          <GlassCard variant="raised" style={styles.summaryCard}>
            <View style={styles.summaryHeading}>
              <View style={[styles.iconTile, { backgroundColor: colors.glassStrong }]}>
                <Ionicons name="shield-checkmark-outline" size={22} color={colors.gold} />
              </View>
              <View style={styles.summaryCopy}>
                <AppText variant="caption" muted>APPROVED LEARNING EVIDENCE</AppText>
                <AppText variant="h3">Your learning so far</AppText>
              </View>
            </View>

            {state.value.progress.status === 'no_approved_activity' ? (
              <View style={styles.emptyCopy}>
                <AppText variant="h2">Your first approved lesson is still ahead.</AppText>
                <AppText variant="bodySmall" muted>
                  There is no approved lesson evidence yet. Sample lessons and preview interactions are kept separate and do not count as assessed learning progress.
                </AppText>
              </View>
            ) : (
              <>
                <AppText variant="display" style={{ color: colors.gold }}>
                  {state.value.progress.completedLessonAttemptCount}
                </AppText>
                <AppText variant="bodyLarge">completed approved lessons</AppText>
                <AppText variant="bodySmall" muted>
                  {state.value.progress.completedRequiredActivityCount} of {state.value.progress.assignedRequiredActivityCount} required activities completed
                </AppText>
              </>
            )}
            <AppText variant="caption" muted>
              Activity completion is not an English proficiency score, CEFR placement or proof of mastery.
            </AppText>
          </GlassCard>

          <GlassCard style={styles.streakCard}>
            <View style={styles.summaryHeading}>
              <Ionicons name="flame-outline" size={22} color={colors.gold} />
              <AppText variant="h3">Practice consistency</AppText>
            </View>
            {state.value.streak.hasAnyActivity ? (
              <>
                <AppText variant="h2">{state.value.streak.currentStreakDays} day current streak</AppText>
                <AppText variant="bodySmall" muted>
                  {state.value.streak.totalPracticeDays} total practice days · longest streak {state.value.streak.longestStreakDays} days
                </AppText>
              </>
            ) : (
              <AppText variant="bodySmall" muted>
                Your streak begins after a real, approved learning activity. Opening the app or viewing a preview does not count.
              </AppText>
            )}
          </GlassCard>
        </>
      ) : null}

      <View style={styles.section}>
        <AppText variant="h2">What would you like to focus on next?</AppText>
        <AppText variant="bodySmall" muted>
          Choose a reflection focus. This selection is a screen preview and is not saved to your learning plan yet.
        </AppText>
        <View style={styles.focusOptions}>
          {focusOptions.map((option) => {
          const selected = focus === option.id;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${option.title}, ${selected ? 'selected' : 'not selected'}`}
              accessibilityHint={selected ? 'Selected focus. Activate to keep this choice.' : 'Not selected. Activate to preview this focus.'}
              onPress={() => setFocus(option.id)}
              style={({ pressed }) => [
                styles.focusPressable,
                { opacity: pressed ? 0.84 : 1 },
              ]}
            >
              <GlassCard
                variant={selected ? 'raised' : 'default'}
                style={{
                  ...styles.focusCard,
                  borderColor: selected ? colors.violet : colors.border,
                }}
              >
                <View style={[styles.iconTile, { backgroundColor: colors.glassStrong }]}>
                  <Ionicons name={option.icon} size={21} color={selected ? colors.violet : colors.gold} />
                </View>
                <View style={styles.focusCopy}>
                  <AppText variant="bodyLarge">{option.title}</AppText>
                  <AppText variant="bodySmall" muted>{option.detail}</AppText>
                </View>
                <Ionicons
                  name={selected ? 'radio-button-on' : 'radio-button-off'}
                  size={21}
                  color={selected ? colors.violet : colors.tertiary}
                />
              </GlassCard>
            </Pressable>
          );
          })}
        </View>
      </View>

      <GlassCard variant="soft" style={styles.nextStep}>
        <AppText variant="caption" muted>NEXT PRACTICE FOCUS · PREVIEW</AppText>
        <AppText variant="h3">{selectedFocus.title}</AppText>
        <AppText variant="bodySmall" muted>{selectedFocus.detail}</AppText>
        <AppText variant="caption" muted>
          Your choice is temporary in this frontend preview. The adaptive planning service is not connected.
        </AppText>
      </GlassCard>

      <PrimaryButton label="Explore my learning path" onPress={() => router.push('/path')} />
      <PrimaryButton label="Open verified progress" variant="secondary" onPress={() => router.navigate('/(tabs)/progress')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryCard: { gap: spacing.md, padding: spacing.xl },
  summaryHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  summaryCopy: { flex: 1, gap: spacing.xs },
  iconTile: { width: 46, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  emptyCopy: { gap: spacing.xs },
  streakCard: { gap: spacing.md },
  section: { gap: spacing.md },
  focusOptions: { gap: spacing.sm },
  focusPressable: { borderRadius: radius.lg },
  focusCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1 },
  focusCopy: { flex: 1, gap: spacing.xs },
  nextStep: { gap: spacing.sm },
});
