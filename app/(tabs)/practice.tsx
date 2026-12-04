import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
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
  const { colors } = useSpeakBuddyTheme();

  return (
    <Screen>
      <ScreenHeader
        eyebrow="YOUR PRACTICE SPACE"
        title="Practice with purpose."
        description="Choose one small activity and build confidence through regular use."
      />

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
          description="Try sample questions with simple explanations."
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

      <GlassCard variant="soft" style={styles.noteCard}>
        <View style={styles.noteHeading}>
          <Ionicons name="shield-checkmark-outline" size={19} color={colors.info} />
          <AppText variant="h3">Private sample practice</AppText>
        </View>
        <AppText variant="bodySmall" muted>
          Conversation examples are scripted. This screen does not open the microphone, play audio or connect to a live AI tutor.
        </AppText>
      </GlassCard>

      <PrimaryButton label="Return to Today" variant="secondary" onPress={() => router.navigate('/(tabs)/learn')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  noteCard: { gap: spacing.sm },
  noteHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
