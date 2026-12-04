import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PracticeCategoryCard } from '@/components/PracticeCategoryCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { spacing } from '@/design-system/tokens';
import { useSpeakBuddyTheme } from '@/design-system/theme';

export default function PracticeScreen() {
  const { colors } = useSpeakBuddyTheme();

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="caption" muted>YOUR PRACTICE SPACE</AppText>
        <AppText variant="h1">Practice with purpose.</AppText>
        <AppText muted>Build everyday English through words, grammar, listening and speaking.</AppText>
      </View>

      <StatePanel
        state="notice"
        title="Some practice tools are still being connected"
        description="Grammar has a short sample exercise. Listening audio and the validated word-level speech checker are not connected yet. No microphone is opened from this screen."
      />

      <View style={styles.section}>
        <SectionHeader
          title="Speaking"
          description="Explore short conversation formats."
        />
        <PracticeCategoryCard
          title="Free Talk"
          eyebrow="EVERYDAY CONVERSATION"
          description="Explore a familiar topic and see how a short conversation can flow."
          accessibilityLabel="Open Free Talk text preview"
          icon="chatbubble-ellipses-outline"
          availability="preview"
          onPress={() => router.push('/practice/free-talk')}
        />
        <PracticeCategoryCard
          title="Role-play"
          eyebrow="REAL-LIFE SCENARIOS"
          description="Explore written examples for common situations such as ordering a drink or asking for directions."
          accessibilityLabel="Open role-play scenario previews"
          icon="people-outline"
          availability="preview"
          onPress={() => router.push('/practice/role-play')}
        />
      </View>

      <View style={styles.section}>
        <SectionHeader
          title="Build your language skills"
          description="Short focused practice supports stronger conversations."
        />
        <PracticeCategoryCard
          title="Grammar in Use"
          eyebrow="SENTENCE BUILDING"
          description="Try a few sample questions and see a simple explanation for each answer."
          accessibilityLabel="Open Grammar in Use sample exercises"
          icon="reader-outline"
          availability="preview"
          onPress={() => router.push('/practice/grammar')}
        />
        <PracticeCategoryCard
          title="Listening"
          eyebrow="UNDERSTAND SPOKEN ENGLISH"
          description="Audio-based listening lessons will appear when reviewed offline audio content is available."
          accessibilityLabel="View listening practice availability"
          icon="headset-outline"
          availability="not-connected"
          onPress={() => router.push('/practice/listening')}
        />
        <PracticeCategoryCard
          title="Pronunciation"
          eyebrow="CLEAR WORD-LEVEL SPEECH"
          description="Word-level feedback needs the approved speech-recognition runtime and evaluated confidence data."
          accessibilityLabel="View pronunciation practice availability"
          icon="mic-outline"
          availability="not-connected"
          onPress={() => router.push('/practice/pronunciation')}
        />
      </View>

      <GlassCard style={styles.tipCard}>
        <View style={styles.tipHeader}>
          <Ionicons name="bulb-outline" size={20} color={colors.gold} />
          <AppText variant="h3">A small practice tip</AppText>
        </View>
        <AppText muted>Start with one clear sentence. Add more detail as you become comfortable.</AppText>
      </GlassCard>

      <PrimaryButton label="Return to Today" variant="secondary" onPress={() => router.navigate('/(tabs)/learn')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  section: { gap: spacing.md },
  tipCard: { gap: spacing.sm },
  tipHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
