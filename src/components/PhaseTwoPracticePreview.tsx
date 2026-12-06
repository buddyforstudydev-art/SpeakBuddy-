import { useState } from 'react';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { GlassCard } from '@/components/GlassCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHeader } from '@/components/SectionHeader';
import { StatePanel } from '@/components/StatePanel';
import {
  canSubmitPhaseTwoPreviewResponse,
  createPhaseTwoPreviewState,
  openPhaseTwoPreviewBriefing,
  pausePhaseTwoPreview,
  phaseTwoPreviewConfigs,
  resumePhaseTwoPreview,
  startPhaseTwoPreview,
  submitPhaseTwoPreviewResponse,
  updatePhaseTwoPreviewResponse,
  type PhaseTwoPreviewMode,
} from '@/domain/phaseTwoPreview';
import { useSpeakBuddyTheme } from '@/design-system/theme';
import { radius, spacing } from '@/design-system/tokens';

type Props = { mode: PhaseTwoPreviewMode };

export function PhaseTwoPracticePreview({ mode }: Props) {
  const config = phaseTwoPreviewConfigs[mode];
  const { colors } = useSpeakBuddyTheme();
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const [state, setState] = useState(() => createPhaseTwoPreviewState(mode));
  const activeTurn = config.turns[state.turnIndex];
  const returnToPractice = () => router.replace('/(tabs)/practice');

  if (state.screen === 'overview') {
    return (
      <Screen testID={'phase-two-' + mode + '-overview'}>
        <PrimaryButton label="Back to Practice" size="compact" variant="ghost" onPress={returnToPractice} />
        <ScreenHeader
          eyebrow="PHASE 2 · INTERACTIVE UI PREVIEW"
          title={config.title}
          description={config.subtitle}
        />
        <StatePanel
          state="notice"
          title="Design preview only"
          description="This is a text-only prototype using scripted example turns. It is not live AI practice, an approved topic pack or an assessed learning activity."
        />
        <GlassCard variant="raised" style={styles.topicCard}>
          <View style={styles.topicMeta}>
            <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>ILLUSTRATIVE TOPIC · CONTENT REVIEW PENDING</AppText>
            <Ionicons name="book-outline" size={18} color={colors.violet} />
          </View>
          <AppText variant="h2">{config.topicTitle}</AppText>
          <AppText muted>{config.topicContext}</AppText>
          <View style={[styles.objective, { backgroundColor: colors.glassStrong }]}>
            <AppText variant="caption" muted>WHAT YOU WILL EXPLORE</AppText>
            <AppText>{config.learningObjective}</AppText>
          </View>
        </GlassCard>
        <View style={wide ? styles.twoColumn : styles.oneColumn}>
          <GlassCard style={styles.infoCard}>
            <Ionicons name="list-outline" color={colors.gold} size={21} />
            <AppText variant="h3">Structured turns</AppText>
            <AppText variant="bodySmall" muted>{config.turns.length} short text responses, with one speaker presented at a time.</AppText>
          </GlassCard>
          <GlassCard style={styles.infoCard}>
            <Ionicons name="shield-checkmark-outline" color={colors.info} size={21} />
            <AppText variant="h3">Private prototype</AppText>
            <AppText variant="bodySmall" muted>Typed responses stay in screen memory and are cleared as you advance. Nothing is uploaded or counted as progress.</AppText>
          </GlassCard>
        </View>
        <PrimaryButton label="Review briefing" size="large" onPress={() => setState((current) => openPhaseTwoPreviewBriefing(current))} />
      </Screen>
    );
  }

  if (state.screen === 'briefing') {
    return (
      <Screen testID={'phase-two-' + mode + '-briefing'}>
        <PrimaryButton label="Back to overview" size="compact" variant="ghost" onPress={() => setState(createPhaseTwoPreviewState(mode))} />
        <ScreenHeader eyebrow="SESSION BRIEFING" title="Before you begin" description={config.learningObjective} />
        <GlassCard variant="soft" style={styles.topicCard}>
          <AppText variant="caption" muted>ILLUSTRATIVE TOPIC · NOT RELEASE CONTENT</AppText>
          <AppText variant="h2">{config.topicTitle}</AppText>
        </GlassCard>
        <View style={styles.section}>
          <SectionHeader title="How this preview works" />
          {config.sessionFormat.map((item, index) => (
            <View key={item} style={styles.listRow}>
              <View style={[styles.numberBadge, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
                <AppText variant="caption" style={{ fontWeight: '700' }}>{index + 1}</AppText>
              </View>
              <AppText style={styles.flexText}>{item}</AppText>
            </View>
          ))}
        </View>
        <View style={styles.section}>
          <SectionHeader title={mode === 'debate' ? 'Your discussion partner' : 'Meet the discussion roles'} description="Every participant below is simulated and scripted for this interface preview." />
          {config.participants.map((participant) => (
            <GlassCard key={participant.role} style={styles.participantCard}>
              <View style={styles.participantHeading}>
                <Ionicons name={mode === 'debate' ? 'chatbubble-ellipses-outline' : 'person-circle-outline'} size={21} color={colors.violet} />
                <AppText variant="h3">{participant.role}</AppText>
              </View>
              <AppText variant="bodySmall" muted>{participant.contribution}</AppText>
            </GlassCard>
          ))}
        </View>
        <View style={styles.section}>
          <SectionHeader title="Useful expressions" description="Illustrative phrase support for the prototype." />
          <View style={styles.expressionList}>
            {config.usefulExpressions.map((expression) => (
              <View key={expression} style={[styles.expression, { backgroundColor: colors.glassStrong, borderColor: colors.border }]}>
                <AppText variant="bodySmall">{expression}</AppText>
              </View>
            ))}
          </View>
        </View>
        <StatePanel
          state="notice"
          title="Text-only interaction"
          description="The microphone, speech recognition, generated AI replies, live captions and assessment rubric are not connected. You can still complete this interface preview by typing."
        />
        <PrimaryButton label="Start text-only preview" size="large" onPress={() => setState((current) => startPhaseTwoPreview(current))} />
      </Screen>
    );
  }

  if (state.screen === 'paused') {
    return (
      <Screen testID={'phase-two-' + mode + '-paused'}>
        <ScreenHeader eyebrow="SESSION PAUSED" title="Preview paused" description="Your current place is held in this screen only. Leaving the app or closing this screen will discard the temporary response." />
        <GlassCard variant="raised" style={styles.pauseCard}>
          <Ionicons name="pause-circle-outline" size={32} color={colors.gold} />
          <AppText variant="h3">Turn {state.turnIndex + 1} of {config.turns.length}</AppText>
          <AppText muted>{activeTurn?.speakerLabel ?? 'Your turn'}</AppText>
        </GlassCard>
        <PrimaryButton label="Resume preview" size="large" onPress={() => setState((current) => resumePhaseTwoPreview(current))} />
        <PrimaryButton label="Exit preview" variant="secondary" onPress={returnToPractice} />
      </Screen>
    );
  }

  if (state.screen === 'summary') {
    return (
      <Screen testID={'phase-two-' + mode + '-summary'}>
        <PrimaryButton label="Back to Practice" size="compact" variant="ghost" onPress={returnToPractice} />
        <ScreenHeader eyebrow="PREVIEW FINISHED" title="Preview complete" description="You reached the end of this scripted interface flow." />
        <StatePanel
          state="notice"
          title="No learning result was recorded"
          description="Your typed responses were cleared as you advanced. This summary is an example of the future feedback layout; it was not generated from your responses."
        />
        <View style={[styles.feedbackGrid, wide ? styles.twoColumn : styles.oneColumn]}>
          <GlassCard variant="raised" style={styles.feedbackCard}>
            <View style={styles.participantHeading}>
              <Ionicons name="chatbubble-outline" size={20} color={colors.violet} />
              <AppText variant="h3">English communication</AppText>
            </View>
            <AppText variant="bodySmall" muted>{config.communicationFeedback}</AppText>
          </GlassCard>
          <GlassCard variant="raised" style={styles.feedbackCard}>
            <View style={styles.participantHeading}>
              <Ionicons name="git-branch-outline" size={20} color={colors.gold} />
              <AppText variant="h3">{mode === 'debate' ? 'Debate skills' : 'Discussion skills'}</AppText>
            </View>
            <AppText variant="bodySmall" muted>{config.taskFeedback}</AppText>
          </GlassCard>
        </View>
        <GlassCard style={styles.noScoreCard}>
          <Ionicons name="shield-checkmark-outline" size={20} color={colors.info} />
          <AppText variant="bodySmall" muted>No numeric score, CEFR level, proficiency estimate, mastery or progress update is produced by this preview.</AppText>
        </GlassCard>
        <PrimaryButton label="Explore this preview again" size="large" onPress={() => setState(createPhaseTwoPreviewState(mode))} />
        <PrimaryButton label="Return to Practice" variant="secondary" onPress={returnToPractice} />
      </Screen>
    );
  }

  return (
    <Screen testID={'phase-two-' + mode + '-session'}>
      <View style={styles.sessionHeader}>
        <View style={styles.flexText}>
          <AppText variant="caption" style={{ color: colors.violet, fontWeight: '700' }}>SCRIPTED TEXT PREVIEW</AppText>
          <AppText variant="h3">{config.title}</AppText>
        </View>
        <PrimaryButton label="Pause preview" size="compact" variant="ghost" onPress={() => setState((current) => pausePhaseTwoPreview(current))} />
      </View>
      <ProgressBar
        value={((state.turnIndex + 1) / config.turns.length) * 100}
        label={'Preview turn ' + (state.turnIndex + 1) + ' of ' + config.turns.length}
        showValue={false}
        height={6}
      />
      <View style={wide ? styles.twoColumn : styles.oneColumn}>
        <View style={styles.sessionContext}>
          <GlassCard variant="soft" style={styles.topicCard}>
            <AppText variant="caption" muted>ILLUSTRATIVE TOPIC</AppText>
            <AppText variant="h3">{config.topicTitle}</AppText>
          </GlassCard>
          <GlassCard style={styles.speakerCard}>
            <AppText variant="caption" muted>{activeTurn?.speakerType === 'simulated-participant' ? 'CURRENT SIMULATED SPEAKER' : 'YOUR TURN'}</AppText>
            <View style={styles.participantHeading}>
              <Ionicons name={activeTurn?.speakerType === 'learner' ? 'person-outline' : 'chatbubble-ellipses-outline'} size={22} color={colors.violet} />
              <AppText variant="h3">{activeTurn?.speakerLabel ?? 'Your turn'}</AppText>
            </View>
            {activeTurn?.statement ? <AppText>{activeTurn.statement}</AppText> : null}
          </GlassCard>
          <GlassCard style={styles.sessionRule}>
            <Ionicons name="information-circle-outline" size={18} color={colors.info} />
            <AppText variant="bodySmall" muted>One scripted speaker at a time. There is no audio or live participant connection.</AppText>
          </GlassCard>
        </View>
        <View style={styles.responseColumn}>
          <GlassCard variant="raised" style={styles.responseCard}>
            <AppText variant="caption" muted>YOUR CONTRIBUTION · TURN {state.turnIndex + 1}</AppText>
            <AppText variant="h3">{activeTurn?.learnerPrompt}</AppText>
            <TextInput
              value={state.response}
              onChangeText={(value) => setState((current) => updatePhaseTwoPreviewResponse(current, value))}
              placeholder={activeTurn?.responsePlaceholder ?? 'Type your response'}
              placeholderTextColor={colors.tertiary}
              accessibilityLabel="Your temporary text response"
              multiline
              maxLength={600}
              textAlignVertical="top"
              style={[styles.responseInput, { color: colors.text, backgroundColor: colors.raised, borderColor: colors.border }]}
              testID="phase-two-preview-response"
            />
            <AppText variant="caption" muted>{state.response.length}/600 · Temporary only, cleared when you continue</AppText>
            <PrimaryButton
              label={state.turnIndex === config.turns.length - 1 ? 'Finish preview' : 'Submit response'}
              size="large"
              disabled={!canSubmitPhaseTwoPreviewResponse(state)}
              onPress={() => setState((current) => submitPhaseTwoPreviewResponse(current))}
            />
          </GlassCard>
        </View>
      </View>
      <PrimaryButton label="Exit preview" size="compact" variant="ghost" onPress={returnToPractice} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  topicCard: { gap: spacing.md },
  topicMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  objective: { padding: spacing.md, borderRadius: radius.md, gap: spacing.xs },
  twoColumn: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  oneColumn: { flexDirection: 'column', gap: spacing.md },
  infoCard: { flex: 1, gap: spacing.sm },
  listRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  numberBadge: { width: 32, height: 32, borderRadius: radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  flexText: { flex: 1 },
  participantCard: { gap: spacing.sm },
  participantHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  expressionList: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  expression: { borderWidth: 1, borderRadius: radius.pill, paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
  pauseCard: { gap: spacing.md, alignItems: 'flex-start' },
  feedbackGrid: { gap: spacing.md },
  feedbackCard: { flex: 1, gap: spacing.md, alignItems: 'flex-start' },
  noScoreCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  sessionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  sessionContext: { flex: 0.95, minWidth: 260, gap: spacing.md },
  speakerCard: { gap: spacing.md },
  sessionRule: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  responseColumn: { flex: 1.3, minWidth: 280 },
  responseCard: { gap: spacing.md },
  responseInput: { minHeight: 144, borderWidth: 1, borderRadius: radius.md, padding: spacing.md, fontSize: 16, lineHeight: 24 },
});
