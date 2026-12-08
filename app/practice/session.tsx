import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { AppText } from '@/components/AppText';
import { useToast } from '@/components/ToastProvider';
import { AppBottomSheet } from '@/components/AppBottomSheet';
import { AppDialog } from '@/components/AppDialog';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { ConversationStatePreviewPanel } from '@/components/ConversationStatePreviewPanel';
import { getPracticeScenarioPreview, type DemoPracticeMode } from '@/application/practicePreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

function isPracticeMode(value: string | undefined): value is DemoPracticeMode {
  return value === 'free-talk' || value === 'role-play';
}

export default function PracticeSessionPreviewScreen() {
  const params = useLocalSearchParams<{ mode?: string; scenarioId?: string; level?: string }>();
  const { colors } = useSpeakBuddyTheme();
  const { showToast } = useToast();
  const mode = isPracticeMode(params.mode) ? params.mode : 'free-talk';
  const scenarioId = Array.isArray(params.scenarioId) ? params.scenarioId[0] : params.scenarioId;
  const rawLevel = Array.isArray(params.level) ? params.level[0] : params.level;
  const practiceLevel = rawLevel && ['A1', 'A2', 'B1', 'B2'].includes(rawLevel) ? rawLevel : 'A1';
  const scenario = getPracticeScenarioPreview(mode, scenarioId);
  const currentScenarioId = scenario?.id ?? scenarioId ?? '';

  const [learnerText, setLearnerText] = useState('');
  const [submittedReply, setSubmittedReply] = useState('');
  const [showExample, setShowExample] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [paused, setPaused] = useState(false);

  const quickReplies = useMemo(() => (
    mode === 'free-talk'
      ? ['I had a busy day.', 'I went to college.', 'I spent time with my family.']
      : ['Could you help me, please?', 'I would like to ask a question.', 'Thank you very much.']
  ), [mode]);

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

  function finishPreview() {
    setShowExitDialog(false);
    router.replace('/practice/summary?mode=' + mode + '&scenarioId=' + currentScenarioId + '&level=' + practiceLevel);
  }

  function addTemporaryReply() {
    const trimmed = learnerText.trim();
    if (!trimmed || submittedReply) return;
    setSubmittedReply(trimmed);
    setLearnerText('');
    showToast('Sample response added to this preview.', { type: 'success' });
    setShowExample(false);
  }

  return (
    <Screen testID="practice-conversation-session">
      <View style={styles.topBar}>
        <PrimaryButton
          size="compact"
          label="Exit preview"
          variant="ghost"
          onPress={() => setShowExitDialog(true)}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open session guide"
          onPress={() => setShowGuide(true)}
          style={[styles.iconButton, { backgroundColor: colors.glassStrong }]}
        >
          <Ionicons name="information-circle-outline" size={21} color={colors.text} />
        </Pressable>
      </View>

      <ScreenHeader
        eyebrow={mode === 'free-talk' ? 'FREE TALK · SCRIPTED PREVIEW' : 'ROLE-PLAY · SCRIPTED PREVIEW'}
        title={scenario.title}
        description={scenario.objective + ' · Preview level ' + practiceLevel}
        trailing={
          <View style={[styles.previewTag, { backgroundColor: colors.glassStrong }]}>
            <Ionicons name="eye-outline" size={14} color={colors.violet} />
            <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>TEXT ONLY</AppText>
          </View>
        }
      />

      <GlassCard variant="soft" style={styles.sessionStatus}>
        <View style={[styles.statusIcon, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name={paused ? 'pause-circle-outline' : 'chatbubbles-outline'} size={22} color={colors.violet} />
        </View>
        <View style={styles.statusCopy}>
          <AppText variant="bodyLarge">{paused ? 'Preview paused' : 'Conversation preview ready'}</AppText>
          <AppText variant="caption" muted>{paused ? 'Your temporary reply stays visible only in this open screen.' : 'Untimed · No microphone · No live AI'}</AppText>
        </View>
        <View style={[styles.modePill, { backgroundColor: colors.raised }]}>
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>{mode === 'free-talk' ? 'FREE TALK' : 'ROLE-PLAY'}</AppText>
        </View>
      </GlassCard>

      <ConversationStatePreviewPanel sampleCaption={scenario.sampleBuddyReply} />

      <GlassCard variant="raised" style={styles.promptCard}>
        <View style={styles.speakerRow}>
          <View style={[styles.buddyMark, { backgroundColor: colors.violet }]}>
            <Ionicons name="sparkles-outline" size={20} color="#FFFFFF" />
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

      {submittedReply ? (
        <View style={styles.messageStack}>
          <View style={[styles.messageBubble, styles.learnerBubble, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
            <AppText variant="caption" muted>YOU · TEMPORARY RESPONSE</AppText>
            <AppText>{submittedReply}</AppText>
          </View>
          <View style={[styles.messageBubble, styles.buddyBubble, { backgroundColor: colors.raised, borderColor: colors.border }]}>
            <View style={styles.speakerRow}>
              <View style={[styles.miniBuddy, { backgroundColor: colors.violet }]}>
                <Ionicons name="sparkles-outline" size={13} color="#FFFFFF" />
              </View>
              <View style={styles.speakerCopy}>
                <AppText variant="bodySmall">Buddy · authored example</AppText>
                <AppText variant="caption" muted>NOT GENERATED FROM YOUR REPLY</AppText>
              </View>
            </View>
            <AppText>{scenario.sampleBuddyReply}</AppText>
          </View>
          <AppText variant="caption" muted>
            This next line is fixed demonstration content. It does not interpret or evaluate your response.
          </AppText>
        </View>
      ) : null}

      {!submittedReply ? (
        <GlassCard variant="soft" style={styles.replyCard}>
          <View style={styles.replyHeader}>
            <View style={styles.replyTitle}>
              <AppText variant="bodyLarge">Your reply</AppText>
              <AppText variant="caption" muted>TEMPORARY TEXT</AppText>
            </View>
            <AppText variant="caption" muted>{learnerText.length}/280</AppText>
          </View>
          <TextInput
            value={learnerText}
            onChangeText={setLearnerText}
            placeholder="Write one sentence in English..."
            placeholderTextColor={colors.tertiary}
            accessibilityLabel="Write a sample conversation reply"
            multiline
            maxLength={280}
            maxFontSizeMultiplier={2}
            editable={!paused}
            textAlignVertical="top"
            style={[
              styles.input,
              { color: colors.text, backgroundColor: colors.raised, borderColor: colors.border },
            ]}
          />
          <AppText variant="caption" muted>Choose a starter or write your own response.</AppText>
          <View style={styles.quickReplies} accessibilityLabel="Suggested reply starters">
            {quickReplies.map((reply) => (
              <Pressable
                key={reply}
                accessibilityRole="button"
                onPress={() => setLearnerText(reply)}
                disabled={paused}
                style={[styles.quickReply, { backgroundColor: colors.glassStrong, borderColor: colors.border, opacity: paused ? 0.45 : 1 }]}
              >
                <AppText variant="bodySmall">{reply}</AppText>
              </Pressable>
            ))}
          </View>
          <PrimaryButton
            label="Add response to preview"
            onPress={addTemporaryReply}
            disabled={!learnerText.trim() || paused}
          />
        </GlassCard>
      ) : (
        <GlassCard variant="soft" style={styles.replyCard}>
          <View style={styles.replyHeader}>
            <AppText variant="bodyLarge">Your preview response</AppText>
            <AppText variant="caption" muted>NOT SAVED</AppText>
          </View>
          <AppText variant="bodySmall" muted>
            You added one temporary response. There is no live tutor connected to continue this conversation.
          </AppText>
          <PrimaryButton
            variant="secondary"
            label="Edit your response"
            onPress={() => { setLearnerText(submittedReply); setSubmittedReply(''); }}
            disabled={paused}
          />
        </GlassCard>
      )}

      <View style={styles.actionRow}>
        <PrimaryButton
          variant="secondary"
          label={showTranscript ? 'Hide sample transcript' : 'View sample transcript'}
          onPress={() => setShowTranscript((value) => !value)}
        />
        <PrimaryButton
          variant="secondary"
          label={showExample ? 'Hide example dialogue' : 'Show example dialogue'}
          onPress={() => setShowExample((value) => !value)}
        />
      </View>

      {showTranscript ? (
        <GlassCard style={styles.transcriptCard}>
          <View style={styles.transcriptHeader}>
            <Ionicons name="reader-outline" size={18} color={colors.violet} />
            <AppText variant="h3">Sample transcript</AppText>
          </View>
          <View style={[styles.transcriptLine, { borderTopColor: colors.border }]}>
            <AppText variant="caption" muted>BUDDY</AppText>
            <AppText>{scenario.openingLine}</AppText>
          </View>
          {submittedReply ? (
            <View style={[styles.transcriptLine, { borderTopColor: colors.border }]}>
              <AppText variant="caption" muted>YOU · TEMPORARY</AppText>
              <AppText>{submittedReply}</AppText>
            </View>
          ) : null}
          <View style={[styles.transcriptLine, { borderTopColor: colors.border }]}>
            <AppText variant="caption" muted>BUDDY · FIXED EXAMPLE</AppText>
            <AppText>{scenario.sampleBuddyReply}</AppText>
          </View>
        </GlassCard>
      ) : null}

      {showExample ? (
        <GlassCard style={styles.exampleCard}>
          <AppText variant="caption" muted>AUTHORED EXAMPLE · NOT A LIVE REPLY</AppText>
          <View style={styles.exampleTurn}>
            <AppText variant="caption" muted>YOU · SAMPLE RESPONSE</AppText>
            <AppText>{scenario.sampleLearnerReply}</AppText>
          </View>
          <View style={[styles.exampleTurn, { backgroundColor: colors.glassStrong }]}>
            <AppText variant="caption" muted>BUDDY · FIXED SAMPLE LINE</AppText>
            <AppText>{scenario.sampleBuddyReply}</AppText>
          </View>
          <AppText variant="caption" muted>This example does not react to the text you entered above.</AppText>
        </GlassCard>
      ) : null}

      <View style={styles.controlRow}>
        <PrimaryButton
          variant="secondary"
          label={paused ? 'Resume preview' : 'Pause preview'}
          onPress={() => setPaused((value) => !value)}
        />
        <PrimaryButton
          label="End conversation"
          onPress={() => setShowExitDialog(true)}
        />
      </View>

      <View style={styles.footerNote}>
        <Ionicons name="shield-checkmark-outline" size={17} color={colors.info} />
        <AppText variant="caption" muted>
          Your response exists only while this preview is open. No microphone, recording, audio playback, cloud sync or live AI is connected.
        </AppText>
      </View>

      <AppBottomSheet
        visible={showGuide}
        title="Session guide"
        description="A quick overview of this scripted practice."
        onClose={() => setShowGuide(false)}
      >
        <GlassCard variant="soft" style={styles.guideCard}>
          <AppText variant="caption" muted>YOUR SETTING</AppText>
          <AppText variant="h3">{scenario.setting}</AppText>
          <AppText variant="caption" muted>YOUR PRACTICE GOAL</AppText>
          <AppText>{scenario.objective}</AppText>
        </GlassCard>
        <GlassCard style={styles.guideCard}>
          <AppText variant="h3">How this preview works</AppText>
          <View style={styles.guideBullet}><Ionicons name="create-outline" size={18} color={colors.violet} /><AppText variant="bodySmall" style={styles.flex}>Write one short response or use a suggested starter.</AppText></View>
          <View style={styles.guideBullet}><Ionicons name="reader-outline" size={18} color={colors.violet} /><AppText variant="bodySmall" style={styles.flex}>Open the transcript to review the fixed example lines.</AppText></View>
          <View style={styles.guideBullet}><Ionicons name="shield-checkmark-outline" size={18} color={colors.violet} /><AppText variant="bodySmall" style={styles.flex}>Your sample text is temporary and is not assessed.</AppText></View>
        </GlassCard>
        <PrimaryButton label="Got it" onPress={() => setShowGuide(false)} />
      </AppBottomSheet>

      <AppDialog
        visible={showExitDialog}
        title="End this conversation preview?"
        description="Your typed response and transcript view are temporary. Leaving this screen clears them and does not create a learner result."
        confirmLabel="End preview"
        confirmVariant="danger"
        onCancel={() => setShowExitDialog(false)}
        onConfirm={finishPreview}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconButton: { width: 44, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  previewTag: { minHeight: 30, borderRadius: radius.pill, paddingHorizontal: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  sessionStatus: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  statusIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  statusCopy: { flex: 1, gap: 2 },
  modePill: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  promptCard: { gap: spacing.md, padding: spacing.xl },
  speakerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  buddyMark: { width: 42, height: 42, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  miniBuddy: { width: 26, height: 26, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  speakerCopy: { flex: 1, gap: 2 },
  scriptTag: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  messageStack: { gap: spacing.sm },
  messageBubble: { maxWidth: '92%', padding: spacing.md, borderWidth: 1, borderRadius: radius.lg, gap: spacing.sm },
  learnerBubble: { alignSelf: 'flex-end', borderBottomRightRadius: radius.xs },
  buddyBubble: { alignSelf: 'flex-start', borderBottomLeftRadius: radius.xs },
  replyCard: { gap: spacing.md },
  replyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  replyTitle: { gap: 2 },
  input: { minHeight: 112, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, fontSize: 16, lineHeight: 24 },
  quickReplies: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  quickReply: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  actionRow: { gap: spacing.sm },
  transcriptCard: { gap: spacing.md },
  transcriptHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  transcriptLine: { gap: spacing.xs, paddingVertical: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth },
  exampleCard: { gap: spacing.md },
  exampleTurn: { borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  controlRow: { gap: spacing.sm },
  guideCard: { gap: spacing.md },
  guideBullet: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  flex: { flex: 1 },
  footerNote: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, paddingHorizontal: spacing.xs },
});