import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { AppBottomSheet } from '@/components/AppBottomSheet';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProfileValueRow } from '@/components/ProfileValueRow';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import { getPackAvailability, type LearnerPackAvailability } from '@/application/packAvailability';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

type PackFilter = 'all' | 'included' | 'unavailable';
const packRecords = getPackAvailability();

const blockerCopy: Record<string, string> = {
  'production-content-registry-not-integrated': 'The production lesson catalogue and pack registry are not connected.',
  'not-connected-to-learner-app': 'The speech runtime is not connected to the learner app.',
  'exact-artifact-metadata-not-pinned': 'Model files, versions, sizes and SHA-256 hashes are not pinned.',
  'redistribution-review-pending': 'Model and voice redistribution permissions still need review.',
};

function getStatusLabel(pack: LearnerPackAvailability) {
  if (pack.state === 'bundled-preview') return 'BUNDLED PREVIEW';
  return pack.state === 'blocked' ? 'BLOCKED' : 'NOT INTEGRATED';
}

function getPackIcon(pack: LearnerPackAvailability): keyof typeof Ionicons.glyphMap {
  if (pack.id === 'preview-content') return 'phone-portrait-outline';
  if (pack.id === 'production-lessons') return 'book-outline';
  return 'hardware-chip-outline';
}

export default function PackManagerScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [filter, setFilter] = useState<PackFilter>('all');
  const [query, setQuery] = useState('');
  const [selectedPack, setSelectedPack] = useState<LearnerPackAvailability | null>(null);

  const visiblePacks = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return packRecords.filter((pack) => {
      const matchesFilter = filter === 'all' ||
        (filter === 'included' ? pack.state === 'bundled-preview' : pack.state !== 'bundled-preview');
      const matchesQuery = !normalized ||
        [pack.title, pack.details, ...pack.blockers].join(' ').toLocaleLowerCase().includes(normalized);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

  return (
    <Screen testID="pack-manager">
      <PrimaryButton size="compact" label="Back" variant="ghost" onPress={() => router.back()} accessibilityLabel="Go back to the previous screen" />
      <ScreenHeader eyebrow="OFFLINE CONTENT" title="Pack Manager" description="Review content and model-pack availability on this device." />

      <GlassCard variant="soft" style={styles.summaryCard}>
        <View style={[styles.summaryIcon, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="phone-portrait-outline" size={23} color={colors.gold} />
        </View>
        <View style={styles.summaryCopy}>
          <AppText variant="h3">Your sample content is on this device</AppText>
          <AppText variant="bodySmall" muted>Included examples are bundled with the app. They are not separate downloadable packs.</AppText>
        </View>
      </GlassCard>

      <View style={styles.filterSection}>
        <AppText variant="caption" muted>PACK CATALOGUE</AppText>
        <View style={styles.filters} accessibilityRole="radiogroup" accessibilityLabel="Pack category filter">
          {([
            { value: 'all', label: 'All packs' },
            { value: 'included', label: 'Included' },
            { value: 'unavailable', label: 'Unavailable' },
          ] as const).map((item) => {
            const selected = filter === item.value;
            return (
              <Pressable
                key={item.value}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={item.label}
                onPress={() => setFilter(item.value)}
                style={[styles.filterChip, { backgroundColor: selected ? colors.glassStrong : colors.glass, borderColor: selected ? colors.violet : colors.border }]}
              >
                <AppText variant="bodySmall" style={{ color: selected ? colors.violet : colors.text, fontWeight: selected ? '700' : '500' }}>{item.label}</AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={[styles.searchBox, { borderColor: colors.border, backgroundColor: colors.raised }]}>
        <Ionicons name="search-outline" size={19} color={colors.tertiary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search content and model packs"
          placeholderTextColor={colors.tertiary}
          accessibilityLabel="Search packs"
          returnKeyType="search"
          style={[styles.searchInput, { color: colors.text }]}
        />
        {query ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear pack search" onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={19} color={colors.tertiary} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.section}>
        <SectionHeader title="Content availability" description="Select a pack to view its current status and requirements." />
        {visiblePacks.map((pack) => {
          const bundled = pack.state === 'bundled-preview';
          const blocked = pack.state === 'blocked';
          const statusColor = bundled ? colors.success : blocked ? colors.warning : colors.tertiary;
          return (
            <Pressable
              key={pack.id}
              accessibilityRole="button"
              accessibilityLabel={'View details for ' + pack.title}
              accessibilityHint="Opens current availability and requirements."
              onPress={() => setSelectedPack(pack)}
              style={({ pressed }) => ({ opacity: pressed ? 0.84 : 1 })}
            >
              <GlassCard style={styles.packCard}>
                <View style={styles.packHeader}>
                  <View style={[styles.packIcon, { backgroundColor: colors.glassStrong }]}>
                    <Ionicons name={getPackIcon(pack)} size={22} color={bundled ? colors.gold : colors.tertiary} />
                  </View>
                  <View style={styles.packTitle}>
                    <AppText variant="h3">{pack.title}</AppText>
                    <View style={[styles.statusPill, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
                      <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                      <AppText variant="caption" style={{ color: statusColor, fontWeight: '700' }}>{getStatusLabel(pack)}</AppText>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={19} color={colors.tertiary} />
                </View>
                <AppText variant="bodySmall" muted>{pack.details}</AppText>
                <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
                  <AppText variant="caption" muted>{bundled ? 'Available in this build' : 'Requires setup and verification'}</AppText>
                  <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>View details</AppText>
                </View>
              </GlassCard>
            </Pressable>
          );
        })}
        {visiblePacks.length === 0 ? (
          <StatePanel state="empty" title="No packs match your search" description="Try another search term or show all pack categories." actionLabel="Clear filters" onAction={() => { setQuery(''); setFilter('all'); }} />
        ) : null}
      </View>

      <StatePanel
        state="notice"
        title="Installation is not connected"
        description="Download, pause, resume and remove actions remain unavailable until a verified pack registry, exact artifact metadata, licence review and Android installation checks are complete."
      />

      <GlassCard style={styles.releaseCard}>
        <AppText variant="h3">Before a pack can be released</AppText>
        {[
          'Source, licence and redistribution rights are reviewed.',
          'File version, size and SHA-256 integrity metadata are verified.',
          'Android compatibility and atomic installation pass device checks.',
        ].map((item) => (
          <View key={item} style={styles.releaseRow}>
            <Ionicons name="shield-checkmark-outline" size={19} color={colors.info} />
            <AppText variant="bodySmall" muted style={styles.flex}>{item}</AppText>
          </View>
        ))}
      </GlassCard>

      <AppBottomSheet
        visible={selectedPack !== null}
        title={selectedPack?.title ?? 'Pack details'}
        description={selectedPack ? getStatusLabel(selectedPack) : undefined}
        onClose={() => setSelectedPack(null)}
      >
        {selectedPack ? (
          <>
            <GlassCard variant="soft" style={styles.detailCard}>
              <AppText variant="caption" muted>AVAILABILITY</AppText>
              <AppText variant="bodyLarge">{selectedPack.details}</AppText>
              <ProfileValueRow label="Installation" value={selectedPack.canInstall ? 'Available' : 'Not available in this build'} />
              <ProfileValueRow label="Removal" value={selectedPack.canRemove ? 'Available' : 'Not available in this build'} />
            </GlassCard>
            {selectedPack.blockers.length > 0 ? (
              <GlassCard style={styles.detailCard}>
                <AppText variant="h3">Requirements still open</AppText>
                {selectedPack.blockers.map((blocker) => (
                  <View key={blocker} style={styles.releaseRow}>
                    <Ionicons name="alert-circle-outline" size={18} color={colors.warning} />
                    <AppText variant="bodySmall" muted style={styles.flex}>{blockerCopy[blocker] ?? blocker.replaceAll('-', ' ')}</AppText>
                  </View>
                ))}
              </GlassCard>
            ) : (
              <GlassCard style={styles.detailCard}>
                <AppText variant="h3">What you can use now</AppText>
                <AppText variant="bodySmall" muted>Sample lessons and vocabulary examples are already bundled in this app build.</AppText>
              </GlassCard>
            )}
            {selectedPack.id === 'preview-content' ? (
              <PrimaryButton label="Explore sample content" onPress={() => { setSelectedPack(null); router.replace('/(tabs)/learn'); }} />
            ) : (
              <PrimaryButton label="Installation unavailable" disabled onPress={() => undefined} />
            )}
            <PrimaryButton variant="secondary" label="Close details" onPress={() => setSelectedPack(null)} />
          </>
        ) : null}
      </AppBottomSheet>

      <PrimaryButton label="Return to Settings" variant="secondary" onPress={() => router.replace('/settings')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  summaryIcon: { width: 48, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  summaryCopy: { flex: 1, gap: spacing.xs },
  filterSection: { gap: spacing.sm },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  filterChip: { minHeight: 40, borderWidth: 1, borderRadius: radius.pill, justifyContent: 'center', paddingHorizontal: spacing.md },
  searchBox: { minHeight: 52, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  searchInput: { flex: 1, minHeight: 48, fontSize: 16 },
  section: { gap: spacing.md },
  packCard: { gap: spacing.md, padding: spacing.xl },
  packHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  packIcon: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  packTitle: { flex: 1, gap: spacing.xs },
  statusPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: spacing.xs, borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  statusDot: { width: 7, height: 7, borderRadius: radius.pill },
  cardFooter: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, paddingTop: spacing.xs, borderTopWidth: StyleSheet.hairlineWidth },
  flex: { flex: 1 },
  releaseCard: { gap: spacing.md },
  releaseRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  detailCard: { gap: spacing.md },
});