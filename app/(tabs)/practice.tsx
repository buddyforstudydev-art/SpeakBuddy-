import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function PracticeScreen() {
  const { colors } = useSpeakBuddyTheme();

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="caption" muted>YOUR SPEAKING SPACE</AppText>
        <AppText variant="h1">Practice with purpose.</AppText>
        <AppText muted>Build confidence with short, everyday conversations.</AppText>
      </View>

      <StatePanel
        state="notice"
        title="Conversation preview only"
        description="The on-device speech and AI conversation engines are not connected in this build. These activities use fixed text examples and never open your microphone."
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open Free Talk text preview"
        onPress={() => router.push('/practice/free-talk')}
        style={({ pressed }) => [
          styles.modeCard,
          { backgroundColor: colors.glass, borderColor: colors.border, opacity: pressed ? 0.82 : 1 },
        ]}
      >
        <View style={styles.modeTop}>
          <View style={[styles.modeIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="chatbubble-ellipses-outline" size={25} color={colors.violet} />
          </View>
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>OPEN PRACTICE</AppText>
        </View>
        <AppText variant="h2">Free Talk</AppText>
        <AppText muted>Explore an everyday topic and see an example of how a short conversation can flow.</AppText>
        <View style={styles.ctaRow}>
          <AppText variant="bodySmall" style={{ color: colors.gold, fontWeight: '700' }}>Explore Free Talk</AppText>
          <Ionicons name="arrow-forward" size={18} color={colors.gold} />
        </View>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Explore role-play scenarios"
        onPress={() => router.push('/practice/role-play')}
        style={({ pressed }) => [
          styles.modeCard,
          { backgroundColor: colors.glass, borderColor: colors.border, opacity: pressed ? 0.82 : 1 },
        ]}
      >
        <View style={styles.modeTop}>
          <View style={[styles.modeIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="people-outline" size={25} color={colors.gold} />
          </View>
          <AppText variant="caption" muted>SCENARIO PRACTICE</AppText>
        </View>
        <AppText variant="h2">Role-play</AppText>
        <AppText muted>Practise useful situations like ordering a drink, asking for directions or introducing yourself.</AppText>
        <View style={styles.ctaRow}>
          <AppText variant="bodySmall" style={{ color: colors.gold, fontWeight: '700' }}>Browse scenarios</AppText>
          <Ionicons name="arrow-forward" size={18} color={colors.gold} />
        </View>
      </Pressable>

      <GlassCard style={styles.tipCard}>
        <View style={styles.tipHeader}>
          <Ionicons name="bulb-outline" size={20} color={colors.gold} />
          <AppText variant="h3">A small practice tip</AppText>
        </View>
        <AppText muted>Start with one clear sentence. You can add more detail as you become comfortable.</AppText>
      </GlassCard>

      <PrimaryButton label="Return to Today" variant="secondary" onPress={() => router.navigate('/(tabs)/learn')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  modeCard: { borderWidth: 1, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.md },
  modeTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modeIcon: { width: 52, height: 52, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  ctaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  tipCard: { gap: spacing.sm },
  tipHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
