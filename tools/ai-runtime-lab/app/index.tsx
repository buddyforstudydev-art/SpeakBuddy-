import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import {
  getDeviceDiagnostics,
  isDeviceDiagnosticsSupported,
  type DeviceDiagnostics,
} from '../modules/speakbuddy-device-info';
import { classifyRamTier, formatBytes } from '../src/device-tier.mjs';

const COLORS = {
  background: '#090B10',
  surface: '#131722',
  surfaceRaised: '#1A2030',
  border: '#283247',
  text: '#F4F6FC',
  muted: '#9AA5B8',
  accent: '#C9A96E',
  success: '#61C69A',
  warning: '#E9B96E',
};

function Metric({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      {detail ? <Text style={styles.metricDetail}>{detail}</Text> : null}
    </View>
  );
}

export default function DashboardScreen() {
  const [diagnostics, setDiagnostics] = useState<DeviceDiagnostics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(() => {
    if (!isDeviceDiagnosticsSupported()) {
      setError('Device diagnostics require an Android development build.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      setDiagnostics(getDeviceDiagnostics());
    } catch (caught) {
      setDiagnostics(null);
      setError(caught instanceof Error ? caught.message : 'Could not read device diagnostics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const tier = diagnostics ? classifyRamTier(diagnostics.totalRamBytes) : 'Unclassified';
  const ramUsedBytes = diagnostics
    ? Math.max(0, diagnostics.totalRamBytes - diagnostics.availableRamBytes)
    : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.eyebrowRow}>
          <View style={styles.eyebrowDot} />
          <Text style={styles.eyebrow}>SPEAKBUDDY · ENGINEERING LAB</Text>
        </View>

        <Text style={styles.heading}>AI Runtime Lab</Text>
        <Text style={styles.subtitle}>
          Validate Android hardware before running local speech and language models.
        </Text>

        <View style={styles.card}>
          <Text style={styles.sectionEyebrow}>DEVICE READINESS</Text>
          <Text style={styles.cardTitle}>Hardware snapshot</Text>
          <Text style={styles.description}>
            Read-only system diagnostics. No microphone, location or storage permission is requested.
          </Text>

          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={COLORS.accent} />
              <Text style={styles.muted}>Reading Android device information…</Text>
            </View>
          ) : null}

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {diagnostics ? (
            <>
              <View style={styles.tierPanel}>
                <View>
                  <Text style={styles.tierLabel}>PROVISIONAL MODEL TIER</Text>
                  <Text style={styles.tierValue}>{tier}</Text>
                </View>
                <Text style={styles.tierRam}>
                  {formatBytes(diagnostics.totalRamBytes)} RAM
                </Text>
              </View>

              <View style={styles.metricGrid}>
                <Metric
                  label="Device"
                  value={diagnostics.model || 'Unknown model'}
                  detail={diagnostics.manufacturer}
                />
                <Metric
                  label="Android"
                  value={diagnostics.androidRelease}
                  detail={`API ${diagnostics.apiLevel}`}
                />
                <Metric
                  label="Available RAM"
                  value={formatBytes(diagnostics.availableRamBytes)}
                  detail={`Approx. ${formatBytes(ramUsedBytes)} in use`}
                />
                <Metric
                  label="Data storage free"
                  value={formatBytes(diagnostics.availableStorageBytes)}
                  detail={`of ${formatBytes(diagnostics.totalStorageBytes)}`}
                />
                <Metric
                  label="CPU logical cores"
                  value={String(diagnostics.logicalProcessorCores)}
                  detail="Not a performance benchmark"
                />
                <Metric
                  label="App memory class"
                  value={`${diagnostics.appMemoryClassMb} MB`}
                  detail={diagnostics.isLowRamDevice ? 'Android marks this as low RAM' : 'Not marked low RAM'}
                />
              </View>

              <View style={styles.abiBlock}>
                <Text style={styles.metricLabel}>SUPPORTED NATIVE ABIs</Text>
                <Text style={styles.abiValue}>
                  {diagnostics.supportedAbis.join(' · ') || 'Unavailable'}
                </Text>
              </View>

              <Text style={styles.timestamp}>
                Snapshot: {new Date(diagnostics.capturedAtEpochMs).toLocaleString()}
              </Text>
            </>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refresh Android device diagnostics"
            onPress={refresh}
            disabled={loading || !isDeviceDiagnosticsSupported()}
            style={({ pressed }) => [
              styles.primaryButton,
              (pressed || loading) && styles.buttonDimmed,
            ]}
          >
            <Text style={styles.primaryButtonText}>
              {loading ? 'Refreshing…' : 'Refresh diagnostics'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionEyebrow}>MODEL CATALOGUE</Text>
          <Text style={styles.cardTitle}>Selected local AI stack</Text>
          <Text style={styles.description}>
            The product choices are recorded here. Runtime status remains not integrated until real inference is available.
          </Text>
          <View style={styles.stackRow}>
            <Text style={styles.stackName}>VAD · Silero VAD</Text>
            <Text style={styles.status}>NOT INTEGRATED</Text>
          </View>
          <View style={styles.stackRow}>
            <Text style={styles.stackName}>STT · Whisper via whisper.cpp</Text>
            <Text style={styles.status}>NOT INTEGRATED</Text>
          </View>
          <View style={styles.stackRow}>
            <Text style={styles.stackName}>LLM · Qwen3 / optional Gemma</Text>
            <Text style={styles.status}>NOT INTEGRATED</Text>
          </View>
          <View style={styles.stackRow}>
            <Text style={styles.stackName}>TTS · Kokoro / Piper fallback</Text>
            <Text style={styles.status}>NOT INTEGRATED</Text>
          </View>
          <Pressable
            style={styles.secondaryButton}
            accessibilityRole="button"
            onPress={() => router.push('/models')}
          >
            <Text style={styles.secondaryButtonText}>View model and tier decisions</Text>
          </Pressable>
        </View>

        <Text style={styles.footer}>
          Hardware tier is a recommendation only. Model fit, latency, accuracy, thermal behaviour and offline execution still require real runtime tests.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingBottom: 40, gap: 18 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  eyebrowDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.accent },
  eyebrow: { color: COLORS.accent, fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  heading: { color: COLORS.text, fontSize: 32, fontWeight: '800', letterSpacing: -1 },
  subtitle: { color: COLORS.muted, fontSize: 14, lineHeight: 21, marginTop: -8 },
  card: { backgroundColor: COLORS.surface, borderRadius: 22, borderWidth: 1, borderColor: COLORS.border, padding: 18, gap: 14 },
  sectionEyebrow: { color: COLORS.accent, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  cardTitle: { color: COLORS.text, fontSize: 21, fontWeight: '700', marginTop: -8 },
  description: { color: COLORS.muted, fontSize: 13, lineHeight: 19, marginTop: -6 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  muted: { color: COLORS.muted, fontSize: 13 },
  error: { color: '#FF8D8D', fontSize: 13, lineHeight: 19 },
  tierPanel: { backgroundColor: COLORS.surfaceRaised, borderRadius: 16, padding: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#3A3F4D' },
  tierLabel: { color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  tierValue: { color: COLORS.accent, fontSize: 24, fontWeight: '800', marginTop: 4 },
  tierRam: { color: COLORS.text, fontSize: 13, fontWeight: '700' },
  metricGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  metric: { width: '48%', minHeight: 94, backgroundColor: COLORS.surfaceRaised, borderRadius: 14, padding: 12, gap: 5, flexGrow: 1 },
  metricLabel: { color: COLORS.muted, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  metricValue: { color: COLORS.text, fontSize: 17, fontWeight: '700' },
  metricDetail: { color: COLORS.muted, fontSize: 10 },
  abiBlock: { borderTopColor: COLORS.border, borderTopWidth: 1, paddingTop: 12, gap: 5 },
  abiValue: { color: COLORS.text, fontSize: 12, lineHeight: 18 },
  timestamp: { color: COLORS.muted, fontSize: 10 },
  primaryButton: { backgroundColor: COLORS.accent, borderRadius: 13, paddingVertical: 14, alignItems: 'center', marginTop: 2 },
  buttonDimmed: { opacity: 0.65 },
  primaryButtonText: { color: '#16120A', fontSize: 14, fontWeight: '800' },
  stackRow: { gap: 5, borderBottomColor: COLORS.border, borderBottomWidth: 1, paddingBottom: 11 },
  stackName: { color: COLORS.text, fontSize: 13, fontWeight: '700' },
  status: { color: COLORS.warning, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  secondaryButton: { borderColor: COLORS.border, borderWidth: 1, borderRadius: 13, paddingVertical: 13, alignItems: 'center' },
  secondaryButtonText: { color: COLORS.text, fontSize: 13, fontWeight: '700' },
  footer: { color: COLORS.muted, fontSize: 11, lineHeight: 17, textAlign: 'center', paddingHorizontal: 4 },
});

