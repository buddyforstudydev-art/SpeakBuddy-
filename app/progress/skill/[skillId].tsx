import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { getSkillEvidenceStatusPreview } from '@/application/progressPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

export default function SkillDetailScreen() {
  const { skillId } = useLocalSearchParams<{ skillId: string }>();
  const { colors } = useSpeakBuddyTheme();
  const skill = getSkillEvidenceStatusPreview(skillId);

  if (!skill) {
    return (
      <Screen>
        <StatePanel
          state="empty"
          title="This skill is unavailable"
          description="The selected skill does not exist in the current skill registry."
          actionLabel="Back to Progress"
          onAction={() => router.replace('/(tabs)/progress')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <PrimaryButton label="Back to Progress" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back to Progress" />
        <AppText variant="caption" muted>SKILL DETAIL</AppText>
        <AppText variant="h1">{skill.name}</AppText>
        <AppText muted>{skill.description}</AppText>
      </View>

      <GlassCard>
        <View style={[styles.statusIcon, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="analytics-outline" size={24} color={colors.gold} />
        </View>
        <AppText variant="caption" style={{ color: colors.tertiary, fontWeight: '700' }}>NOT YET MEASURED</AppText>
        <AppText variant="h3">There is not enough evidence yet.</AppText>
        <AppText muted>
          A skill insight will appear after relevant lessons or validated practice attempts are completed. No percentage or proficiency level is estimated here.
        </AppText>
      </GlassCard>

      <StatePanel
        state="notice"
        title="Keep practising"
        description="Sample lesson and practice screens are available to explore, but their interactions do not create verified progress records."
      />
      <PrimaryButton label="Explore a sample lesson" onPress={() => router.push('/lesson/intro-basics')} />
      <PrimaryButton label="Open Practice" variant="secondary" onPress={() => router.navigate('/(tabs)/practice')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  statusIcon: { width: 52, height: 52, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
