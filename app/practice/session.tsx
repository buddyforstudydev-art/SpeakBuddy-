import { useState } from 'react';
import { TextInput, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { StatePanel } from '@/components/StatePanel';
import { getPracticeScenarioPreview, type DemoPracticeMode } from '@/application/practicePreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { spacing } from '@/design-system/tokens';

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
      <View style={styles.header}>
        <PrimaryButton label="Exit preview" variant="ghost" onPress={() => router.replace('/(tabs)/practice')} accessibilityLabel="Exit conversation preview" />
        <AppText variant="caption" muted>{mode === 'free-talk' ? 'FREE TALK' : 'ROLE-PLAY'} · TEXT ONLY</AppText>
        <AppText variant="h1">{scenario.title}</AppText>
        <AppText muted>{scenario.objective}</AppText>
      </View>

      <GlassCard>
        <AppText variant="caption" muted>SCENARIO · {scenario.setting.toUpperCase()}</AppText>
        <View style={[styles.dialogueBubble, { backgroundColor: colors.glassStrong }]}>
          <AppText variant="caption" muted> BUDDY · SAMPLE PROMPT</AppText>
          <AppText variant="bodyLarge">{scenario.openingLine}</AppText>
        </View>

        <View style={styles.inputGroup}>
          <AppText variant="bodySmall">Try writing your reply</AppText>
          <TextInput
            value={learnerText}
            onChangeText={(value) => { setLearnerText(value); setShowExample(false); }}
            placeholder="Write a sentence in English..."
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
            Your text stays in this screen temporarily. It is not sent, stored or scored.
          </AppText>
        </View>
      </GlassCard>

      <PrimaryButton
        label={showExample ? 'Hide fixed example' : 'Show fixed example dialogue'}
        variant="secondary"
        onPress={() => setShowExample((visible) => !visible)}
      />

      {showExample ? (
        <GlassCard>
          <AppText variant="caption" muted>SCRIPTED PREVIEW · NOT AI-GENERATED</AppText>
          <View style={styles.dialogueBubble}>
            <AppText variant="caption" muted>YOU · EXAMPLE</AppText>
            <AppText>{scenario.sampleLearnerReply}</AppText>
          </View>
          <View style={[styles.dialogueBubble, { backgroundColor: colors.glassStrong }]}>
            <AppText variant="caption" muted>BUDDY · FIXED SAMPLE LINE</AppText>
            <AppText>{scenario.sampleBuddyReply}</AppText>
          </View>
          <AppText variant="caption" muted>
            This dialogue is part of the demonstration content. It does not respond to your typed text.
          </AppText>
        </GlassCard>
      ) : null}

      <StatePanel
        state="notice"
        title="No microphone or AI is connected"
        description="This preview does not ask for microphone permission, listen to speech or generate a live tutor response."
      />

      <PrimaryButton
        label="Finish preview"
        onPress={() => router.replace(`/practice/summary?mode=${mode}`)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.sm },
  inputGroup: { gap: spacing.sm },
  input: {
    minHeight: 112,
    borderWidth: 1,
    borderRadius: 14,
    padding: spacing.md,
    fontSize: 16,
    lineHeight: 24,
  },
  dialogueBubble: { borderRadius: 14, padding: spacing.md, gap: spacing.xs },
});
