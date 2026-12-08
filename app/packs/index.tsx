import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { AppBottomSheet } from '@/components/AppBottomSheet';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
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

type TransferDemoState =
  | 'queued' | 'preparing' | 'offline' | 'metered-confirmation' | 'waiting-for-wifi' | 'insufficient-storage'
  | 'downloading' | 'paused' | 'verifying' | 'installing' | 'installed' | 'failed' | 'cancelling' | 'cancelled';

type RemovalDemoState = 'confirming' | 'removed';

const transferDemoStates: Record<TransferDemoState, { title: string; description: string; icon: keyof typeof Ionicons.glyphMap }> = {
  queued: { title: 'Queued', description: 'A learner-started request waits in the single-transfer queue. No pack file is being changed.', icon: 'time-outline' },
  preparing: { title: 'Preparing', description: 'A real app would check the signed manifest, app compatibility, dependencies and available storage before transfer.', icon: 'construct-outline' },
  offline: { title: 'Offline · demo', description: 'This scripted state represents a missing connection. The app does not inspect connectivity or start a network request.', icon: 'wifi-outline' },
  'metered-confirmation': { title: 'Mobile-data confirmation', description: 'Mobile data is off by default. This choice applies to one transfer only and does not change a global setting.', icon: 'phone-portrait-outline' },
  'waiting-for-wifi': { title: 'Waiting for Wi-Fi', description: 'The default unmetered-network requirement is not met. A real transfer remains queued until Wi-Fi is available.', icon: 'wifi-outline' },
  'insufficient-storage': { title: 'Not enough storage', description: 'This is a scripted low-storage example. Device storage is not queried and no files are written.', icon: 'alert-circle-outline' },
  downloading: { title: 'Downloading', description: 'Illustrative progress only. No network request, byte counter or partial file exists in this walkthrough.', icon: 'cloud-download-outline' },
  paused: { title: 'Paused', description: 'A real pause would preserve a validated partial checkpoint. This preview stores no bytes and resumes only after an explicit action.', icon: 'pause-circle-outline' },
  verifying: { title: 'Verifying', description: 'A real installer checks the trusted release signature, asset sizes, SHA-256 hashes, schema and dependencies before installation.', icon: 'shield-checkmark-outline' },
  installing: { title: 'Installing', description: 'A real installer stages and atomically promotes a verified pack while preserving the previous compatible version.', icon: 'layers-outline' },
  installed: { title: 'Ready to use', description: 'This is a scripted success screen only. No pack was downloaded, verified or installed on this device.', icon: 'checkmark-circle-outline' },
  failed: { title: 'Transfer failed · demo', description: 'A scripted failure state. A real app would show a safe failure category and retry only transient errors within a bounded budget.', icon: 'alert-circle-outline' },
  cancelling: { title: 'Confirm cancellation', description: 'Cancelling a real transfer stops its native job and removes its temporary partial file. Any previously installed pack remains untouched.', icon: 'trash-outline' },
  cancelled: { title: 'Cancelled · demo', description: 'The preview transfer is cancelled. No temporary file existed and no installed pack was removed.', icon: 'close-circle-outline' },
};

export default function PackManagerScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [filter, setFilter] = useState<PackFilter>('all');
  const [query, setQuery] = useState('');
  const [selectedPack, setSelectedPack] = useState<LearnerPackAvailability | null>(null);
  const [transferPreviewOpen, setTransferPreviewOpen] = useState(false);
  const [transferDemoState, setTransferDemoState] = useState<TransferDemoState>('queued');
  const [removalPreviewOpen, setRemovalPreviewOpen] = useState(false);
  const [removalDemoState, setRemovalDemoState] = useState<RemovalDemoState>('confirming');
  const [cancelReturnState, setCancelReturnState] = useState<TransferDemoState>('paused');

  const openTransferPreview = () => {
    setTransferDemoState('queued');
    setTransferPreviewOpen(true);
  };
  const requestTransferCancel = () => {
    setCancelReturnState(transferDemoState);
    setTransferDemoState('cancelling');
  };
  const openRemovalPreview = () => {
    setRemovalDemoState('confirming');
    setRemovalPreviewOpen(true);
  };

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
                accessibilityState={{ checked: selected }}
                aria-checked={selected}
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

      <GlassCard variant="soft" style={styles.transferPreviewCard}>
        <View style={styles.transferPreviewHeading}>
          <View style={[styles.packIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="git-branch-outline" size={22} color={colors.violet} />
          </View>
          <View style={styles.flex}>
            <AppText variant="h3">Pack transfer walkthrough</AppText>
            <AppText variant="caption" muted>VISUAL DEMO · NO FILES ARE DOWNLOADED</AppText>
          </View>
        </View>
        <AppText variant="bodySmall" muted>
          Explore the states a verified offline pack will show. This walkthrough changes only the screen; it does not create a download, use storage or install a model.
        </AppText>
        <PrimaryButton label="Preview transfer states" variant="secondary" onPress={openTransferPreview} />
      </GlassCard>

      <GlassCard variant="soft" style={styles.transferPreviewCard}>
        <View style={styles.transferPreviewHeading}>
          <View style={[styles.packIcon, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="trash-outline" size={22} color={colors.violet} />
          </View>
          <View style={styles.flex}>
            <AppText variant="h3">Pack removal walkthrough</AppText>
            <AppText variant="caption" muted>VISUAL DEMO · NO PACK IS INSTALLED OR REMOVED</AppText>
          </View>
        </View>
        <AppText variant="bodySmall" muted>
          Preview the confirmation and result for a hypothetical installed pack. This fixture is not an installed item on your device; learner progress and history remain separate.
        </AppText>
        <PrimaryButton label="Preview pack removal" variant="secondary" onPress={openRemovalPreview} />
      </GlassCard>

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
            <GlassCard variant="soft" style={styles.detailCard}>
              <AppText variant="caption" muted>PACK METADATA</AppText>
              <ProfileValueRow label="Pack version" value={selectedPack.id === 'preview-content' ? 'Bundled with this app build; no separate pack version' : 'Not pinned in a released pack manifest'} />
              <ProfileValueRow label="Download size" value={selectedPack.id === 'preview-content' ? 'Bundled in the app; individual content size not measured' : 'Not measured'} />
              <ProfileValueRow label="Storage required" value="Not measured; this screen does not query device storage" />
              <ProfileValueRow label="App compatibility" value={selectedPack.id === 'preview-content' ? 'Available in this app build' : 'Not verified against a released compatibility manifest'} />
              <ProfileValueRow label="Licence and redistribution" value={selectedPack.blockers.includes('redistribution-review-pending') ? 'Redistribution review pending' : 'Pack-level release evidence not shown here'} />
              <ProfileValueRow label="Attribution" value="Not declared in learner-facing pack metadata" />
              <ProfileValueRow label="Dependencies" value="Not declared in an approved pack manifest" />
              <ProfileValueRow label="Plan requirement" value="Not assigned by a learner plan or approved pack manifest" />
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

      <AppBottomSheet
        visible={transferPreviewOpen}
        title="Offline pack transfer"
        description="Interactive visual walkthrough · no download is running"
        onClose={() => setTransferPreviewOpen(false)}
      >
        <View style={[styles.demoOnlyTag, { backgroundColor: colors.glassStrong }]} >
          <Ionicons name="eye-outline" size={14} color={colors.violet} />
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: "700" }}>VISUAL DEMO ONLY · NO FILES OR NETWORK</AppText>
        </View>
        <GlassCard variant="raised" style={styles.transferStageCard}>
          <View style={[styles.transferStageIcon, { backgroundColor: colors.glassStrong }]} >
            <Ionicons
              name={transferDemoStates[transferDemoState].icon}
              size={25}
              color={transferDemoState === 'installed' ? colors.success : transferDemoState === 'failed' || transferDemoState === 'insufficient-storage' ? colors.warning : colors.violet}
            />
          </View>
          <AppText variant="caption" muted>DEMO STATE</AppText>
          <AppText variant="h2">{transferDemoStates[transferDemoState].title}</AppText>
          <AppText variant="bodySmall" muted>{transferDemoStates[transferDemoState].description}</AppText>
          {transferDemoState === 'downloading' ? (
            <>
              <ProgressBar value={42} label="Illustrative download progress" showValue={false} />
              <AppText variant="caption" muted>42% · SIMULATED PROGRESS · transferred bytes are not measured</AppText>
            </>
          ) : null}
          <AppText variant="caption" muted>Every state in this walkthrough is a frontend fixture. It does not create, retain, delete or install a file.</AppText>
        </GlassCard>
        {transferDemoState === 'queued' ? <PrimaryButton label="Continue to preflight" onPress={() => setTransferDemoState('preparing')} /> : null}
        {transferDemoState === 'preparing' ? (
          <>
            <PrimaryButton label="Continue on Wi-Fi" onPress={() => setTransferDemoState('downloading')} />
            <PrimaryButton variant="secondary" label="Use mobile data" onPress={() => setTransferDemoState('metered-confirmation')} />
            <PrimaryButton variant="secondary" label="Simulate low storage" onPress={() => setTransferDemoState('insufficient-storage')} />
            <PrimaryButton variant="secondary" label="Simulate offline" onPress={() => setTransferDemoState('offline')} />
          </>
        ) : null}
        {transferDemoState === 'offline' ? (
          <>
            <GlassCard variant="soft" style={styles.detailCard}>
              <AppText variant="h3">Connection unavailable</AppText>
              <AppText variant="bodySmall" muted>This is a demonstration state only. Restore connectivity on your device outside this preview, then use the action below to continue the walkthrough.</AppText>
            </GlassCard>
            <PrimaryButton label="Simulate connection restored" onPress={() => setTransferDemoState('preparing')} />
          </>
        ) : null}
        {transferDemoState === 'metered-confirmation' ? (
          <>
            <GlassCard variant="soft" style={styles.detailCard}>
              <AppText variant="h3">One-transfer confirmation</AppText>
              <AppText variant="bodySmall" muted>Pack size is not available in this preview. A real app must show a trusted size estimate before the learner confirms mobile data.</AppText>
              <AppText variant="caption" muted>This does not enable mobile data for future downloads.</AppText>
            </GlassCard>
            <PrimaryButton label="Confirm mobile data for this transfer" onPress={() => setTransferDemoState('downloading')} />
            <PrimaryButton variant="secondary" label="Keep Wi-Fi only" onPress={() => setTransferDemoState('waiting-for-wifi')} />
          </>
        ) : null}
        {transferDemoState === 'waiting-for-wifi' ? <PrimaryButton label="Simulate Wi-Fi available" onPress={() => setTransferDemoState('preparing')} /> : null}
        {transferDemoState === 'insufficient-storage' ? <PrimaryButton label="Preview storage cleared" onPress={() => setTransferDemoState('preparing')} /> : null}
        {transferDemoState === 'downloading' ? (
          <>
            <PrimaryButton label="Pause demo transfer" variant="secondary" onPress={() => setTransferDemoState('paused')} />
            <PrimaryButton label="Continue to verification" onPress={() => setTransferDemoState('verifying')} />
            <PrimaryButton variant="secondary" label="Simulate network failure" onPress={() => setTransferDemoState('failed')} />
          </>
        ) : null}
        {transferDemoState === 'paused' ? (
          <>
            <PrimaryButton label="Resume demo transfer" onPress={() => setTransferDemoState('downloading')} />
            <PrimaryButton variant="secondary" label="Cancel demo transfer" onPress={requestTransferCancel} />
          </>
        ) : null}
        {transferDemoState === 'verifying' ? (
          <>
            <PrimaryButton label="Pass integrity preview" onPress={() => setTransferDemoState('installing')} />
            <PrimaryButton variant="secondary" label="Simulate integrity failure" onPress={() => setTransferDemoState('failed')} />
          </>
        ) : null}
        {transferDemoState === 'installing' ? <PrimaryButton label="Complete install preview" onPress={() => setTransferDemoState('installed')} /> : null}
        {transferDemoState === 'installed' ? <PrimaryButton label="Restart walkthrough" onPress={() => setTransferDemoState('queued')} /> : null}
        {transferDemoState === 'failed' ? (
          <>
            <PrimaryButton label="Retry demo attempt" onPress={() => setTransferDemoState('preparing')} />
            <PrimaryButton variant="secondary" label="Cancel demo transfer" onPress={requestTransferCancel} />
          </>
        ) : null}
        {transferDemoState === 'cancelling' ? (
          <>
            <GlassCard variant="soft" style={styles.detailCard}>
              <AppText variant="h3">Remove this partial transfer?</AppText>
              <AppText variant="bodySmall" muted>Confirming would delete temporary transfer data in a real downloader. The installed version, if any, would remain available.</AppText>
            </GlassCard>
            <PrimaryButton label="Confirm cancellation" onPress={() => setTransferDemoState('cancelled')} />
            <PrimaryButton variant="secondary" label="Keep transfer" onPress={() => setTransferDemoState(cancelReturnState)} />
          </>
        ) : null}
        {transferDemoState === 'cancelled' ? <PrimaryButton label="Restart walkthrough" onPress={() => setTransferDemoState('queued')} /> : null}
        <PrimaryButton variant="secondary" label="Close walkthrough" onPress={() => setTransferPreviewOpen(false)} />
      </AppBottomSheet>

      <AppBottomSheet
        visible={removalPreviewOpen}
        title="Remove downloaded pack?"
        description="Interactive removal confirmation · demo only"
        onClose={() => setRemovalPreviewOpen(false)}
      >
        <View style={[styles.demoOnlyTag, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name="eye-outline" size={14} color={colors.violet} />
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>VISUAL DEMO ONLY · NO FILES CHANGED</AppText>
        </View>
        {removalDemoState === 'confirming' ? (
          <>
            <GlassCard variant="raised" style={styles.detailCard}>
              <AppText variant="caption" muted>ILLUSTRATIVE INSTALLED-PACK FIXTURE</AppText>
              <AppText variant="h3">Example optional speech pack</AppText>
              <AppText variant="bodySmall" muted>This is a hypothetical catalogue example, not a pack installed on this device. Confirming changes only this preview.</AppText>
              <AppText variant="bodySmall" muted>Removing a real content or model pack must not delete learner progress, lesson history or profile settings.</AppText>
            </GlassCard>
            <PrimaryButton label="Confirm sample removal" onPress={() => setRemovalDemoState('removed')} />
            <PrimaryButton variant="secondary" label="Keep this pack" onPress={() => setRemovalPreviewOpen(false)} />
          </>
        ) : (
          <>
            <GlassCard variant="raised" style={styles.detailCard}>
              <AppText variant="h3">Sample pack removed · demo</AppText>
              <AppText variant="bodySmall" muted>No actual pack or file was removed. Learner progress, lesson history and profile settings remain unchanged.</AppText>
            </GlassCard>
            <PrimaryButton label="Restart removal preview" onPress={() => setRemovalDemoState('confirming')} />
            <PrimaryButton variant="secondary" label="Close removal preview" onPress={() => setRemovalPreviewOpen(false)} />
          </>
        )}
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
  transferPreviewCard: { gap: spacing.md },
  transferPreviewHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  transferStageCard: { gap: spacing.md, alignItems: 'flex-start' },
  transferStageIcon: { width: 52, height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  transferTimeline: { gap: spacing.sm },
  transferTimelineRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  demoOnlyTag: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  releaseRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  detailCard: { gap: spacing.md },
});