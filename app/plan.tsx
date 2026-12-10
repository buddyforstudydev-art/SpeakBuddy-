import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLearningPlanPreview } from '@/application/learningPreview';
import { getDailyPracticeMinutes } from '@/application/learnerProfile';
import { useAsyncResource } from '@/hooks/useAsyncResource';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

const days = [
  { id: 1, label: 'Mon', full: 'Monday' },
  { id: 2, label: 'Tue', full: 'Tuesday' },
  { id: 3, label: 'Wed', full: 'Wednesday' },
  { id: 4, label: 'Thu', full: 'Thursday' },
  { id: 5, label: 'Fri', full: 'Friday' },
  { id: 6, label: 'Sat', full: 'Saturday' },
  { id: 7, label: 'Sun', full: 'Sunday' },
] as const;

export default function PlanOverviewScreen() {
  const { colors } = useSpeakBuddyTheme();
  const plan = getLearningPlanPreview();
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 3, 5]);
  const [missedSessionPreview, setMissedSessionPreview] = useState(false);
  const [rescheduledPreview, setRescheduledPreview] = useState(false);
  const loadDailyMinutes = useCallback(() => getDailyPracticeMinutes(10), []);
  const dailyMinutes = useAsyncResource(loadDailyMinutes);
  const hasFocusedOnce = useRef(false);

  useFocusEffect(useCallback(() => {
    if (!hasFocusedOnce.current) {
      hasFocusedOnce.current = true;
      return;
    }
    dailyMinutes.retry();
  }, [dailyMinutes.retry]));

  const week = plan.weeks.find((item) => item.number === selectedWeek) ?? plan.weeks[0];

  function toggleDay(dayId: number) {
    setSelectedDays((current) => current.includes(dayId)
      ? current.filter((value) => value !== dayId)
      : [...current, dayId].sort((a, b) => a - b));
    setRescheduledPreview(false);
  }

  function previewReschedule() {
    setSelectedDays((current) => current.includes(4) ? current : [...current, 4].sort((a, b) => a - b));
    setMissedSessionPreview(false);
    setRescheduledPreview(true);
  }

  return (
    <Screen>
      <PrimaryButton label="Back to learning path" size="compact" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back" />
      <ScreenHeader
        eyebrow="LEARNING PLAN · PREVIEW"
        title={plan.title}
        description="Review the sample four-week sequence, choose a weekly practice rhythm and explore how a missed session could be handled."
      />

      <GlassCard variant="raised" style={styles.summaryCard}>
        <View style={styles.summaryTop}>
          <View style={[styles.summaryIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="calendar-outline" size={23} color={colors.gold} />
          </View>
          <View style={styles.summaryCopy}>
            <AppText variant="caption" muted>FIXED SAMPLE OUTLINE</AppText>
            <AppText variant="h2">{plan.durationWeeks} weeks</AppText>
            <AppText variant="bodySmall" muted>{plan.weeks.length} weekly sections · authored sample topics</AppText>
          </View>
        </View>
        <AppText variant="bodySmall" muted>{plan.note}</AppText>
        <AppText variant="caption" muted>
          This plan is not generated from diagnostic results and does not adapt automatically to learner performance.
        </AppText>
      </GlassCard>

      <View style={styles.section}>
        <AppText variant="h2">Explore your four weeks</AppText>
        <View accessibilityRole="tablist" accessibilityLabel="Plan weeks" style={styles.weekPicker}>
          {plan.weeks.map((item) => {
            const selected = item.number === selectedWeek;
            return (
              <Pressable
                key={item.number}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                accessibilityLabel={`Week ${item.number}: ${item.title}`}
                onPress={() => setSelectedWeek(item.number)}
                style={({ pressed }) => [
                  styles.weekTab,
                  {
                    backgroundColor: selected ? colors.glassStrong : colors.glass,
                    borderColor: selected ? colors.violet : colors.border,
                    opacity: pressed ? 0.82 : 1,
                  },
                ]}
              >
                <AppText variant="caption" style={{ color: selected ? colors.violet : colors.secondary, fontWeight: '700' }}>
                  WEEK {item.number}
                </AppText>
                <AppText variant="bodySmall">{item.title}</AppText>
              </Pressable>
            );
          })}
        </View>
        <GlassCard style={styles.weekCard}>
          <AppText variant="caption" muted>WEEK {week.number} FOCUS</AppText>
          <AppText variant="h3">{week.title}</AppText>
          <AppText muted>{week.focus}</AppText>
          <AppText variant="bodySmall" muted>{week.rationale}</AppText>
          {week.lessons.map((lesson) => (
            <View key={lesson.id} style={styles.lessonRow}>
              <View style={[styles.lessonIcon, { backgroundColor: colors.glassStrong }]}>
                <Ionicons
                  name={lesson.availability === 'preview-available' ? 'play-outline' : 'lock-closed-outline'}
                  size={18}
                  color={lesson.availability === 'preview-available' ? colors.gold : colors.tertiary}
                />
              </View>
              <View style={styles.lessonCopy}>
                <AppText variant="bodyLarge">{lesson.title}</AppText>
                <AppText variant="caption" muted>{lesson.skill} · {lesson.durationMinutes} min</AppText>
                <AppText variant="bodySmall" muted>{lesson.recommendationReason}</AppText>
              </View>
            </View>
          ))}
        </GlassCard>
      </View>

      <View style={styles.section}>
        <AppText variant="h2">Your daily practice goal</AppText>
        {dailyMinutes.state.status === 'loading' ? (
          <StatePanel state="loading" title="Reading your daily goal" description="Checking the preference saved on this device." />
        ) : null}
        {dailyMinutes.state.status === 'error' ? (
          <StatePanel state="error" title="Daily goal unavailable" description="Your saved preference has not changed." actionLabel="Retry" onAction={dailyMinutes.retry} />
        ) : null}
        {dailyMinutes.state.status === 'success' ? (
          <GlassCard style={styles.goalCard}>
            <View style={[styles.summaryIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="time-outline" size={22} color={colors.gold} />
            </View>
            <View style={styles.summaryCopy}>
              <AppText variant="h3">{dailyMinutes.state.value} minutes per day</AppText>
              <AppText variant="bodySmall" muted>Your saved onboarding preference.</AppText>
            </View>
            <PrimaryButton size="compact" variant="secondary" label="Edit goal" onPress={() => router.push('/settings/learning')} />
          </GlassCard>
        ) : null}
      </View>

      <View style={styles.section}>
        <AppText variant="h2">Weekly practice rhythm</AppText>
        <AppText variant="bodySmall" muted>
          Select the days you would like to practise. This is an interactive schedule preview and is not saved yet.
        </AppText>
        <GlassCard style={styles.scheduleCard}>
          <View style={styles.dayGrid}>
            {days.map((day) => {
              const selected = selectedDays.includes(day.id);
              return (
                <Pressable
                  key={day.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${day.full}, ${selected ? 'selected' : 'not selected'}`}
                  accessibilityHint={selected ? 'Selected. Activate to remove this practice day.' : 'Not selected. Activate to add this practice day.'}
                  onPress={() => toggleDay(day.id)}
                  style={({ pressed }) => [
                    styles.dayChip,
                    {
                      backgroundColor: selected ? colors.glassStrong : colors.glass,
                      borderColor: selected ? colors.violet : colors.border,
                      opacity: pressed ? 0.82 : 1,
                    },
                  ]}
                >
                  <AppText variant="caption" style={{ color: selected ? colors.violet : colors.secondary, fontWeight: '700' }}>
                    {day.label}
                  </AppText>
                  <Ionicons name={selected ? 'checkmark-circle' : 'ellipse-outline'} size={18} color={selected ? colors.violet : colors.tertiary} />
                </Pressable>
              );
            })}
          </View>
          <AppText variant="bodySmall" muted>
            {selectedDays.length} practice day{selectedDays.length === 1 ? '' : 's'} selected. Choose a rhythm that fits your week.
          </AppText>
          <PrimaryButton
            label={missedSessionPreview ? 'Hide missed-session preview' : 'Preview a missed session'}
            variant="secondary"
            onPress={() => {
              setMissedSessionPreview((value) => !value);
              setRescheduledPreview(false);
            }}
          />
          {missedSessionPreview ? (
            <StatePanel
              state="notice"
              title="A practice session was missed"
              description="A missed session does not erase previous learning. You can leave the plan as it is or preview moving the session to Thursday."
              actionLabel="Preview reschedule to Thursday"
              onAction={previewReschedule}
              secondaryLabel="Keep current plan"
              onSecondaryAction={() => setMissedSessionPreview(false)}
            />
          ) : null}
          {rescheduledPreview ? (
            <StatePanel
              state="notice"
              title="Reschedule preview updated"
              description="Thursday is selected in this screen preview. No reminder or saved schedule has been changed."
              actionLabel="Review schedule"
              onAction={() => setRescheduledPreview(false)}
            />
          ) : null}
        </GlassCard>
        <AppText variant="caption" muted>
          The selected days and reschedule example are temporary UI state only. Connect the approved schedule service in the later integration phase.
        </AppText>
      </View>

      <View style={styles.footerActions}>
        <PrimaryButton label="Open weekly review" onPress={() => router.push('/weekly-review')} />
        <PrimaryButton label="Back to Today" variant="secondary" onPress={() => router.replace('/(tabs)/learn')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryCard: { gap: spacing.section, padding: spacing.xl },
  summaryTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  summaryIcon: { width: 52, height: 52, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  summaryCopy: { flex: 1, gap: spacing.xs },
  section: { gap: spacing.md },
  weekPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  weekTab: { flexGrow: 1, flexBasis: '44%', minWidth: 132, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  weekCard: { gap: spacing.md },
  lessonRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  lessonIcon: { width: 38, height: 38, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  lessonCopy: { flex: 1, gap: spacing.xs },
  goalCard: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  scheduleCard: { gap: spacing.md },
  dayGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  dayChip: { flexGrow: 1, flexBasis: '22%', minWidth: 64, borderWidth: 1, borderRadius: radius.md, padding: spacing.sm, alignItems: 'center', gap: spacing.xs },
  footerActions: { gap: spacing.sm },
});
