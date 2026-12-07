import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { OptionCard } from '@/components/OptionCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import type { DemoActivity } from '@/application/learningPreview';
import type { LessonPreviewFeedback } from '@/application/lessonPreviewSession';
import { radius, spacing } from '@/design-system/tokens';
import { useSpeakBuddyTheme } from '@/design-system/theme';

type Props = {
  activity: DemoActivity;
  response: string;
  selectedChoiceId: string | null;
  feedback: LessonPreviewFeedback | null;
  showHint: boolean;
  showExampleResponse: boolean;
  readOnly?: boolean;
  onChangeResponse: (value: string) => void;
  onSelectChoice: (choiceId: string) => void;
  onToggleHint: () => void;
  onToggleExampleResponse: () => void;
};

const activityPresentation = {
  repeat: {
    icon: 'repeat-outline',
    eyebrow: 'SPEAKING PRACTICE',
    instruction: 'Read the phrase and notice its rhythm.',
  },
  'read-aloud': {
    icon: 'book-outline',
    eyebrow: 'READING PRACTICE',
    instruction: 'Read the short passage at a comfortable pace.',
  },
  'sentence-completion': {
    icon: 'create-outline',
    eyebrow: 'BUILD A SENTENCE',
    instruction: 'Complete the sentence using your own response.',
  },
  'quick-fire-qa': {
    icon: 'flash-outline',
    eyebrow: 'QUICK RESPONSE',
    instruction: 'Write one clear answer to the question.',
  },
  'listen-and-pick': {
    icon: 'headset-outline',
    eyebrow: 'UNDERSTANDING CHECK',
    instruction: 'Use the sample transcript to choose its meaning.',
  },
  'guided-dialogue': {
    icon: 'chatbubbles-outline',
    eyebrow: 'GUIDED CONVERSATION',
    instruction: 'Write a friendly response to the tutor prompt.',
  },
} as const;

function Notice({
  title,
  message,
  icon,
}: {
  title: string;
  message: string;
  icon: keyof typeof Ionicons.glyphMap;
}) {
  const { colors } = useSpeakBuddyTheme();
  return (
    <View style={[styles.notice, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
      <Ionicons name={icon} size={18} color={colors.info} />
      <View style={styles.noticeCopy}>
        <AppText variant="bodySmall" style={{ fontWeight: '700' }}>{title}</AppText>
        <AppText variant="caption" muted>{message}</AppText>
      </View>
    </View>
  );
}

export function LessonActivityPanel({
  activity,
  response,
  selectedChoiceId,
  feedback,
  showHint,
  showExampleResponse,
  readOnly = false,
  onChangeResponse,
  onSelectChoice,
  onToggleHint,
  onToggleExampleResponse,
}: Props) {
  const { colors } = useSpeakBuddyTheme();
  const presentation = activityPresentation[activity.type];

  function renderResponseInput(placeholder: string, multiline = false) {
    if (readOnly) {
      return (
        <Notice
          icon="eye-outline"
          title="Read-only review"
          message="Your previous typed response was temporary and was not saved in this preview."
        />
      );
    }

    return (
      <View style={styles.inputGroup}>
        <AppText variant="caption" muted>YOUR RESPONSE</AppText>
        <TextInput
          value={response}
          onChangeText={onChangeResponse}
          placeholder={placeholder}
          placeholderTextColor={colors.tertiary}
          accessibilityLabel="Your sample response"
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          maxLength={280}
          maxFontSizeMultiplier={2}
          style={[
            styles.textInput,
            {
              color: colors.text,
              backgroundColor: colors.raised,
              borderColor: colors.border,
            },
          ]}
        />
        <AppText variant="caption" muted>{response.length}/280 characters</AppText>
      </View>
    );
  }

  return (
    <GlassCard variant="raised" style={styles.card}>
      <View style={styles.panelHeader}>
        <View style={[styles.iconBadge, { backgroundColor: colors.glassStrong }]}>
          <Ionicons name={presentation.icon} size={20} color={colors.violet} />
        </View>
        <View style={styles.headerCopy}>
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>
            {presentation.eyebrow}
          </AppText>
          <AppText variant="bodySmall" muted>{presentation.instruction}</AppText>
        </View>
      </View>

      {readOnly ? (
        <Notice
          icon="eye-outline"
          title="Reviewing an earlier activity"
          message="This is a read-only view. Return to the current activity to continue the lesson."
        />
      ) : null}

      {activity.type === 'repeat' ? (
        <>
          <View style={[styles.phraseSurface, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
            <AppText variant="caption" muted>PHRASE TO PRACTISE</AppText>
            <AppText variant="h1" style={styles.phraseText}>{activity.sampleText ?? activity.prompt}</AppText>
            <AppText variant="caption" muted>Take your time. There is no timer in this preview.</AppText>
          </View>
          <Notice
            icon="volume-mute-outline"
            title="Not assessed in this preview"
            message="Audio playback and microphone capture are not connected. This step is a visual text demonstration only."
          />
        </>
      ) : null}

      {activity.type === 'read-aloud' ? (
        <>
          <View style={[styles.readingSurface, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
            <AppText variant="caption" muted>READ THIS PASSAGE</AppText>
            <AppText variant="h2" style={styles.readingText}>{activity.sampleText ?? activity.prompt}</AppText>
          </View>
          <Notice
            icon="mic-off-outline"
            title="Speech capture is unavailable"
            message="The passage is shown for layout and navigation preview. Your voice is not recorded or evaluated."
          />
        </>
      ) : null}

      {activity.type === 'sentence-completion' ? (
        <>
          <View style={[styles.promptSurface, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
            <AppText variant="caption" muted>SENTENCE</AppText>
            <AppText variant="h2">{activity.prompt}</AppText>
          </View>
          {renderResponseInput('Type the missing word')}
          {activity.sampleText && !readOnly ? (
            <View style={styles.actionStack}>
              <PrimaryButton
                size="compact"
                variant="secondary"
                label={showHint ? 'Hide hint' : 'Show hint'}
                onPress={onToggleHint}
              />
              {showHint ? (
                <View style={[styles.hintSurface, { borderColor: colors.border }]}>
                  <Ionicons name="bulb-outline" size={17} color={colors.gold} />
                  <AppText variant="bodySmall">{activity.sampleText}</AppText>
                </View>
              ) : null}
              {feedback?.kind === 'retry' ? (
                <PrimaryButton
                  size="compact"
                  variant="secondary"
                  label="Clear response and try again"
                  onPress={() => onChangeResponse('')}
                />
              ) : null}
            </View>
          ) : null}
        </>
      ) : null}

      {activity.type === 'quick-fire-qa' ? (
        <>
          <View style={[styles.promptSurface, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
            <AppText variant="caption" muted>QUESTION</AppText>
            <AppText variant="h2">{activity.prompt}</AppText>
          </View>
          {renderResponseInput('Write a short answer', true)}
          {activity.sampleResponse && !readOnly ? (
            <View style={styles.actionStack}>
              <PrimaryButton
                size="compact"
                variant="secondary"
                label={showExampleResponse ? 'Hide example response' : 'Show example response'}
                onPress={onToggleExampleResponse}
              />
              {showExampleResponse ? (
                <View style={[styles.exampleSurface, { borderColor: colors.border }]}>
                  <AppText variant="caption" muted>ILLUSTRATIVE EXAMPLE</AppText>
                  <AppText variant="bodyLarge">{activity.sampleResponse}</AppText>
                </View>
              ) : null}
            </View>
          ) : null}
        </>
      ) : null}

      {activity.type === 'listen-and-pick' ? (
        <>
          <View style={[styles.transcriptSurface, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
            <View style={styles.transcriptHeading}>
              <Ionicons name="document-text-outline" size={17} color={colors.violet} />
              <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>SAMPLE TRANSCRIPT</AppText>
            </View>
            <AppText variant="h3">{activity.prompt.replace(/^Sample transcript:\s*/i, '')}</AppText>
          </View>
          <Notice
            icon="headset-outline"
            title="Transcript-only interaction"
            message="No audio is provided. Choosing an answer demonstrates the interface; it is not a listening assessment."
          />
          {readOnly ? (
            <View style={styles.readOnlyChoices}>
              {activity.choices?.map((choice, index) => (
                <View key={choice.id} style={styles.readOnlyChoice}>
                  <AppText variant="caption" muted>{String.fromCharCode(65 + index)}</AppText>
                  <AppText variant="bodySmall">{choice.label}</AppText>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.choices} accessibilityRole="radiogroup" accessibilityLabel="Choose the meaning of the sample transcript">
              {activity.choices?.map((choice) => (
                <OptionCard
                  key={choice.id}
                  label={choice.label}
                  selected={selectedChoiceId === choice.id}
                  onPress={() => onSelectChoice(choice.id)}
                />
              ))}
            </View>
          )}
        </>
      ) : null}

      {activity.type === 'guided-dialogue' ? (
        <>
          <View style={[styles.dialogueSurface, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
            <View style={styles.dialogueSpeaker}>
              <View style={[styles.speakerAvatar, { backgroundColor: colors.violet }]}>
                <Ionicons name="sparkles-outline" size={14} color="#FFFFFF" />
              </View>
              <AppText variant="caption" muted>BUDDY · SAMPLE PROMPT</AppText>
            </View>
            <AppText variant="bodyLarge">{activity.prompt}</AppText>
          </View>
          {renderResponseInput('Write your reply', true)}
          <Notice
            icon="information-circle-outline"
            title="No AI reply is generated"
            message="This conversation screen uses authored sample text. No live tutor model, microphone or speech service is connected."
          />
          {activity.sampleResponse && !readOnly ? (
            <View style={styles.actionStack}>
              <PrimaryButton
                size="compact"
                variant="secondary"
                label={showExampleResponse ? 'Hide reply example' : 'Show reply example'}
                onPress={onToggleExampleResponse}
              />
              {showExampleResponse ? (
                <View style={[styles.exampleSurface, { borderColor: colors.border }]}>
                  <AppText variant="caption" muted>ILLUSTRATIVE REPLY</AppText>
                  <AppText variant="bodyLarge">{activity.sampleResponse}</AppText>
                </View>
              ) : null}
            </View>
          ) : null}
        </>
      ) : null}

      {feedback && !readOnly ? (
        <View
          accessible
          accessibilityRole="text"
          accessibilityLiveRegion="polite"
          style={[
            styles.feedback,
            {
              backgroundColor: feedback.kind === 'example'
                ? colors.glassStrong
                : feedback.kind === 'retry'
                  ? colors.glass
                  : colors.glassStrong,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons
            name={feedback.kind === 'example' ? 'checkmark-circle-outline' : feedback.kind === 'retry' ? 'refresh-outline' : 'information-circle-outline'}
            size={19}
            color={feedback.kind === 'example' ? colors.success : feedback.kind === 'retry' ? colors.warning : colors.info}
          />
          <View style={styles.noticeCopy}>
            <AppText variant="bodySmall" style={{ fontWeight: '700' }}>
              {feedback.kind === 'example' ? 'Sample response checked' : feedback.kind === 'retry' ? 'Try again' : 'Preview note'}
            </AppText>
            <AppText variant="bodySmall">{feedback.message}</AppText>
          </View>
        </View>
      ) : null}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.xl, gap: spacing.section },
  panelHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconBadge: { width: 46, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  headerCopy: { flex: 1, gap: spacing.xs },
  phraseSurface: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.md, alignItems: 'center' },
  phraseText: { textAlign: 'center' },
  readingSurface: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.md },
  readingText: { lineHeight: 34 },
  promptSurface: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.sm },
  inputGroup: { gap: spacing.sm },
  textInput: { minHeight: 56, borderWidth: 1, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md, fontSize: 17, lineHeight: 25 },
  actionStack: { alignItems: 'flex-start', gap: spacing.sm },
  hintSurface: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  exampleSurface: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  transcriptSurface: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.xl, gap: spacing.md },
  transcriptHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  choices: { gap: spacing.sm },
  readOnlyChoices: { gap: spacing.sm },
  readOnlyChoice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, paddingVertical: spacing.xs },
  dialogueSurface: { borderWidth: 1, borderRadius: radius.lg, borderTopLeftRadius: radius.xs, padding: spacing.xl, gap: spacing.md },
  dialogueSpeaker: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  speakerAvatar: { width: 28, height: 28, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  notice: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  noticeCopy: { flex: 1, gap: spacing.xs },
  feedback: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
});