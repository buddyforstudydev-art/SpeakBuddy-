import { useState } from 'react';
import { Redirect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatePanel } from '@/components/StatePanel';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

type PreviewStage = 'intro' | 'permission' | 'tasks' | 'result';
type CapturePreviewState = 'idle' | 'recording' | 'captured' | 'unclear' | 'not-assessable';

const diagnosticTasks = [
  {
    id: 'personal-response',
    title: 'A little about you',
    category: 'PERSONAL RESPONSE',
    duration: '20 sec',
    instruction: 'Answer a simple question in your own words. A short answer is completely fine.',
    prompt: 'What do you enjoy doing in your free time?',
    exampleTranscript: 'I enjoy playing cricket and spending time with my friends.',
    kind: 'spoken',
  },
  {
    id: 'read-aloud',
    title: 'Read a short passage',
    category: 'READ ALOUD',
    duration: '25 sec',
    instruction: 'Read the passage at a comfortable pace. You do not need to rush.',
    passage: 'Every morning, I take a few minutes to plan my day. I choose one important task and begin with that.',
    exampleTranscript: 'Every morning, I take a few minutes to plan my day.',
    kind: 'spoken',
  },
  {
    id: 'listening-response',
    title: 'Listen and respond',
    category: 'LISTENING RESPONSE',
    duration: '30 sec',
    instruction: 'Listen to a short spoken question, then answer it in your own words.',
    exampleTranscript: 'I would check the time and get ready for class.',
    kind: 'listening',
  },
  {
    id: 'description',
    title: 'Describe something familiar',
    category: 'DESCRIPTION',
    duration: '45 sec',
    instruction: 'Talk about a familiar daily activity. You can use simple sentences.',
    prompt: 'Describe what you usually do after college or work.',
    exampleTranscript: 'After college, I usually go home, have lunch and study for a while.',
    kind: 'spoken',
  },
  {
    id: 'follow-up',
    title: 'Continue the conversation',
    category: 'FOLLOW-UP',
    duration: '40 sec',
    instruction: 'Respond to one more question as naturally as you can.',
    prompt: 'What is one skill you would like to improve, and why?',
    exampleTranscript: 'I would like to improve my spoken English because it will help me in interviews.',
    kind: 'spoken',
  },
] as const;

export default function DiagnosticPreviewScreen() {
  const { colors } = useSpeakBuddyTheme();
  const [stage, setStage] = useState<PreviewStage>('intro');
  const [permissionState, setPermissionState] = useState<'unset' | 'granted' | 'denied'>('unset');
  const [taskIndex, setTaskIndex] = useState(0);
  const [captureState, setCaptureState] = useState<CapturePreviewState>('idle');
  const [promptPlayed, setPromptPlayed] = useState(false);

  if (!__DEV__) return <Redirect href="/welcome" />;

  const task = diagnosticTasks[taskIndex];
  const isLastTask = taskIndex === diagnosticTasks.length - 1;

  function resetTaskPreview() {
    setCaptureState('idle');
    setPromptPlayed(false);
  }

  function startTaskPreview() {
    setTaskIndex(0);
    resetTaskPreview();
    setStage('tasks');
  }

  function continueToNextTask() {
    if (isLastTask) {
      setStage('result');
      return;
    }
    setTaskIndex((current) => current + 1);
    resetTaskPreview();
  }

  function returnToDiagnostic() {
    router.replace('/diagnostic');
  }

  return (
    <Screen>
      <View style={styles.header}>
        <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>
          DEVELOPER QA · FRONTEND PREVIEW
        </AppText>
        <AppText variant="display">Speaking check</AppText>
        <AppText muted>
          Explore the complete diagnostic screen journey before the real speech and assessment services are connected.
        </AppText>
        <View style={[styles.previewNotice, { borderColor: colors.warning, backgroundColor: colors.glassStrong }]}>
          <Ionicons name="flask-outline" size={18} color={colors.warning} />
          <View style={styles.previewNoticeCopy}>
            <AppText variant="bodySmall" style={{ color: colors.warning, fontWeight: '700' }}>
              UI PREVIEW ONLY
            </AppText>
            <AppText variant="caption" muted>
              No microphone is opened, no audio is captured, and no assessment or learner result is generated.
            </AppText>
          </View>
        </View>
      </View>

      {stage === 'intro' ? (
        <>
          <ScreenHeader
            eyebrow="ABOUT 3 MINUTES"
            title="A comfortable place to begin."
            description="The real check will use five short activities to understand how you communicate. It is a learning guide, not an exam or certificate."
          />
          <GlassCard style={styles.infoCard}>
            {diagnosticTasks.map((item, index) => (
              <View key={item.id} style={styles.taskRow}>
                <View style={[styles.taskNumber, { backgroundColor: colors.glassStrong }]}>
                  <AppText variant="caption" style={{ color: colors.gold, fontWeight: '700' }}>
                    0{index + 1}
                  </AppText>
                </View>
                <View style={styles.taskCopy}>
                  <AppText variant="bodyLarge">{item.title}</AppText>
                  <AppText variant="bodySmall" muted>{item.instruction}</AppText>
                </View>
                <AppText variant="caption" muted>{item.duration}</AppText>
              </View>
            ))}
          </GlassCard>
          <GlassCard variant="soft" style={styles.tipCard}>
            <Ionicons name="heart-outline" size={20} color={colors.gold} />
            <View style={styles.taskCopy}>
              <AppText variant="bodyLarge">Speak naturally</AppText>
              <AppText variant="bodySmall" muted>
                Pauses and mistakes are normal. The real assessment must ask for a repeat when speech is unclear rather than treating recognition failure as a learner mistake.
              </AppText>
            </View>
          </GlassCard>
          <PrimaryButton label="Continue to permission preview" size="large" onPress={() => setStage('permission')} />
          <PrimaryButton label="Back to diagnostic page" variant="ghost" onPress={returnToDiagnostic} />
        </>
      ) : null}

      {stage === 'permission' ? (
        <>
          <ScreenHeader
            eyebrow="MICROPHONE EXPLANATION"
            title="Your voice stays on your device."
            description="In the real experience, Android will ask for microphone access only when you start the speaking check. You can decline and continue without the assessment."
          />
          <GlassCard style={styles.permissionCard}>
            <View style={[styles.permissionIcon, { backgroundColor: colors.glassStrong }]}>
              <Ionicons name="mic-outline" size={28} color={colors.gold} />
            </View>
            <AppText variant="h3">Before you begin</AppText>
            <View style={styles.bulletRow}>
              <Ionicons name="checkmark-circle" color={colors.success} size={18} />
              <AppText variant="bodySmall" muted>Microphone access is requested only when needed.</AppText>
            </View>
            <View style={styles.bulletRow}>
              <Ionicons name="checkmark-circle" color={colors.success} size={18} />
              <AppText variant="bodySmall" muted>Audio is intended to be processed on your device.</AppText>
            </View>
            <View style={styles.bulletRow}>
              <Ionicons name="checkmark-circle" color={colors.success} size={18} />
              <AppText variant="bodySmall" muted>You can stop or leave the check at any time.</AppText>
            </View>
            <AppText variant="caption" muted>
              These are the planned product rules. This preview does not request Android permission or run speech processing.
            </AppText>
          </GlassCard>

          {permissionState === 'denied' ? (
            <StatePanel
              state="notice"
              title="Microphone access was declined"
              description="The real app should explain how to enable access in Android Settings or let you continue without the speaking check."
              actionLabel="Preview permission retry"
              onAction={() => setPermissionState('unset')}
              secondaryLabel="Continue without assessment"
              onSecondaryAction={returnToDiagnostic}
            />
          ) : null}

          <PrimaryButton
            label="Preview permission granted"
            size="large"
            onPress={() => {
              setPermissionState('granted');
              startTaskPreview();
            }}
          />
          <PrimaryButton
            label="Preview permission denied"
            variant="secondary"
            onPress={() => setPermissionState('denied')}
          />
          <PrimaryButton label="Back" variant="ghost" onPress={() => setStage('intro')} />
        </>
      ) : null}

      {stage === 'tasks' ? (
        <>
          <View style={styles.progressHeading}>
            <View style={styles.taskCopy}>
              <AppText variant="caption" muted>SPEAKING CHECK · UI PREVIEW</AppText>
              <AppText variant="h3">{task.category.replaceAll('-', ' ')}</AppText>
            </View>
            <AppText variant="bodySmall" style={{ color: colors.gold, fontWeight: '700' }}>
              {taskIndex + 1} of {diagnosticTasks.length}
            </AppText>
          </View>
          <ProgressBar
            value={((taskIndex + 1) / diagnosticTasks.length) * 100}
            label={`Task ${taskIndex + 1} of ${diagnosticTasks.length}`}
            showValue={false}
          />
          <ScreenHeader
            eyebrow={task.duration.toUpperCase()}
            title={task.title}
            description={task.instruction}
          />

          {task.kind === 'listening' ? (
            <GlassCard style={styles.audioPromptCard}>
              <View style={[styles.audioIcon, { backgroundColor: colors.glassStrong }]}>
                <Ionicons name="volume-high-outline" size={24} color={colors.violet} />
              </View>
              <AppText variant="h3">Listen to the question</AppText>
              <AppText variant="bodySmall" muted>
                In the real assessment, the spoken question will play without displaying its wording during the attempt.
              </AppText>
              <PrimaryButton
                label={promptPlayed ? 'Prompt preview played' : 'Preview audio prompt control'}
                variant="secondary"
                onPress={() => setPromptPlayed(true)}
              />
              {promptPlayed ? (
                <AppText variant="caption" muted>
                  Playback is represented for layout testing only. No audio file is played.
                </AppText>
              ) : null}
            </GlassCard>
          ) : task.kind === 'spoken' && 'passage' in task ? (
            <GlassCard style={styles.promptCard}>
              <AppText variant="caption" muted>READ THIS PASSAGE</AppText>
              <AppText variant="h2">{task.passage}</AppText>
            </GlassCard>
          ) : (
            <GlassCard style={styles.promptCard}>
              <AppText variant="caption" muted>YOUR PROMPT</AppText>
              <AppText variant="h2">{'prompt' in task ? task.prompt : ''}</AppText>
            </GlassCard>
          )}

          {captureState === 'idle' ? (
            <GlassCard style={styles.captureCard}>
              <View style={[styles.micIcon, { backgroundColor: colors.glassStrong }]}>
                <Ionicons name="mic-outline" size={28} color={colors.gold} />
              </View>
              <AppText variant="h3">Ready when you are</AppText>
              <AppText variant="bodySmall" muted>
                This button previews the recording layout. It does not open the microphone or capture your voice.
              </AppText>
              <PrimaryButton
                label="Preview recording state"
                size="large"
                disabled={task.kind === 'listening' && !promptPlayed}
                onPress={() => setCaptureState('recording')}
              />
              <PrimaryButton
                label="Preview unclear speech"
                variant="secondary"
                onPress={() => setCaptureState('unclear')}
              />
            </GlassCard>
          ) : null}

          {captureState === 'recording' ? (
            <GlassCard style={styles.captureCard}>
              <View style={[styles.recordingDot, { backgroundColor: colors.error }]} />
              <AppText variant="h3" style={{ color: colors.error }}>Recording state preview</AppText>
              <AppText variant="bodySmall" muted>
                No recording is active. This is a simulated visual state for the future microphone experience.
              </AppText>
              <PrimaryButton label="Finish response preview" size="large" onPress={() => setCaptureState('captured')} />
              <PrimaryButton label="Simulate unclear recognition" variant="secondary" onPress={() => setCaptureState('unclear')} />
            </GlassCard>
          ) : null}

          {captureState === 'unclear' ? (
            <StatePanel
              state="notice"
              title="We could not recognise that clearly"
              description="The intended experience asks you to repeat once or records the task as insufficient evidence. It must not mark an unclear recording as an incorrect English answer."
              actionLabel="Try this task again"
              onAction={() => setCaptureState('idle')}
              secondaryLabel="Mark as insufficient evidence"
              onSecondaryAction={() => setCaptureState('not-assessable')}
            />
          ) : null}

          {captureState === 'captured' ? (
            <GlassCard style={styles.transcriptCard}>
              <AppText variant="caption" muted>EXAMPLE TRANSCRIPT · FIXTURE</AppText>
              <AppText>{task.exampleTranscript}</AppText>
              <AppText variant="caption" muted>
                This text is illustrative content for the interface. It was not spoken, captured or recognised.
              </AppText>
              <PrimaryButton label={isLastTask ? 'View illustrative result' : 'Continue to next task'} onPress={continueToNextTask} />
            </GlassCard>
          ) : null}

          {captureState === 'not-assessable' ? (
            <StatePanel
              state="notice"
              title="Task marked as insufficient evidence"
              description="This preview demonstrates a safe outcome when speech cannot be evaluated. No learner score is assigned."
              actionLabel={isLastTask ? 'View illustrative result' : 'Continue to next task'}
              onAction={continueToNextTask}
            />
          ) : null}

          <PrimaryButton label="Exit preview" variant="ghost" onPress={returnToDiagnostic} />
        </>
      ) : null}

      {stage === 'result' ? (
        <>
          <ScreenHeader
            eyebrow="EXAMPLE RESULT · NOT A REAL ASSESSMENT"
            title="A possible starting-point summary."
            description="This screen demonstrates how an evidence-aware result could be presented after the real assessment service is connected."
          />
          <GlassCard variant="raised" style={styles.resultCard}>
            <AppText variant="caption" muted>ILLUSTRATIVE LEVEL</AppText>
            <AppText variant="display" style={{ color: colors.gold }}>A2</AppText>
            <AppText variant="bodyLarge">Elementary · Sample only</AppText>
            <AppText variant="bodySmall" muted>
              This example is not a placement, certificate or statement about your English ability.
            </AppText>
          </GlassCard>
          <GlassCard style={styles.resultCard}>
            <AppText variant="h3">Example areas to practise</AppText>
            {['Speaking flow', 'Sentence formation', 'Word-level clarity'].map((label) => (
              <View key={label} style={styles.bulletRow}>
                <Ionicons name="sparkles-outline" color={colors.violet} size={18} />
                <AppText variant="bodySmall">{label}</AppText>
              </View>
            ))}
            <View style={[styles.confidencePill, { backgroundColor: colors.glassStrong }]}>
              <AppText variant="caption" muted>EXAMPLE CONFIDENCE</AppText>
              <AppText variant="bodySmall" style={{ color: colors.warning, fontWeight: '700' }}>Medium · fixture</AppText>
            </View>
          </GlassCard>
          <StatePanel
            state="notice"
            title="No learner result was created"
            description="This preview did not assess your speech, assign a CEFR level, save a score or change your learning plan."
          />
          <PrimaryButton label="Return to diagnostic page" size="large" onPress={returnToDiagnostic} />
          <PrimaryButton
            label="Restart UI preview"
            variant="secondary"
            onPress={() => {
              setTaskIndex(0);
              setPermissionState('unset');
              resetTaskPreview();
              setStage('intro');
            }}
          />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.md, paddingTop: spacing.sm },
  previewNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, borderWidth: 1, borderRadius: radius.md, padding: spacing.md },
  previewNoticeCopy: { flex: 1, gap: spacing.xs },
  infoCard: { gap: spacing.lg },
  taskRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  taskNumber: { width: 32, height: 32, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  taskCopy: { flex: 1, gap: spacing.xs },
  tipCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  permissionCard: { gap: spacing.md },
  permissionIcon: { width: 56, height: 56, borderRadius: radius.xl, alignItems: 'center', justifyContent: 'center' },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  progressHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  audioPromptCard: { alignItems: 'flex-start', gap: spacing.md },
  audioIcon: { width: 52, height: 52, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  promptCard: { gap: spacing.md, paddingVertical: spacing.xl },
  captureCard: { alignItems: 'center', gap: spacing.md },
  micIcon: { width: 64, height: 64, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  recordingDot: { width: 14, height: 14, borderRadius: radius.pill },
  transcriptCard: { gap: spacing.md },
  resultCard: { gap: spacing.md },
  confidencePill: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, borderRadius: radius.md },
});
