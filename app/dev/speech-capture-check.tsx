import { useCallback, useEffect, useRef, useState } from 'react';
import { PermissionsAndroid, Platform, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import {
  captureSpeechDiagnostics,
  stopSpeechDiagnosticsCapture,
} from '@/application/speechCaptureDiagnostics';
import type { PcmCaptureDiagnostics } from '../../modules/speakbuddy-audio/types';
import { getSpeechCaptureErrorMessage, normalizeSpeechCaptureError } from '@/application/speechCaptureDiagnostics';

export default function SpeechCaptureCheckScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [busy, setBusy] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState('Not requested');
  const [result, setResult] = useState<PcmCaptureDiagnostics | null>(null);
  const [error, setError] = useState('');
  const mountedRef = useRef(true);
  const busyRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopSpeechDiagnosticsCapture('screen_unmounted');
    };
  }, []);

  const startCapture = useCallback(async () => {
    if (Platform.OS !== 'android' || busyRef.current) return;

    busyRef.current = true;
    setBusy(true);
    setCapturing(false);
    setResult(null);
    setError('');

    try {
      const permission = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: 'Allow microphone access for this test?',
          message: 'SpeakBuddy will capture up to five seconds of audio in memory to validate the Android microphone format. The sample is not saved, transcribed or uploaded.',
          buttonPositive: 'Allow',
          buttonNegative: 'Not now',
        },
      );

      if (!mountedRef.current) return;

      setPermissionStatus(permission);
      if (permission !== PermissionsAndroid.RESULTS.GRANTED) {
        setError(
          permission === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
            ? 'Microphone access is blocked. Enable it in Android app settings to repeat this developer test.'
            : 'Microphone access was not granted. No capture was started.',
        );
        return;
      }

      setCapturing(true);
      const captureResult = await captureSpeechDiagnostics(4800);
      if (mountedRef.current) setResult(captureResult);
    } catch (caught) {
      if (mountedRef.current) {
        const safeError = normalizeSpeechCaptureError(caught, 'speech-capture-check');
        setError(getSpeechCaptureErrorMessage(safeError));
      }
    } finally {
      if (mountedRef.current) {
        setCapturing(false);
        setBusy(false);
      }
      busyRef.current = false;
    }
  }, []);

  const stopCapture = useCallback(() => {
    stopSpeechDiagnosticsCapture('user');
  }, []);

  if (!__DEV__) return <Redirect href="/welcome" />;

  const passed = Boolean(
    result &&
      result.stopReason === 'duration_reached' &&
      result.sampleRateHz === 16000 &&
      result.channelCount === 1 &&
      result.bitsPerSample === 16 &&
      result.completeFramesCaptured > 0 &&
      result.partialSamples === 0 &&
      result.peak > 0 &&
      !result.rawAudioPersisted &&
      !result.rawPcmReturnedToJavaScript,
  );

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="caption" muted>DEVELOPER QA · ANDROID ONLY</AppText>
        <AppText variant="display">Speech input feasibility</AppText>
        <AppText muted>
          This test checks whether Android can provide the 16 kHz mono PCM input required by SpeakBuddy&apos;s planned offline speech pipeline.
        </AppText>
      </View>

      <GlassCard>
        <AppText variant="h3">What this test does</AppText>
        <AppText muted>
          After you tap Start, Android asks for microphone permission. The native module then captures up to five seconds in memory, measures the PCM frames and releases the microphone.
        </AppText>
        <AppText muted>
          Speak normally while the test runs so the input meter can detect a signal. No audio file is created. Raw samples stay inside the Android module and are not passed to JavaScript, transcribed, scored or sent over the network.
        </AppText>
        <View style={styles.specification}>
          <View style={styles.specRow}>
            <AppText variant="bodySmall" muted>Target sample rate</AppText>
            <AppText>16,000 Hz</AppText>
          </View>
          <View style={styles.specRow}>
            <AppText variant="bodySmall" muted>Channels / encoding</AppText>
            <AppText>Mono · 16-bit PCM</AppText>
          </View>
          <View style={styles.specRow}>
            <AppText variant="bodySmall" muted>Frame size</AppText>
            <AppText>480 samples · 30 ms</AppText>
          </View>
          <View style={styles.specRow}>
            <AppText variant="bodySmall" muted>Maximum capture</AppText>
            <AppText>5 seconds</AppText>
          </View>
        </View>
        <AppText variant="caption" muted>Permission status: {permissionStatus}</AppText>
        <PrimaryButton
          label={busy ? (capturing ? 'Capturing microphone…' : 'Requesting permission…') : 'Start ~5-second microphone test'}
          disabled={busy || Platform.OS !== 'android'}
          onPress={() => void startCapture()}
        />
        {capturing ? (
          <PrimaryButton label="Stop capture" onPress={stopCapture} />
        ) : null}
        {Platform.OS !== 'android' ? (
          <AppText style={{ color: colors.warning }}>This proof of concept runs only in an Android development build.</AppText>
        ) : null}
        {error ? <AppText style={{ color: colors.error }}>{error}</AppText> : null}
      </GlassCard>

      {result ? (
        <GlassCard>
          <AppText variant="h3">Capture result</AppText>
          <AppText variant="h2" style={{ color: passed ? colors.success : colors.warning }}>
            {passed ? 'FORMAT CHECK PASSED' : 'FORMAT CHECK INCOMPLETE'}
          </AppText>
          <View style={styles.specification}>
            <View style={styles.specRow}>
              <AppText variant="bodySmall" muted>Actual sample rate</AppText>
              <AppText>{result.sampleRateHz.toLocaleString()} Hz</AppText>
            </View>
            <View style={styles.specRow}>
              <AppText variant="bodySmall" muted>Captured duration</AppText>
              <AppText>{Math.round(result.capturedAudioDurationMs)} ms</AppText>
            </View>
            <View style={styles.specRow}>
              <AppText variant="bodySmall" muted>Complete 30 ms frames</AppText>
              <AppText>{result.completeFramesCaptured}</AppText>
            </View>
            <View style={styles.specRow}>
              <AppText variant="bodySmall" muted>Partial trailing samples</AppText>
              <AppText>{result.partialSamples}</AppText>
            </View>
            <View style={styles.specRow}>
              <AppText variant="bodySmall" muted>RMS / peak amplitude</AppText>
              <AppText>{result.rms.toFixed(4)} / {result.peak.toFixed(4)}</AppText>
            </View>
            <View style={styles.specRow}>
              <AppText variant="bodySmall" muted>Privacy-sensitive input</AppText>
              <AppText>{result.privacySensitiveCapture ? 'Enabled' : 'Not supported by Android version'}</AppText>
            </View>
            <View style={styles.specRow}>
              <AppText variant="bodySmall" muted>Stop reason</AppText>
              <AppText>{result.stopReason}</AppText>
            </View>
            <View style={styles.specRow}>
              <AppText variant="bodySmall" muted>Raw audio saved</AppText>
              <AppText>{result.rawAudioPersisted ? 'Yes' : 'No'}</AppText>
            </View>
            <View style={styles.specRow}>
              <AppText variant="bodySmall" muted>Raw PCM passed to JS</AppText>
              <AppText>{result.rawPcmReturnedToJavaScript ? 'Yes' : 'No'}</AppText>
            </View>
          </View>
          {!passed ? (
            <AppText variant="bodySmall" muted>
              This run did not meet every capture-format gate. Keep the device result and do not assume the target PCM format is available.
            </AppText>
          ) : null}
        </GlassCard>
      ) : null}

      <AppText variant="caption" muted style={styles.footer}>
        This is an input-capture proof of concept only. It does not run VAD, Whisper, speech recognition, tutor inference or CEFR placement.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 10, paddingTop: 12 },
  specification: { gap: 9 },
  specRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  footer: { textAlign: 'center' },
});
