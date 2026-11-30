import { useCallback, useEffect, useState } from 'react';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  listInstallRecords,
  type AssetInstallRecord,
} from '../src/asset-registry-database';
import { isAssetIntegritySupported } from '../modules/speakbuddy-asset-integrity';
import { removeInstalledModelPack } from '../src/model-pack-installer';

const C = {
  background: '#090B10',
  surface: '#131722',
  border: '#283247',
  text: '#F4F6FC',
  muted: '#9AA5B8',
  accent: '#C9A96E',
  success: '#61C69A',
  warning: '#E9B96E',
  danger: '#E28C83',
};

function stateColor(state: AssetInstallRecord['state']) {
  if (state === 'verified') return C.success;
  if (state === 'failed') return C.danger;
  if (state === 'removing') return C.warning;
  return C.muted;
}

function formatTimestamp(epochMs: number) {
  return new Date(epochMs).toLocaleString();
}

export default function AssetRegistryScreen() {
  const [records, setRecords] = useState<AssetInstallRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeRemovalKey, setActiveRemovalKey] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const nextRecords = await listInstallRecords();
      setRecords(nextRecords);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'Could not read the local model registry.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const removeRecord = async (record: AssetInstallRecord) => {
    const key = record.packId + '@' + record.modelVersion;
    setActiveRemovalKey(key);
    setActionMessage('');
    setError('');

    try {
      await removeInstalledModelPack(record.packId, record.modelVersion);
      setActionMessage(record.packId + ' was removed from this device.');
      await refresh();
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Could not remove the model asset.',
      );
    } finally {
      setActiveRemovalKey(null);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()} accessibilityRole="button">
          <Text style={styles.back}>‹  MODEL DECISIONS</Text>
        </Pressable>

        <Text style={styles.eyebrow}>LOCAL SQLITE STORAGE</Text>
        <Text style={styles.heading}>Asset registry</Text>
        <Text style={styles.subtitle}>
          Install metadata is stored in the Runtime Lab's separate local database. Model files and learner data are not stored in this registry.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Registry snapshot</Text>
          <Text style={styles.count}>{records.length}</Text>
          <Text style={styles.countLabel}>model asset records</Text>
          <Text style={styles.body}>
            Database: speakbuddy-runtime-lab.db · Schema version 1
          </Text>
          {!isAssetIntegritySupported() ? (
            <Text style={styles.warning}>
              Native file verification is Android-only. This screen can display local records, but verification requires an Android development build.
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refresh local asset registry"
            onPress={() => void refresh()}
            disabled={loading}
            style={({ pressed }) => [
              styles.refreshButton,
              (pressed || loading) && styles.buttonDimmed,
            ]}
          >
            {loading ? (
              <ActivityIndicator color={C.background} />
            ) : (
              <Text style={styles.refreshText}>Refresh registry</Text>
            )}
          </Pressable>
        </View>

        {actionMessage ? (
          <View style={styles.card}>
            <Text style={styles.body}>{actionMessage}</Text>
          </View>
        ) : null}

        {error ? (
          <View style={styles.card}>
            <Text style={styles.errorTitle}>Registry unavailable</Text>
            <Text style={styles.error}>{error}</Text>
          </View>
        ) : null}

        {!loading && !error && records.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>No model assets registered</Text>
            <Text style={styles.body}>
              This is expected at the current stage. Exact model versions, filenames, byte sizes, SHA-256 checksums, source URLs and artifact-level license reviews are not pinned yet, so installation records cannot be created.
            </Text>
            <Text style={styles.warning}>
              No downloads are available and no model can be loaded.
            </Text>
          </View>
        ) : null}

        {records.map((record) => (
          <View key={record.packId + '@' + record.modelVersion} style={styles.recordCard}>
            <View style={styles.recordHeader}>
              <Text style={styles.recordTitle}>{record.packId}</Text>
              <Text style={[styles.state, { color: stateColor(record.state) }]}>
                {record.state.toUpperCase()}
              </Text>
            </View>
            <Text style={styles.body}>Version: {record.modelVersion}</Text>
            <Text style={styles.body}>File: {record.fileName}</Text>
            <Text style={styles.body}>Expected size: {record.expectedSizeBytes} bytes</Text>
            <Text selectable style={styles.digest}>
              Expected SHA-256: {record.expectedSha256}
            </Text>
            {record.actualSha256 ? (
              <Text selectable style={styles.digest}>
                Measured SHA-256: {record.actualSha256}
              </Text>
            ) : null}
            {record.failureReason ? (
              <Text style={styles.error}>{record.failureReason}</Text>
            ) : null}
            <Text style={styles.timestamp}>
              Updated: {formatTimestamp(record.updatedAtEpochMs)}
            </Text>
            {record.state !== 'removing' ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={'Remove ' + record.packId + ' from this device'}
                onPress={() => void removeRecord(record)}
                disabled={activeRemovalKey !== null}
                style={({ pressed }) => [
                  styles.removeButton,
                  (pressed || activeRemovalKey !== null) && styles.buttonDimmed,
                ]}
              >
                <Text style={styles.removeButtonText}>
                  {activeRemovalKey === record.packId + '@' + record.modelVersion
                    ? 'Removing…'
                    : 'Remove model and registry record'}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ))}

        <Text style={styles.footer}>
          A verified record is not a model runtime. The future loader must re-hash the file immediately before use, and actual inference still requires a separate native adapter and device benchmark.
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
  card: { backgroundColor: C.surface, borderRadius: 17, borderWidth: 1, borderColor: C.border, padding: 16, gap: 9 },
  cardTitle: { color: C.text, fontSize: 16, fontWeight: '800' },
  count: { color: C.accent, fontSize: 38, lineHeight: 43, fontWeight: '900' },
  countLabel: { color: C.muted, fontSize: 11, marginTop: -9 },
  body: { color: C.muted, fontSize: 11, lineHeight: 17 },
  warning: { color: C.warning, fontSize: 11, lineHeight: 17 },
  refreshButton: { minHeight: 44, borderRadius: 12, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  refreshText: { color: C.background, fontSize: 12, fontWeight: '800' },
  buttonDimmed: { opacity: 0.55 },
  errorTitle: { color: C.danger, fontSize: 14, fontWeight: '800' },
  error: { color: C.danger, fontSize: 11, lineHeight: 17 },
  recordCard: { backgroundColor: C.surface, borderRadius: 15, borderWidth: 1, borderColor: C.border, padding: 15, gap: 7 },
  recordHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  recordTitle: { color: C.text, fontSize: 15, fontWeight: '800' },
  state: { fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  digest: { color: C.text, fontSize: 9, lineHeight: 15 },
  timestamp: { color: C.muted, fontSize: 9, marginTop: 3 },
  removeButton: { minHeight: 42, borderRadius: 11, borderWidth: 1, borderColor: C.danger, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12, marginTop: 4 },
  removeButtonText: { color: C.danger, fontSize: 11, fontWeight: '800' },
  footer: { color: C.muted, fontSize: 11, lineHeight: 18, textAlign: 'center', paddingTop: 5 },
});
