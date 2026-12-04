import { useState } from 'react';
import { TextInput, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { getPracticeScenarioPreview, type DemoPracticeMode } from '@/application/practicePreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

function isPracticeMode(value: string | undefined): value is DemoPracticeMode {
  return value === 'free-talk' || value === 'role-play';
}

export default function PracticeSessionPreviewScreen() {
  const params = useLocalSearchParams<{ mode?: string; scenarioId?: string }>();
  const { colors } = useSpeakBuddyTheme();
  const mode = isPracticeMode(params.mode) ? params.mode : 'free-talk';
  const scenarioId = Array.isArray(params.scenarioId) ? params.scenarioId[0] : params.scenarioId;
  const scenario = getPracticeScenarioPreview(mode, scenarioId);
  const [learnerText, setLearnerText] = useState('');
  const [showExample, setShowExample] = useState(false);

  if (!scenario) {
    return (
      <Screen>
        <StatePanel
          state="empty"
          title="This conversation preview is unavailable"
          description="The selected scenario could not be found. Return to Practice and choose an available example."
          actionLabel="Back to Practice"
          onAction={() => router.replace('/(tabs)/practice')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <PrimaryButton
        size="compact"
        label="Exit preview"
        variant="ghost"
        onPress={() => router.replace('/(tabs)/practice')}
        accessibilityLabel="Exit conversation preview"
      />

      <ScreenHeader
        eyebrow={`${mode === 'free-talk' ? 'FREE TALK' : 'ROLE-PLAY'} · SCRIPTED PREVIEW`}
        title={scenario.title}
        description={scenario.objective}
        trailing={
          <View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="eye-outline" size={14} color={colors.violet} />
            <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>TEXT ONLY</AppText>
          </View>
        }
      />

      <GlassCard variant="raised" style={styles.promptCard}>
        <View style={styles.speakerRow}>
          <View style={[styles.buddyMark, { backgroundColor: colors.violet }]}>
            <Ionicons name="chatbubble-ellipses-outline" size={20} color="#FFFFFF" />
          </View>
          <View style={styles.speakerCopy}>
            <AppText variant="bodyLarge">Buddy</AppText>
            <AppText variant="caption" muted>FIXED SAMPLE PROMPT</AppText>
          </View>
          <View style={[styles.scriptTag, { backgroundColor: colors.glassStrong }]}>
            <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>SCRIPTED</AppText>
          </View>
        </View>
        <AppText variant="h3">{scenario.openingLine}</AppText>
        <AppText variant="caption" muted>{scenario.setting}</AppText>
      </GlassCard>

      <GlassCard variant="soft" style={styles.replyCard}>
        <View style={styles.replyHeader}>
          <AppText variant="bodyLarge">Your reply</AppText>
          <AppText variant="caption" muted>TEMPORARY</AppText>
        </View>
        <TextInput
          value={learnerText}
          onChangeText={(value) => { setLearnerText(value); setShowExample(false); }}
          placeholder="Write one sentence in English..."
          placeholderTextColor={colors.tertiary}
          accessibilityLabel="Write a sample conversation reply"
          multiline
          maxLength={280}
          textAlignVertical="top"
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.raised, borderColor: colors.border },
          ]}
        />
        <AppText variant="caption" muted>
          Your text stays on this screen temporarily. It is not sent, saved or assessed.
        </AppText>
      </GlassCard>

      <PrimaryButton
        variant="secondary"
        label={showExample ? 'Hide fixed example' : 'Reveal fixed example dialogue'}
        onPress={() => setShowExample((visible) => !visible)}
      />

      {showExample ? (
        <GlassCard style={styles.exampleCard}>
          <View style={styles.exampleHeader}>
            <AppText variant="caption" muted>AUTHORED EXAMPLE · NOT A LIVE REPLY</AppText>
          </View>
          <View style={styles.exampleTurn}>
            <AppText variant="caption" muted>YOU · SAMPLE RESPONSE</AppText>
            <AppText>{scenario.sampleLearnerReply}</AppText>
          </View>
          <View style={[styles.exampleTurn, { backgroundColor: colors.glassStrong }]}>
            <AppText variant="caption" muted>BUDDY · FIXED SAMPLE LINE</AppText>
            <AppText>{scenario.sampleBuddyReply}</AppText>
          </View>
          <AppText variant="caption" muted>
            This example does not react to the text you entered above.
          </AppText>
        </GlassCard>
      ) : null}

      <View style={styles.footerNote}>
        <Ionicons name="shield-checkmark-outline" size={17} color={colors.info} />
        <AppText variant="caption" muted>
          No microphone, recording, audio playback or live AI is connected to this preview.
        </AppText>
      </View>

      <PrimaryButton
        size="large"
        label="Finish preview"
        onPress={() => router.replace(`/practice/summary?mode=${mode}`)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  previewTag: { minHeight: 30, borderRadius: radius.pill, paddingHorizontal: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  promptCard: { gap: spacing.md, padding: spacing.xl },
  speakerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  buddyMark: { width: 42, height: 42, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  speakerCopy: { flex: 1, gap: 2 },
  scriptTag: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  replyCard: { gap: spacing.md },
  replyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  input: { minHeight: 112, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, fontSize: 16, lineHeight: 24 },
  exampleCard: { gap: spacing.md },
  exampleHeader: { flexDirection: 'row', alignItems: 'center' },
  exampleTurn: { borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  footerNote: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, paddingHorizontal: spacing.xs },
});
