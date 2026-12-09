import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PracticeCategoryCard } from '@/components/PracticeCategoryCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

export default function PracticeScreen() {
  const { colors, mode } = useSpeakBuddyTheme();
  const heroTextColor = mode === 'light' ? '#FFFFFF' : '#0A0C12';
  const heroMutedColor = mode === 'light' ? '#F3F0FF' : '#19142F';

  return (
    <Screen>
      <ScreenHeader
        eyebrow="YOUR PRACTICE SPACE"
        title="Practice with purpose."
        description="Choose one small activity and build confidence through regular use."
      />

      <GlassCard
        variant="raised"
        style={{ ...styles.practiceHero, backgroundColor: colors.violet, borderColor: colors.violet }}
      >
        <View style={styles.heroTop}>
          <View style={styles.heroCopy}>
            <AppText variant="caption" style={{ color: heroTextColor, fontWeight: '700' }}>START WITH A CONVERSATION</AppText>
            <AppText variant="h2" style={{ color: heroTextColor }}>Your voice, your pace.</AppText>
            <AppText variant="bodySmall" style={{ color: heroMutedColor }}>
              Begin with a guided text preview. Build confidence before moving into more challenging situations.
            </AppText>
          </View>
          <View style={[styles.heroIcon, { backgroundColor: colors.goldSurface }]}>
            <Ionicons name="chatbubbles-outline" size={27} color={colors.onAccent} />
          </View>
        </View>
        <PrimaryButton
          size="large"
          label="Start Free Talk"
          onPress={() => router.push('/practice/free-talk')}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Explore real-life role-plays"
          accessibilityHint="Opens scripted role-play scenario previews."
          onPress={() => router.push('/practice/role-play')}
          style={({ pressed }) => [
            styles.secondaryHeroAction,
            { backgroundColor: colors.glassStrong, borderColor: colors.border, opacity: pressed ? 0.82 : 1 },
          ]}
        >
          <AppText variant="bodySmall" style={{ color: heroTextColor, fontWeight: '700' }}>
            Explore real-life role-plays
          </AppText>
          <Ionicons name="arrow-forward" size={18} color={heroTextColor} />
        </Pressable>
        <AppText variant="caption" style={{ color: heroMutedColor }}>
          Text-only preview · No microphone or live AI is connected
        </AppText>
      </GlassCard>

      <View style={styles.section}>
        <SectionHeader
          title="Speak with confidence"
          description="Two ways to explore everyday conversation."
        />
        <PracticeCategoryCard
          title="Free Talk"
          eyebrow="OPEN CONVERSATION"
          description="Start with a familiar topic and explore a short example exchange."
          accessibilityLabel="Open Free Talk text preview"
          icon="chatbubble-ellipses-outline"
          availability="preview"
          onPress={() => router.push('/practice/free-talk')}
        />
        <PracticeCategoryCard
          title="Role-play"
          eyebrow="REAL-LIFE SITUATIONS"
          description="Choose a setting and explore a fixed example conversation."
          accessibilityLabel="Open role-play scenario previews"
          icon="people-outline"
          availability="preview"
          onPress={() => router.push('/practice/role-play')}
        />
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Build your language skills"
          description="Short focused activities support clearer conversations."
        />
        <PracticeCategoryCard
          title="Grammar in Use"
          eyebrow="SENTENCE BUILDING"
          description="Try a short Grammar in Use sample, then open the connected patterns used in a Language World mission."
          accessibilityLabel="Open Grammar in Use sample exercises"
          icon="reader-outline"
          availability="preview"
          onPress={() => router.push('/practice/grammar')}
        />
        <PracticeCategoryCard
          title="Listening"
          eyebrow="UNDERSTAND SPOKEN ENGLISH"
          description="Reviewed offline audio lessons are not included in this build yet."
          accessibilityLabel="View listening practice availability"
          icon="headset-outline"
          availability="not-connected"
          onPress={() => router.push('/practice/listening')}
        />
        <PracticeCategoryCard
          title="Pronunciation"
          eyebrow="WORD-LEVEL CLARITY"
          description="Validated speech recognition and pronunciation feedback are not connected yet."
          accessibilityLabel="View pronunciation practice availability"
          icon="mic-outline"
          availability="not-connected"
          onPress={() => router.push('/practice/pronunciation')}
        />
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Explore advanced speaking formats"
          description="Preview the planned Phase 2 learning experiences. These are text-only scripted UI prototypes, not live AI sessions."
        />
        <PracticeCategoryCard
          title="Debate"
          eyebrow="BUILD AND DEFEND AN ARGUMENT"
          description="Explore a structured debate flow with an opening response, counterargument and closing statement."
          accessibilityLabel="Open the scripted Phase 2 Debate interface preview"
          icon="chatbubbles-outline"
          availability="preview"
          onPress={() => router.push('/practice/debate')}
        />
        <PracticeCategoryCard
          title="Group Discussion"
          eyebrow="SHARE AND BUILD ON IDEAS"
          description="Explore sequential discussion turns with three clearly labelled simulated participant roles."
          accessibilityLabel="Open the scripted Phase 2 Group Discussion interface preview"
          icon="people-circle-outline"
          availability="preview"
          onPress={() => router.push('/practice/group-discussion')}
        />
      </View>

      <GlassCard variant="soft" style={styles.noteCard}>
        <View style={styles.noteHeading}>
          <Ionicons name="shield-checkmark-outline" size={19} color={colors.info} />
          <AppText variant="h3">Private sample practice</AppText>
        </View>
        <AppText variant="bodySmall" muted>
          Conversation examples are scripted. This screen does not open the microphone, play audio or connect to a live AI tutor.
        </AppText>
      </GlassCard>

      <PrimaryButton label="Open contextual Grammar in Use" variant="secondary" onPress={() => router.push('/language/mission/meet-someone-new/grammar')} />
      <PrimaryButton label="Explore Words + Grammar in Context" variant="secondary" onPress={() => router.push('/language')} />
      <PrimaryButton label="Return to Today" variant="secondary" onPress={() => router.navigate('/(tabs)/learn')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  practiceHero: { gap: spacing.md, padding: spacing.xl },
  secondaryHeroAction: { minHeight: 52, borderWidth: 1, borderRadius: 14, paddingHorizontal: spacing.xl, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  heroCopy: { flex: 1, gap: spacing.sm },
  heroIcon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  section: { gap: spacing.md },
  noteCard: { gap: spacing.sm },
  noteHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
