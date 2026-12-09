import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getLanguageWorlds } from '@/application/languageLearning';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

export default function LanguageWorldsScreen() {
  const { colors } = useSpeakBuddyTheme();
  const worlds = getLanguageWorlds();

  return (
    <Screen testID="language-worlds">
      <ScreenHeader
        eyebrow="THE SPEAKBUDDY LEARNING METHOD"
        title="Learn language in context."
        description="Words, grammar, useful phrases and speaking are connected through real-life missions."
      />

      {worlds.length === 0 ? (
        <StatePanel state="empty" title="No learning worlds are available" description="No reviewed or preview world is installed in this build." />
      ) : worlds.map((world) => (
        <GlassCard key={world.id} variant="raised" style={styles.worldCard}>
          <View style={styles.topRow}>
            <View style={[styles.icon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="compass-outline" size={24} color={colors.gold} />
            </View>
            <View style={styles.titleCopy}>
              <AppText variant="caption" muted>{'WORLD ' + String(world.number).padStart(2, '0')}</AppText>
              <AppText variant="h2">{world.title}</AppText>
            </View>
            <View style={[styles.previewPill, { backgroundColor: colors.glassStrong }]}>
              <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>PREVIEW</AppText>
            </View>
          </View>
          <AppText muted>{world.subtitle}</AppText>
          <View style={[styles.outcome, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
            <AppText variant="caption" muted>COMMUNICATIVE OUTCOME</AppText>
            <AppText variant="bodyLarge">{world.outcome}</AppText>
          </View>
          <View style={styles.focusGrid}>
            {world.focusAreas.map((area) => (
              <View key={area.id} style={[styles.focus, { backgroundColor: colors.glass, borderColor: colors.border }]}>
                <AppText variant="bodySmall" style={{ fontWeight: '700' }}>{area.label}</AppText>
                <AppText variant="caption" muted>{area.summary}</AppText>
              </View>
            ))}
          </View>
          <PrimaryButton size="large" label="Explore this world" onPress={() => router.push('/language/' + world.id)} />
          <AppText variant="caption" muted>{world.note}</AppText>
        </GlassCard>
      ))}
      <GlassCard variant="soft" style={styles.coreNote}>
        <Ionicons name="book-outline" size={19} color={colors.info} />
        <View style={styles.noteCopy}>
          <AppText variant="h3">Core-3000 direction</AppText>
          <AppText variant="bodySmall" muted>The future vocabulary system is organised around useful word senses, forms, phrases and real communicative tasks. The final 3,000-word corpus and level distribution still require editorial and rights approval.</AppText>
        </View>
      </GlassCard>
      <PrimaryButton label="Back to Learn" variant="secondary" onPress={() => router.replace('/(tabs)/learn')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  worldCard: { gap: spacing.md },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  titleCopy: { flex: 1, gap: spacing.xs },
  previewPill: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  outcome: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  focusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  focus: { flexGrow: 1, flexBasis: '45%', minWidth: 140, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  coreNote: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  noteCopy: { flex: 1, gap: spacing.xs },
});
