import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const C = {
  background: '#090B10',
  surface: '#131722',
  border: '#283247',
  text: '#F4F6FC',
  muted: '#9AA5B8',
  accent: '#C9A96E',
  warning: '#E9B96E',
};

const entries = [
  {
    title: 'Voice activity detection',
    primary: 'Silero VAD · approximately 2 MB',
    fallback: 'WebRTC VAD',
    notes: 'VAD is intended to segment speech and silence before transcription.',
    status: 'Selected baseline · not integrated',
  },
  {
    title: 'Speech-to-text',
    primary: 'Whisper Base quantized · whisper.cpp',
    fallback: 'Tier H: Whisper Small. Comparator: Moonshine Base (English).',
    notes: 'Streaming Zipformer and fine-tuned Whisper remain future Phase 2 candidates.',
    status: 'Selected baseline · not integrated',
  },
  {
    title: 'Tutor language model',
    primary: 'Tier L: Qwen3-0.6B Q4 or scripted dialogue',
    fallback: 'Tier M: Qwen3-1.7B Q4 non-thinking · Tier H: optional Gemma 3n E2B',
    notes: 'Small tutor models are not assumed to provide reliable free-form Indian-language explanations.',
    status: 'Selected baseline · not integrated',
  },
  {
    title: 'Text-to-speech',
    primary: 'Kokoro-82M English voices',
    fallback: 'Piper, then Android TextToSpeech',
    notes: 'Voice clarity and per-voice licensing require separate validation.',
    status: 'Selected baseline · not integrated',
  },
  {
    title: 'Help language',
    primary: 'Human-written Hindi lesson explanations',
    fallback: 'ML Kit on-device translation for free-form help; IndicTrans2 is a future alternative.',
    notes: 'A selected language preference does not imply that translated lesson content exists.',
    status: 'MVP approach · not integrated',
  },
  {
    title: 'Pronunciation evaluation',
    primary: 'MVP: STT word timestamps/confidence compared with expected text and accepted variants',
    fallback: 'Phase 2: CTC/phoneme alignment and GOP-style scoring after calibration.',
    notes: 'The goal is intelligibility, not changing the learner to a US or UK accent.',
    status: 'MVP approach · not integrated',
  },
];

const tiers = [
  {
    name: 'Tier L',
    requirement: 'Up to 4 GiB RAM',
    models: 'Whisper Tiny or Base · Qwen3-0.6B Q4 or scripted dialogue · Piper',
  },
  {
    name: 'Tier M',
    requirement: 'Around 6 GiB RAM',
    models: 'Whisper Base · Qwen3-1.7B Q4 · Kokoro-82M',
  },
  {
    name: 'Tier H',
    requirement: '8 GiB RAM or more',
    models: 'Whisper Small · Qwen3-1.7B Q4 or optional Gemma 3n E2B · Kokoro-82M',
  },
];

export default function ModelCatalogueScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()} accessibilityRole="button">
          <Text style={styles.back}>‹  DEVICE DIAGNOSTICS</Text>
        </Pressable>
        <Text style={styles.eyebrow}>LOCKED BASELINE · DRAFT SPEC</Text>
        <Text style={styles.heading}>Model decisions</Text>
        <Text style={styles.subtitle}>
          This catalogue records the current SpeakBuddy model choices. It is not evidence that the models are downloaded, licensed for distribution or running on-device.
        </Text>

        {entries.map((entry) => (
          <View key={entry.title} style={styles.card}>
            <Text style={styles.title}>{entry.title}</Text>
            <Text style={styles.primary}>{entry.primary}</Text>
            <Text style={styles.fallback}>{entry.fallback}</Text>
            <Text style={styles.notes}>{entry.notes}</Text>
            <Text style={styles.status}>{entry.status}</Text>
          </View>
        ))}

        <Text style={styles.section}>DEVICE TIER MODEL MATRIX</Text>
        {tiers.map((tier) => (
          <View key={tier.name} style={styles.tierCard}>
            <View style={styles.tierHeader}>
              <Text style={styles.tierName}>{tier.name}</Text>
              <Text style={styles.tierRequirement}>{tier.requirement}</Text>
            </View>
            <Text style={styles.tierModels}>{tier.models}</Text>
          </View>
        ))}

        <Text style={styles.footer}>
          Runtime availability, model size, memory, quality, latency and license checks remain open until measured or independently verified.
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
  title: { color: C.text, fontSize: 17, fontWeight: '800' },
  primary: { color: C.text, fontSize: 13, lineHeight: 19, fontWeight: '600' },
  fallback: { color: C.muted, fontSize: 12, lineHeight: 18 },
  notes: { color: C.muted, fontSize: 11, lineHeight: 17 },
  status: { color: C.warning, fontSize: 9, letterSpacing: 0.7, fontWeight: '800', marginTop: 2 },
  section: { color: C.accent, fontSize: 10, letterSpacing: 1.4, fontWeight: '800', marginTop: 8 },
  tierCard: { backgroundColor: C.surface, borderRadius: 15, borderWidth: 1, borderColor: C.border, padding: 15, gap: 9 },
  tierHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  tierName: { color: C.text, fontSize: 16, fontWeight: '800' },
  tierRequirement: { color: C.accent, fontSize: 11, fontWeight: '700' },
  tierModels: { color: C.muted, fontSize: 12, lineHeight: 19 },
  footer: { color: C.muted, fontSize: 11, lineHeight: 17, textAlign: 'center', paddingTop: 8 },
});
