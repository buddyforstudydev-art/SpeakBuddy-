import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { getPracticeScenarioPreviews } from '@/application/practicePreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

export default function RolePlayPreviewScreen() {
  const { colors } = useSpeakBuddyTheme();
  const scenarios = getPracticeScenarioPreviews('role-play');

  return (
    <Screen>
      <View style={styles.header}>
        <PrimaryButton label="Back to Practice" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back to Practice" />
        <AppText variant="caption" muted>ROLE-PLAY · SCENARIO PREVIEW</AppText>
        <AppText variant="h1">Try a real-life situation.</AppText>
        <AppText muted>Choose a short scenario to explore a fixed sample conversation.</AppText>
      </View>

      <StatePanel
        state="notice"
        title="Fixed dialogue examples"
        description="These scenarios are written examples. They are not live AI role-play and they do not record or assess your speech."
      />

      {scenarios.map((scenario) => (
        <Pressable
          key={scenario.id}
          accessibilityRole="button"
          accessibilityLabel={`Preview scenario: ${scenario.title}`}
          onPress={() => router.push(`/practice/session?mode=role-play&scenarioId=${scenario.id}`)}
          style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        >
          <GlassCard>
            <View style={styles.cardTop}>
              <View style={[styles.icon, { backgroundColor: colors.glassStrong }]}>
                <Ionicons name="people-outline" size={21} color={colors.gold} />
              </View>
              <AppText variant="caption" muted>TEXT PREVIEW</AppText>
            </View>
            <AppText variant="h3">{scenario.title}</AppText>
            <AppText variant="bodySmall" muted>{scenario.setting}</AppText>
            <AppText>{scenario.objective}</AppText>
            <View style={styles.openRow}>
              <AppText variant="bodySmall" style={{ color: colors.gold, fontWeight: '700' }}>Preview conversation</AppText>
              <Ionicons name="arrow-forward" size={17} color={colors.gold} />
            </View>
          </GlassCard>
        </Pressable>
      ))}

      <PrimaryButton label="Return to Practice" variant="secondary" onPress={() => router.replace('/(tabs)/practice')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  icon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  openRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
