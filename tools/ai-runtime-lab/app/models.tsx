import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View, type DimensionValue } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MODEL_PACKS } from '../src/model-pack-manifest.mjs';
import { getModelPackReadiness } from '../src/model-pack-readiness.mjs';
import { installModelPack } from '../src/model-pack-installer';
import { isAssetIntegritySupported } from '../modules/speakbuddy-asset-integrity';
import {
  addModelDownloadProgressListener,
  isModelDownloaderSupported,
} from '../modules/speakbuddy-model-downloader';

const C = {
  background: '#090B10',
  surface: '#131722',
  border: '#283247',
  text: '#F4F6FC',
  muted: '#9AA5B8',
  accent: '#C9A96E',
  warning: '#E9B96E',
  success: '#61C69A',
};

function roleLabel(role: string) {
  switch (role) {
    case 'selected-baseline':
      return 'SELECTED BASELINE';
    case 'fallback':
      return 'FALLBACK';
    default:
      return 'OPTIONAL COMPARATOR';
  }
}

export default function ModelCatalogueScreen() {
  const [installingPackId, setInstallingPackId] = useState<string | null>(null);
  const [installProgress, setInstallProgress] = useState<{
    packId: string;
    bytesDownloaded: number;
    expectedSizeBytes: number;
    resumedFromBytes: number;
  } | null>(null);
  const androidNativeSupported =
    isAssetIntegritySupported() && isModelDownloaderSupported();
  const [installMessage, setInstallMessage] = useState('');

  const startInstall = async (packId: string) => {
    setInstallingPackId(packId);
    setInstallProgress(null);
    setInstallMessage('');
    const subscription = addModelDownloadProgressListener((progress) => {
      if (progress.packId === packId) {
        setInstallProgress(progress);
      }
    });

    try {
      const installed = await installModelPack(packId);
      setInstallMessage(
        installed.state === 'verified'
          ? installed.packId + ' was installed and locally verified.'
          : installed.packId + ' installation ended in state ' + installed.state + '.',
      );
    } catch (error) {
      setInstallMessage(
        error instanceof Error ? error.message : 'Model installation failed.',
      );
    } finally {
      subscription.remove();
      setInstallingPackId(null);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()} accessibilityRole="button">
          <Text style={styles.back}>‹  DEVICE DIAGNOSTICS</Text>
        </Pressable>
        <Text style={styles.eyebrow}>VERSIONED MODEL-PACK MANIFEST</Text>
        <Text style={styles.heading}>Model decisions</Text>
        <Text style={styles.subtitle}>
          This catalogue is generated from the Runtime Lab manifest. A selected model family is not a pinned artifact and is not evidence that inference is available.
        </Text>

        {MODEL_PACKS.map((pack) => {
          const readiness = getModelPackReadiness(pack.id);

          return (
            <View key={pack.id} style={styles.card}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>{pack.name}</Text>
                <Text style={styles.category}>{pack.category.toUpperCase()}</Text>
              </View>
              <Text style={styles.primary}>{pack.variant}</Text>
              <Text style={styles.fallback}>
                Target tiers: {pack.targetTiers.join(' · ')}
              </Text>
              <Text style={styles.notes}>{pack.notes}</Text>

              <View style={styles.metadataBlock}>
                <Text style={styles.metadataLabel}>ARTIFACT METADATA</Text>
                <Text style={styles.metadataValue}>
                  {pack.artifact.modelVersion
                    ? 'Version ' + pack.artifact.modelVersion
                    : 'Not pinned — version, filename, size, URL and SHA-256 pending'}
                </Text>
                <Text style={styles.metadataValue}>
                  Licence: {pack.license.declaredSpdx ?? pack.license.licenseUrl ?? 'Not specified'} · {pack.license.reviewStatus}
                </Text>
                <Text style={styles.metadataValue}>
                  Redistribution: {pack.license.redistributionAllowed === true ? 'Approved' : 'Not approved'}
                </Text>
                <Text style={styles.metadataValue}>Runtime: {pack.runtime}</Text>
              </View>

              <View style={styles.statusRow}>
                <Text style={styles.status}>{roleLabel(pack.role)}</Text>
                <Text style={readiness.canInstall ? styles.ready : styles.warning}>
                  {!readiness.canInstall ? 'INSTALL BLOCKED' : androidNativeSupported ? 'READY TO INSTALL' : 'ANDROID BUILD REQUIRED'}
                </Text>
              </View>

              {!readiness.canInstall ? (
                <View style={styles.blockerBlock}>
                  <Text style={styles.blockerTitle}>INSTALL REQUIREMENTS</Text>
                  {readiness.blockers.map((blocker) => (
                    <Text key={blocker} style={styles.blockerText}>• {blocker}</Text>
                  ))}
                </View>
              ) : null}

              {installingPackId === pack.id && installProgress?.packId === pack.id ? (
                <View style={styles.progressBlock}>
                  <View style={styles.progressHeader}>
                    <Text style={styles.progressLabel}>MODEL DOWNLOAD</Text>
                    <Text style={styles.progressValue}>
                      {Math.min(
                        100,
                        Math.round(
                          (installProgress.bytesDownloaded / installProgress.expectedSizeBytes) * 100,
                        ),
                      )}%
                    </Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressTrackFill,
                        {
                          width: `${Math.min(
                            100,
                            (installProgress.bytesDownloaded / installProgress.expectedSizeBytes) * 100,
                          )}%` as DimensionValue,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressDetail}>
                    {(installProgress.bytesDownloaded / (1024 * 1024)).toFixed(1)} MiB of {(installProgress.expectedSizeBytes / (1024 * 1024)).toFixed(1)} MiB
                  </Text>
                  {installProgress.resumedFromBytes > 0 ? (
                    <Text style={styles.progressResume}>
                      Resumed from {(installProgress.resumedFromBytes / (1024 * 1024)).toFixed(1)} MiB
                    </Text>
                  ) : null}
                </View>
              ) : null}

              {readiness.canInstall ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={'Install ' + pack.name + ' locally'}
                  onPress={() => void startInstall(pack.id)}
                  disabled={installingPackId !== null || !androidNativeSupported}
                  style={({ pressed }) => [
                    styles.installButton,
                    (pressed || installingPackId !== null) && styles.buttonDimmed,
                  ]}
                >
                  <Text style={styles.installButtonText}>
                    {installingPackId === pack.id
                      ? installProgress?.packId === pack.id
                        ? 'Downloading…'
                        : 'Preparing…'
                      : androidNativeSupported
                        ? 'Install locally'
                        : 'Android build required'}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          );
        })}

        {installMessage ? (
          <View style={styles.installMessageBlock}>
            <Text style={styles.installMessageText}>{installMessage}</Text>
          </View>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open local SHA-256 file integrity self-test"
          onPress={() => router.push('/integrity-check')}
          style={styles.integrityButton}
        >
          <Text style={styles.integrityButtonText}>Run local SHA-256 self-test</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open local model asset registry"
          onPress={() => router.push('/asset-registry')}
          style={styles.registryButton}
        >
          <Text style={styles.registryButtonText}>View local asset registry</Text>
        </Pressable>

        <Text style={styles.section}>DEVICE TIER MODEL MATRIX</Text>
        <View style={styles.tierCard}>
          <Text style={styles.tierName}>Tier L · Up to 4 GiB RAM</Text>
          <Text style={styles.tierModels}>
            Whisper Tiny or Base · Qwen3-0.6B Q4 or scripted dialogue · Piper
          </Text>
        </View>
        <View style={styles.tierCard}>
          <Text style={styles.tierName}>Tier M · Around 6 GiB RAM</Text>
          <Text style={styles.tierModels}>
            Whisper Base · Qwen3-1.7B Q4 · Kokoro-82M
          </Text>
        </View>
        <View style={styles.tierCard}>
          <Text style={styles.tierName}>Tier H · 8 GiB RAM or more</Text>
          <Text style={styles.tierModels}>
            Whisper Small · Qwen3-1.7B Q4 or optional Gemma 3n E2B · Kokoro-82M
          </Text>
        </View>

        <Text style={styles.footer}>
          An install action is available only when exact artifact metadata, artifact/voice redistribution approval and Android native support are all present. The installer verifies downloaded bytes in app-private storage before the database allows a model to be treated as verified.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: C.background },
  content: { padding: 20, paddingBottom: 40, gap: 15 },
  back: { color: C.accent, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  eyebrow: { color: C.accent, fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginTop: 10 },
  heading: { color: C.text, fontSize: 30, fontWeight: '800', letterSpacing: -0.8, marginTop: -8 },
  subtitle: { color: C.muted, fontSize: 13, lineHeight: 20, marginTop: -7, marginBottom: 3 },
  card: { backgroundColor: C.surface, borderRadius: 17, borderWidth: 1, borderColor: C.border, padding: 15, gap: 8 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { color: C.text, fontSize: 17, fontWeight: '800', flex: 1 },
  category: { color: C.accent, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  primary: { color: C.text, fontSize: 13, lineHeight: 19, fontWeight: '600' },
  fallback: { color: C.muted, fontSize: 12, lineHeight: 18 },
  notes: { color: C.muted, fontSize: 11, lineHeight: 17 },
  metadataBlock: { backgroundColor: '#0E121B', borderRadius: 10, padding: 11, gap: 5 },
  metadataLabel: { color: C.accent, fontSize: 9, letterSpacing: 1, fontWeight: '800' },
  metadataValue: { color: C.muted, fontSize: 10, lineHeight: 15 },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, marginTop: 2 },
  status: { color: C.warning, fontSize: 9, letterSpacing: 0.7, fontWeight: '800' },
  warning: { color: '#E28C83', fontSize: 9, letterSpacing: 0.7, fontWeight: '800' },
  ready: { color: '#61C69A', fontSize: 9, letterSpacing: 0.7, fontWeight: '800' },
  blockerBlock: { backgroundColor: '#0E121B', borderRadius: 10, padding: 11, gap: 5 },
  blockerTitle: { color: C.warning, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  blockerText: { color: C.muted, fontSize: 10, lineHeight: 15 },
  installButton: { minHeight: 44, justifyContent: 'center', alignItems: 'center', borderRadius: 11, backgroundColor: C.accent, paddingHorizontal: 14 },
  installButtonText: { color: C.background, fontSize: 12, fontWeight: '800' },
  buttonDimmed: { opacity: 0.55 },
  installMessageBlock: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 12 },
  installMessageText: { color: C.text, fontSize: 11, lineHeight: 17 },
  progressBlock: { backgroundColor: '#0E121B', borderRadius: 10, padding: 11, gap: 7 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { color: C.accent, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  progressValue: { color: C.text, fontSize: 11, fontWeight: '800' },
  progressTrack: { height: 7, backgroundColor: C.border, borderRadius: 8, overflow: 'hidden' },
  progressTrackFill: { height: 7, backgroundColor: C.accent, borderRadius: 8 },
  progressDetail: { color: C.muted, fontSize: 10 },
  progressResume: { color: C.success, fontSize: 10 },
  integrityButton: { minHeight: 46, justifyContent: 'center', alignItems: 'center', borderRadius: 12, borderWidth: 1, borderColor: C.accent, paddingHorizontal: 14 },
  integrityButtonText: { color: C.accent, fontSize: 12, fontWeight: '800' },
  registryButton: { minHeight: 46, justifyContent: 'center', alignItems: 'center', borderRadius: 12, borderWidth: 1, borderColor: C.border, paddingHorizontal: 14 },
  registryButtonText: { color: C.text, fontSize: 12, fontWeight: '800' },
  section: { color: C.accent, fontSize: 10, letterSpacing: 1.4, fontWeight: '800', marginTop: 8 },
  tierCard: { backgroundColor: C.surface, borderRadius: 15, borderWidth: 1, borderColor: C.border, padding: 15, gap: 9 },
  tierName: { color: C.text, fontSize: 15, fontWeight: '800' },
  tierModels: { color: C.muted, fontSize: 12, lineHeight: 19 },
  footer: { color: C.muted, fontSize: 11, lineHeight: 17, textAlign: 'center', paddingTop: 8 },
});
