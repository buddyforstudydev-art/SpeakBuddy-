import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getPracticeScenarioPreviews } from '@/application/practicePreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function RolePlayPreviewScreen() {
  const { colors } = useSpeakBuddyTheme();
  const scenarios = getPracticeScenarioPreviews('role-play');

  return (
    <Screen>
      <PrimaryButton
        size="compact"
        label="Back to Practice"
        variant="ghost"
        onPress={() => router.back()}
        accessibilityLabel="Go back to Practice"
      />

      <ScreenHeader
        eyebrow="ROLE-PLAY · SCENARIO PREVIEW"
        title="Practise a real-life moment."
        description="Choose a situation, understand your goal and explore a fixed example exchange."
      />

      <View style={[styles.notice, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
        <Ionicons name="book-outline" size={18} color={colors.violet} />
        <AppText variant="bodySmall" muted>
          These are written examples, not live AI role-play. Your speech is not recorded or assessed.
        </AppText>
      </View>

      <View style={styles.scenarioList}>
        {scenarios.map((scenario, index) => (
          <Pressable
            key={scenario.id}
            accessibilityRole="button"
            accessibilityLabel={`Preview scenario: ${scenario.title}`}
            onPress={() => router.push(`/practice/session?mode=role-play&scenarioId=${scenario.id}`)}
            style={({ pressed }) => [
              styles.scenarioPressable,
              { opacity: pressed ? 0.84 : 1 },
            ]}
          >
            <GlassCard variant={index === 0 ? 'raised' : 'default'} style={styles.scenarioCard}>
              <View style={styles.scenarioTop}>
                <View style={[styles.scenarioIcon, { backgroundColor: colors.glassStrong }]}>
                  <Ionicons name="people-outline" size={21} color={colors.gold} />
                </View>
                <View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}>
                  <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>TEXT PREVIEW</AppText>
                </View>
              </View>

              <AppText variant="caption" muted>SCENARIO {String(index + 1).padStart(2, '0')}</AppText>
              <AppText variant="h3">{scenario.title}</AppText>
              <View style={styles.settingRow}>
                <Ionicons name="location-outline" size={15} color={colors.secondary} />
                <AppText variant="bodySmall" muted>{scenario.setting}</AppText>
              </View>
              <AppText>{scenario.objective}</AppText>

              <View style={[styles.openRow, { borderTopColor: colors.border }]}>
                <AppText variant="bodySmall" style={{ color: colors.gold, fontWeight: '700' }}>Explore example conversation</AppText>
                <Ionicons name="arrow-forward" size={17} color={colors.gold} />
              </View>
            </GlassCard>
          </Pressable>
        ))}
      </View>

      {scenarios.length === 0 ? (
        <StatePanel
          state="empty"
          title="No scenarios are available"
          description="Return to Practice and choose another sample activity."
          actionLabel="Back to Practice"
          onAction={() => router.replace('/(tabs)/practice')}
        />
      ) : null}

      <PrimaryButton label="Return to Practice" variant="secondary" onPress={() => router.replace('/(tabs)/practice')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, borderWidth: 1, borderRadius: radius.md, padding: spacing.md },
  scenarioList: { gap: spacing.md },
  scenarioPressable: { borderRadius: radius.xl },
  scenarioCard: { gap: spacing.md, padding: spacing.xl },
  scenarioTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  scenarioIcon: { width: 46, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  previewTag: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  openRow: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
