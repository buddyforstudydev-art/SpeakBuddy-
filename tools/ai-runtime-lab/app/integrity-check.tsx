import { useState } from 'react';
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
  isAssetIntegritySupported,
  runNativeIntegritySelfTest,
  type LocalAssetIntegritySelfTest,
} from '../modules/speakbuddy-asset-integrity';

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

export default function AssetIntegrityCheckScreen() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LocalAssetIntegritySelfTest | null>(null);
  const [error, setError] = useState('');

  const runCheck = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const nextResult = await runNativeIntegritySelfTest();
      setResult(nextResult);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Native file integrity test failed.');
    } finally {
      setLoading(false);
    }
  };

  const supported = isAssetIntegritySupported();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()} accessibilityRole="button">
          <Text style={styles.back}>‹  MODEL DECISIONS</Text>
        </Pressable>

        <Text style={styles.eyebrow}>ANDROID NATIVE CHECK</Text>
        <Text style={styles.heading}>File integrity</Text>
        <Text style={styles.subtitle}>
          This check writes a small synthetic file inside the app-private directory, calculates SHA-256 from the file bytes, compares the result with a fixed expected digest, and deletes the temporary file.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>SHA-256 self-test</Text>
          <Text style={styles.body}>
            No model is downloaded. No microphone, network, storage permission or user file is used. The temporary test file is removed before the operation completes.
          </Text>

          {!supported ? (
            <Text style={styles.warning}>
              Native integrity measurement is available only in the Android development build.
            </Text>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Run local file integrity self-test"
            onPress={runCheck}
            disabled={!supported || loading}
            style={({ pressed }) => [
              styles.primaryButton,
              (!supported || loading || pressed) && styles.buttonDimmed,
            ]}
          >
            {loading ? (
              <ActivityIndicator color={C.background} />
            ) : (
              <Text style={styles.primaryButtonText}>Run integrity self-test</Text>
            )}
          </Pressable>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {result ? (
            <View style={styles.result}>
              <Text style={[styles.resultTitle, { color: result.passed ? C.success : C.danger }]}>
                {result.passed ? 'SELF-TEST PASSED' : 'SELF-TEST FAILED'}
              </Text>
              <Text style={styles.label}>EXPECTED SHA-256</Text>
              <Text selectable style={styles.hash}>{result.expectedSha256}</Text>
              <Text style={styles.label}>MEASURED SHA-256</Text>
              <Text selectable style={styles.hash}>{result.actualSha256}</Text>
              <Text style={styles.value}>
                Expected size: {result.expectedSizeBytes} bytes
              </Text>
              <Text style={styles.value}>
                Measured size: {result.actualSizeBytes} bytes
              </Text>
            </View>
          ) : null}
        </View>

        <Text style={styles.footer}>
          A passing self-test verifies the native hashing path for this synthetic file on this build. It does not verify a downloaded model, model compatibility, runtime loading or inference.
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
  card: { backgroundColor: C.surface, borderRadius: 17, borderWidth: 1, borderColor: C.border, padding: 16, gap: 12 },
  cardTitle: { color: C.text, fontSize: 18, fontWeight: '800' },
  body: { color: C.muted, fontSize: 12, lineHeight: 19 },
  warning: { color: C.warning, fontSize: 12, lineHeight: 18 },
  primaryButton: { minHeight: 48, borderRadius: 12, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  buttonDimmed: { opacity: 0.55 },
  primaryButtonText: { color: C.background, fontSize: 13, fontWeight: '800' },
  result: { borderRadius: 12, borderWidth: 1, borderColor: C.border, padding: 13, gap: 7 },
  resultTitle: { fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  label: { color: C.accent, fontSize: 9, fontWeight: '800', letterSpacing: 0.9, marginTop: 5 },
  hash: { color: C.text, fontSize: 10, lineHeight: 16 },
  value: { color: C.muted, fontSize: 11 },
  error: { color: C.danger, fontSize: 12, lineHeight: 18 },
  footer: { color: C.muted, fontSize: 11, lineHeight: 18, textAlign: 'center', paddingTop: 5 },
});
