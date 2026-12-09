import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLearningPathPreview } from '@/application/learningPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function LearningPathScreen() {
  const { colors, mode } = useSpeakBuddyTheme();
  const heroTextColor = mode === 'light' ? '#FFFFFF' : '#0A0C12';
  const heroMutedColor = mode === 'light' ? '#F3F0FF' : '#19142F';
  const weeks = getLearningPathPreview();
  const [selectedWeek, setSelectedWeek] = useState(1);
  const week = weeks.find((item) => item.number === selectedWeek) ?? weeks[0];

  return (
    <Screen>
      <PrimaryButton label="Back to Today" size="compact" variant="ghost" onPress={() => router.replace('/(tabs)/learn')} />
      <ScreenHeader
        eyebrow="YOUR LEARNING PATH · SAMPLE"
        title="Build confidence step by step."
        description="Explore the four-week starter outline. A personalized plan will use reviewed curriculum and valid learning evidence when those services are available."
      />

      <GlassCard
        variant="raised"
        style={{ ...styles.pathHero, backgroundColor: colors.violet, borderColor: colors.violet }}
      >
        <View style={styles.pathHeroTop}>
          <View style={styles.pathHeroCopy}>
            <AppText variant="caption" style={{ color: heroTextColor, fontWeight: '700' }}>YOUR FOUR-WEEK STARTER JOURNEY</AppText>
            <AppText variant="h2" style={{ color: heroTextColor }}>Four weeks. One small step at a time.</AppText>
            <AppText variant="bodySmall" style={{ color: heroMutedColor }}>
              A visual outline for building everyday conversation confidence. This is a sample, not an assessed personal plan.
            </AppText>
          </View>
          <View style={[styles.pathHeroIcon, { backgroundColor: colors.goldSurface }]}>
            <Ionicons name="map-outline" size={29} color={colors.onAccent} />
          </View>
        </View>
        <View style={styles.pathHeroWeeks}>
          {weeks.map((item) => (
            <View key={item.number} style={styles.pathHeroWeek}>
              <View style={[styles.pathHeroWeekNumber, { backgroundColor: colors.goldSurface }]}>
                <AppText variant="caption" style={{ color: colors.onAccent, fontWeight: '800' }}>
                  {String(item.number).padStart(2, '0')}
                </AppText>
              </View>
              <AppText variant="caption" style={{ color: heroTextColor, fontWeight: '700' }}>WEEK {item.number}</AppText>
            </View>
          ))}
        </View>
      </GlassCard>

      <StatePanel
        state="notice"
        title="Sample curriculum outline"
        description="This is demonstration content, not a plan generated from your speaking assessment. No CEFR level or lesson completion is inferred here."
      />

      <View accessibilityRole="tablist" accessibilityLabel="Learning path weeks" style={styles.weekPicker}>
        {weeks.map((item) => {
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

      <GlassCard variant="raised" style={styles.weekCard}>
        <View style={styles.weekHeading}>
          <View style={[styles.weekNumber, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
            <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>
              {String(week.number).padStart(2, '0')}
            </AppText>
          </View>
          <View style={styles.weekCopy}>
            <AppText variant="caption" muted>WEEK {week.number} · {week.lessons.length} SAMPLE TOPICS</AppText>
            <AppText variant="h2">{week.title}</AppText>
            <AppText muted>{week.focus}</AppText>
          </View>
        </View>
        <AppText variant="bodySmall" muted>{week.rationale}</AppText>
        <View style={styles.lessonList}>
          {week.lessons.map((lesson, index) => {
            const available = lesson.availability === 'preview-available';
            const last = index === week.lessons.length - 1;
            return (
              <View key={lesson.id} style={styles.lessonRow}>
                <View style={styles.timelineRail}>
                  {!last ? <View style={[styles.connector, { backgroundColor: colors.border }]} /> : null}
                  <View style={[
                    styles.lessonNode,
                    {
                      backgroundColor: colors.glassStrong,
                      borderColor: available ? colors.gold : colors.border,
                    },
                  ]}>
                    {available ? (
                      <Ionicons name="play" size={12} color={colors.gold} />
                    ) : (
                      <AppText variant="caption" muted>{index + 1}</AppText>
                    )}
                  </View>
                </View>

                <View style={[styles.lessonCopy, { borderBottomColor: colors.border }]}>
                  <AppText variant="h3">{lesson.title}</AppText>
                  <View style={styles.metaRow}>
                    <AppText variant="bodySmall" muted>{lesson.skill}</AppText>
                    <View style={[styles.metaDot, { backgroundColor: colors.tertiary }]} />
                    <AppText variant="bodySmall" muted>{lesson.durationMinutes} min</AppText>
                  </View>
                  <AppText variant="caption" muted>WHY THIS LESSON</AppText>
                  <AppText variant="bodySmall" muted>{lesson.recommendationReason}</AppText>

                  {available ? (
                    <View style={styles.availability}>
                      <View style={[styles.availabilityDot, { backgroundColor: colors.success }]} />
                      <AppText variant="caption" style={{ color: colors.success, fontWeight: '600' }}>SAMPLE CONTENT AVAILABLE</AppText>
                    </View>
                  ) : (
                    <View style={styles.availability}>
                      <Ionicons name="lock-closed-outline" size={13} color={colors.tertiary} />
                      <AppText variant="caption" muted>CONTENT NOT INCLUDED IN THIS PREVIEW</AppText>
                    </View>
                  )}

                  {available ? (
                    <PrimaryButton
                      size="compact"
                      variant="secondary"
                      label="Open sample lesson"
                      onPress={() => router.push(`/lesson/${lesson.id}`)}
                    />
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      </GlassCard>

      <View style={styles.footerActions}>
        <PrimaryButton label="View plan and schedule preview" onPress={() => router.push('/plan')} />
        <PrimaryButton label="Weekly review" variant="secondary" onPress={() => router.push('/weekly-review')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pathHero: { gap: spacing.section, padding: spacing.xl },
  pathHeroTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  pathHeroCopy: { flex: 1, gap: spacing.sm },
  pathHeroIcon: { width: 60, height: 60, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  pathHeroWeeks: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  pathHeroWeek: { flex: 1, alignItems: 'center', gap: spacing.xs },
  pathHeroWeekNumber: { width: 38, height: 38, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  weekPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  weekTab: { flexGrow: 1, flexBasis: '44%', minWidth: 132, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  weekCard: { gap: spacing.section },
  weekHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  weekNumber: { width: 44, height: 44, borderRadius: radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  weekCopy: { flex: 1, gap: spacing.xs },
  lessonList: { gap: spacing.md },
  lessonRow: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.md },
  timelineRail: { width: 30, alignItems: 'center', position: 'relative' },
  connector: { position: 'absolute', top: 29, bottom: -spacing.md, width: 2, borderRadius: radius.pill },
  lessonNode: { width: 28, height: 28, borderRadius: radius.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  lessonCopy: { flex: 1, gap: spacing.xs, paddingBottom: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  metaDot: { width: 3, height: 3, borderRadius: radius.pill },
  availabilityDot: { width: 6, height: 6, borderRadius: radius.pill },
  availability: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  footerActions: { gap: spacing.sm },
});
