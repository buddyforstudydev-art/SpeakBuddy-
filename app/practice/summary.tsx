import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

export default function PracticeSummaryPreviewScreen() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const mode = params.mode === 'role-play' ? 'Role-play' : 'Free Talk';
  const { colors } = useSpeakBuddyTheme();

  return (
    <Screen>
      <View style={styles.header}>
        <View style={[styles.icon, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="chatbubbles-outline" size={28} color={colors.gold} />
        </View>
        <AppText variant="caption" muted>PRACTICE PREVIEW ENDED</AppText>
        <AppText variant="h1">You explored {mode}.</AppText>
        <AppText muted>Keep practising one short sentence at a time.</AppText>
      </View>

      <StatePanel
        state="notice"
        title="No session result was recorded"
        description="Your typed response was temporary. It was not saved, sent to an AI service or assessed. No proficiency or pronunciation score was created."
      />

      <GlassCard>
        <AppText variant="h3">What is available today</AppText>
        <AppText muted>• Text-only prompts and fixed examples</AppText>
        <AppText muted>• Free Talk and everyday role-play scenarios</AppText>
        <AppText muted>• No microphone use or generated AI replies</AppText>
      </GlassCard>

      <PrimaryButton label="Explore another practice" onPress={() => router.replace('/(tabs)/practice')} />
      <PrimaryButton label="Return to Today" variant="secondary" onPress={() => router.replace('/(tabs)/learn')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm, alignItems: 'flex-start' },
  icon: { width: 58, height: 58, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
