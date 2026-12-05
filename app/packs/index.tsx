import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProfileValueRow } from '@/components/ProfileValueRow';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { getPackAvailability } from '@/application/packAvailability';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

const blockerCopy: Record<string, string> = {
  'production-content-registry-not-integrated': 'The production lesson catalogue and pack registry are not connected.',
  'not-connected-to-learner-app': 'The speech runtime is not connected to the learner app.',
  'exact-artifact-metadata-not-pinned': 'Model files, versions, sizes and SHA-256 hashes are not pinned.',
  'redistribution-review-pending': 'Model and voice redistribution permissions still need review.',
};

export default function PackManagerScreen() {
  const { colors } = useSpeakBuddyTheme();
  const packs = getPackAvailability();

  return (
    <Screen>
      <PrimaryButton
        size="compact"
        label="Back"
        variant="ghost"
        onPress={() => router.back()}
        accessibilityLabel="Go back to the previous screen"
      />

      <ScreenHeader
        eyebrow="OFFLINE CONTENT"
        title="Pack Manager"
        description="See what is included in this build and what is needed before more content can be installed."
      />

      <GlassCard variant="soft" style={styles.summaryCard}>
        <View style={[styles.summaryIcon, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="phone-portrait-outline" size={23} color={colors.gold} />
        </View>
        <View style={styles.summaryCopy}>
          <AppText variant="h3">Your sample content is on this device</AppText>
          <AppText variant="bodySmall" muted>
            The included examples work as part of the app. They are not a separate downloadable pack.
          </AppText>
        </View>
      </GlassCard>

      <View style={styles.section}>
        <SectionHeader
          title="Content availability"
          description="These are the pack states reported by this app build."
        />

        {packs.map((pack) => {
          const bundled = pack.state === 'bundled-preview';
          const blocked = pack.state === 'blocked';
          const statusLabel = bundled ? 'BUNDLED PREVIEW' : blocked ? 'BLOCKED' : 'NOT INTEGRATED';
          const statusColor = bundled ? colors.success : blocked ? colors.warning : colors.tertiary;
          const icon = pack.id === 'preview-content'
            ? 'phone-portrait-outline'
            : pack.id === 'production-lessons'
              ? 'book-outline'
              : 'hardware-chip-outline';

          return (
            <GlassCard key={pack.id} style={styles.packCard}>
              <View style={styles.packHeader}>
                <View style={[styles.packIcon, { backgroundColor: colors.glassStrong }]}>
                  <Ionicons name={icon} size={22} color={bundled ? colors.gold : colors.tertiary} />
                </View>
                <View style={styles.packTitle}>
                  <AppText variant="h3">{pack.title}</AppText>
                  <View style={[styles.statusPill, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
                    <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                    <AppText variant="caption" style={{ color: statusColor, fontWeight: '700' }}>
                      {statusLabel}
                    </AppText>
                  </View>
                </View>
              </View>

              <AppText muted>{pack.details}</AppText>

              <ProfileValueRow
                label="Learner action"
                value={bundled ? 'Use sample content in the app' : 'Not available in this build'}
              />

              {pack.blockers.length > 0 ? (
                <View style={styles.blockers}>
                  <AppText variant="bodySmall" style={{ fontWeight: '700' }}>What is still needed</AppText>
                  {pack.blockers.map((blocker) => (
                    <View key={blocker} style={styles.blockerRow}>
                      <Ionicons name="ellipse-outline" size={14} color={colors.tertiary} />
                      <AppText variant="bodySmall" muted style={styles.blockerText}>
                        {blockerCopy[blocker] ?? blocker.replaceAll('-', ' ')}
                      </AppText>
                    </View>
                  ))}
                </View>
              ) : null}
            </GlassCard>
          );
        })}
      </View>

      <StatePanel
        state="notice"
        title="Installation controls are not available"
        description="Download, pause, resume and remove actions will be enabled only after a verified pack registry, exact artifact metadata, licence review and Android installation checks are complete."
      />

      <GlassCard style={styles.releaseCard}>
        <AppText variant="h3">Before a pack can be released</AppText>
        <View style={styles.releaseRow}>
          <Ionicons name="shield-checkmark-outline" size={19} color={colors.info} />
          <AppText variant="bodySmall" muted style={styles.blockerText}>Source, licence and redistribution rights are reviewed.</AppText>
        </View>
        <View style={styles.releaseRow}>
          <Ionicons name="finger-print-outline" size={19} color={colors.info} />
          <AppText variant="bodySmall" muted style={styles.blockerText}>File version, size and SHA-256 integrity metadata are verified.</AppText>
        </View>
        <View style={styles.releaseRow}>
          <Ionicons name="phone-portrait-outline" size={19} color={colors.info} />
          <AppText variant="bodySmall" muted style={styles.blockerText}>Android compatibility and atomic installation pass device checks.</AppText>
        </View>
      </GlassCard>

      <PrimaryButton label="Return to Settings" variant="secondary" onPress={() => router.replace('/settings')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  summaryIcon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  summaryCopy: { flex: 1, gap: spacing.xs },
  section: { gap: spacing.md },
  packCard: { gap: spacing.md },
  packHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  packIcon: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  packTitle: { flex: 1, gap: spacing.xs },
  statusPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: spacing.xs, borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  statusDot: { width: 7, height: 7, borderRadius: radius.pill },
  blockers: { gap: spacing.sm, paddingTop: spacing.xs },
  blockerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  blockerText: { flex: 1 },
  releaseCard: { gap: spacing.md },
  releaseRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
});
